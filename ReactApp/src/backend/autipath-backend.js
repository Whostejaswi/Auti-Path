// AutiPath backend client. Works in React Native and in the browser.
// The frontend should only talk to Firestore through this file.
import {
  collection, deleteDoc, doc, getDoc, getDocs, increment, limit, onSnapshot,
  orderBy, query, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';

export const DEFAULT_FLOOR_ID = 'floor_kct_3';

// ---------- Map helpers (no network) ----------

// Turns nodes and edges into the { from: { to: cost } } shape dijkstra() expects.
// Keys are node ids. cost = distance + sensory_cost * multiplier.
// Pass multiplier 0 to get plain walking distances.
export function buildGraph({ floor, nodes, edges }, multiplier = floor.sensory_multiplier) {
  const graph = {};
  for (const node of nodes) graph[node.id] = {};
  for (const edge of edges) {
    const cost = edge.distance + edge.sensory_cost * multiplier;
    graph[edge.from_node][edge.to_node] = cost;
    if (!edge.one_way) graph[edge.to_node][edge.from_node] = cost;
  }
  return graph;
}

// { arrow, instruction, landmark_hint } for one step, or null if not connected.
export function getDirection({ edges }, fromId, toId) {
  for (const edge of edges) {
    if (edge.from_node === fromId && edge.to_node === toId) return edge.forward;
    if (edge.from_node === toId && edge.to_node === fromId) return edge.backward;
  }
  return null;
}

// Walking distance in metres along a path of node ids, without sensory penalties.
export function routeDistance(map, path) {
  const graph = buildGraph(map, 0);
  return path.slice(1).reduce((sum, id, i) => sum + graph[path[i]][id], 0);
}

// QR codes contain {"location":"Main Elevator"}. Returns the node, or null.
export function nodeFromQr({ nodes }, text) {
  try {
    const { location } = JSON.parse(text);
    return nodes.find((n) => n.label === location) ?? null;
  } catch {
    return null;
  }
}

const withId = (snap) => ({ ...snap.data(), id: snap.id });

// ---------- Backend ----------

export function createBackend({ db, auth }) {
  const uid = () => {
    if (!auth.currentUser) throw new Error('Sign in first');
    return auth.currentUser.uid;
  };
  const sessionRef = (id) => doc(db, 'sessions', id);
  const addEvent = (batch, sessionId, type, nodeId, source) =>
    batch.set(doc(collection(db, 'sessions', sessionId, 'events')), {
      type, node_id: nodeId, source, at: serverTimestamp(),
    });
  const watch = (q, onData, onError) =>
    onSnapshot(q, (s) => onData(s.docs.map(withId)), onError);
  const mySessions = (...filters) =>
    query(collection(db, 'sessions'), where('caregiver_id', '==', uid()), ...filters);
  const deleteAll = async (q) => {
    const { docs } = await getDocs(q);
    await Promise.all(docs.map((d) => deleteDoc(d.ref)));
  };

  async function endSession(sessionId, nodeId, status) {
    const batch = writeBatch(db);
    batch.update(sessionRef(sessionId), {
      status, current_node: nodeId, updated_at: serverTimestamp(), ended_at: serverTimestamp(),
    });
    addEvent(batch, sessionId, status, nodeId, 'app');
    await batch.commit();
  }

  async function deleteSession(sessionId) {
    // Events first: their permission check reads the session
    await deleteAll(collection(db, 'sessions', sessionId, 'events'));
    await deleteDoc(sessionRef(sessionId));
  }

  return {
    // --- Caregiver account ---
    signUp: (email, password) => createUserWithEmailAndPassword(auth, email, password),
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    signOut: () => signOut(auth),
    onUser: (callback) => onAuthStateChanged(auth, callback),

    // --- Map (works without signing in) ---
    async listBuildings() {
      return (await getDocs(collection(db, 'buildings'))).docs.map(withId);
    },
    async listFloors(buildingId) {
      const q = query(collection(db, 'floors'), where('building_id', '==', buildingId));
      return (await getDocs(q)).docs.map(withId)
        .filter((f) => f.is_active)
        .sort((a, b) => a.floor_number - b.floor_number);
    },
    async loadMap(floorId = DEFAULT_FLOOR_ID) {
      const byFloor = async (name) =>
        (await getDocs(query(collection(db, name), where('floor_id', '==', floorId)))).docs.map(withId);
      const [floor, nodes, edges, sensoryZones, beacons] = await Promise.all([
        getDoc(doc(db, 'floors', floorId)),
        byFloor('nodes'), byFloor('edges'), byFloor('sensory_zones'), byFloor('beacons'),
      ]);
      if (!floor.exists()) throw new Error(`Floor ${floorId} not found`);
      return { floor: withId(floor), nodes, edges, sensoryZones, beacons };
    },

    // --- Children (use a nickname, never a full name) ---
    async addChild(nickname) {
      const ref = doc(collection(db, 'children'));
      await setDoc(ref, {
        caregiver_id: uid(), nickname, theme: null, cue_override: null, created_at: serverTimestamp(),
      });
      return ref.id;
    },
    watchChildren: (onData, onError) =>
      watch(query(collection(db, 'children'), where('caregiver_id', '==', uid())), onData, onError),
    // changes: { nickname?, theme?, cue_override? }. cue_override is 1-5, or null for automatic.
    updateChild: (childId, changes) => updateDoc(doc(db, 'children', childId), changes),
    // Permanently deletes the child and every session recorded for them.
    async deleteChild(childId) {
      const { docs } = await getDocs(mySessions(where('child_id', '==', childId)));
      await Promise.all(docs.map((d) => deleteSession(d.id)));
      await deleteAll(collection(db, 'children', childId, 'route_progress'));
      await deleteDoc(doc(db, 'children', childId));
    },

    // --- Sessions ---
    // Returns immediately so navigation never waits for the network.
    // `saved` is a promise for the upload: attach a .catch() to it.
    startSession({ childId, floorId = DEFAULT_FLOOR_ID, route, source = 'tap' }) {
      const ref = doc(collection(db, 'sessions'));
      const batch = writeBatch(db);
      batch.set(ref, {
        caregiver_id: uid(), child_id: childId, floor_id: floorId,
        start_node: route[0], destination_node: route[route.length - 1],
        route, current_node: route[0], status: 'active', help_count: 0,
        started_at: serverTimestamp(), updated_at: serverTimestamp(), ended_at: null,
      });
      addEvent(batch, ref.id, 'start', route[0], source);
      return { id: ref.id, saved: batch.commit() };
    },
    // Call when the child reaches a node. Pass newRoute if the route was recalculated.
    async moveTo(sessionId, nodeId, { source = 'tap', newRoute } = {}) {
      const batch = writeBatch(db);
      batch.update(sessionRef(sessionId), {
        current_node: nodeId, updated_at: serverTimestamp(), ...(newRoute && { route: newRoute }),
      });
      addEvent(batch, sessionId, 'move', nodeId, source);
      await batch.commit();
    },
    async requestHelp(sessionId, nodeId) {
      const batch = writeBatch(db);
      batch.update(sessionRef(sessionId), { help_count: increment(1), updated_at: serverTimestamp() });
      addEvent(batch, sessionId, 'help', nodeId, 'tap');
      await batch.commit();
    },
    completeSession: (sessionId, nodeId) => endSession(sessionId, nodeId, 'completed'),
    stopSession: (sessionId, nodeId) => endSession(sessionId, nodeId, 'stopped'),
    deleteSession,

    // --- Caregiver dashboard ---
    watchActiveSessions: (onData, onError) =>
      watch(mySessions(where('status', '==', 'active')), onData, onError),
    async listSessions(childId, max = 20) {
      const q = mySessions(where('child_id', '==', childId), orderBy('started_at', 'desc'), limit(max));
      return (await getDocs(q)).docs.map(withId);
    },
    watchEvents: (sessionId, onData, onError) =>
      watch(query(collection(db, 'sessions', sessionId, 'events'), orderBy('at')), onData, onError),

    // --- Cue fading storage (N3). The scoring formula is NOT decided here. ---
    async getProgress(childId, startNode, destinationNode) {
      const snap = await getDoc(
        doc(db, 'children', childId, 'route_progress', `${startNode}__${destinationNode}`));
      return snap.exists() ? withId(snap) : null;
    },
    saveProgress: (childId, { startNode, destinationNode, confidence, cueLevel, attempts }) =>
      setDoc(doc(db, 'children', childId, 'route_progress', `${startNode}__${destinationNode}`), {
        start_node: startNode, destination_node: destinationNode,
        confidence, cue_level: cueLevel, attempts, last_practiced_at: serverTimestamp(),
      }),
  };
}
