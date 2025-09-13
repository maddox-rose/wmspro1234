// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { firebaseConfig } from "./credentials";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration is now in firebase/credentials.ts
console.log("Firebase config being used:", firebaseConfig);


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore with persistence enabled.
// This replaces the deprecated enableIndexedDbPersistence() call.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({})
});

// The persistencePromise is awaited in firestoreService.ts.
// Since persistence is now enabled synchronously during initialization,
// we can provide a resolved promise to maintain compatibility and fulfill
// the await calls without breaking the app's structure.
export const persistencePromise = Promise.resolve();
