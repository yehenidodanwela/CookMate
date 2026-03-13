import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCQtZv9GUVGU96UE3J7H8catw30hcXInVU",
  authDomain: "cookmate-fa37d.firebaseapp.com",
  projectId: "cookmate-fa37d",
  storageBucket: "cookmate-fa37d.firebasestorage.app",
  messagingSenderId: "794484469305",
  appId: "1:794484469305:web:0cf66a5c31cf605c11a7e8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);