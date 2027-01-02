import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
// @ts-ignore: only exists in the React Native build of Firebase
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { createBackend } from './autipath-backend';
import { firebaseConfig } from './firebase-config';

const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage), // stay signed in after a restart
});
export const backend = createBackend({ db: getFirestore(app), auth });
export * from './autipath-backend';
