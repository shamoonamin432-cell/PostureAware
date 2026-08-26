import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAXUkyI4ZL-bbRBCMkFm3un0ruLqDJiZuQ",
  authDomain: "posture-aware-chair.firebaseapp.com",
  projectId: "posture-aware-chair",
  storageBucket: "posture-aware-chair.appspot.com",
  messagingSenderId: "62497530226",
  appId: "1:62497530226:web:5d28b1027a5a7ad1c9bdeb"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);