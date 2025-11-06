// Firebase Configuration - CDN Version
const firebaseConfig = {
  apiKey: "AIzaSyClcrJq_9IMfr1zzrEU4I-h3f45PwwBJ8Y",
  authDomain: "otakuboxd.firebaseapp.com",
  projectId: "otakuboxd",
  storageBucket: "otakuboxd.firebasestorage.app",
  messagingSenderId: "462905714315",
  appId: "1:462905714315:web:ae6ccd704b9b544329968e",
  measurementId: "G-QY29SVQETV"
};

// Initialize Firebase (will be available after CDN loads)
let app, auth, db;

window.initFirebase = () => {
  app = firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
  window.firebaseAuth = auth;
  window.firebaseDb = db;
};