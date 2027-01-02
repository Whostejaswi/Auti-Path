// A half-downloaded map must never replace a good saved one
export function isCompleteMap(map) {
  if (!map?.floor || !map.nodes?.length || !map.edges?.length) return false;
  const nodeIds = new Set(map.nodes.map(node => node.id));
  const edgeIds = new Set(map.edges.map(edge => edge.id));
  return (
    map.edges.every(
      edge => nodeIds.has(edge.from_node) && nodeIds.has(edge.to_node),
    ) &&
    map.nodes.every(node => node.connected_edges?.every(id => edgeIds.has(id)))
  );
}
