// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// TODO: Replace with your Firebase project configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "amar-kurigram.firebaseapp.com",
  projectId: "amar-kurigram",
  storageBucket: "amar-kurigram.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Example: Fetch data from Firestore (can be called from app.js)
export async function getLiveUpazilas() {
    const upazilasCol = collection(db, 'upazilas');
    const upazilaSnapshot = await getDocs(upazilasCol);
    return upazilaSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}