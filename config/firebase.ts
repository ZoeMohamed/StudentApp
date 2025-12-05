import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Konfigurasi Firebase yang diambil dari google-services.json
const firebaseConfig = {
  apiKey: 'AIzaSyCs8AfZmGyF6nGY-6fYV4s-Hm06_F0aelo',
  authDomain: 'fsfs-727e6.firebaseapp.com',
  projectId: 'fsfs-727e6',
  storageBucket: 'fsfs-727e6.firebasestorage.app',
  messagingSenderId: '904096182727',
  appId: '1:904096182727:web:5e73bc8eb6722c90d5a9e2',
  measurementId: 'G-1V0WFHLKN3',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;

