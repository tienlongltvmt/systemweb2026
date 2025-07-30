import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/storage';
import 'firebase/messaging';
import 'firebase/functions';
const firebaseConfig = {
    apiKey: "AIzaSyA2rUZZMSSzJa6ZG0vOLHUqkINzKAayjoU",
    authDomain: "systemz-notification.firebaseapp.com",
    projectId: "systemz-notification",
    storageBucket: "systemz-notification.appspot.com",
    messagingSenderId: "156752052585",
    appId: "1:156752052585:web:fb8d44fda803d0fdda7df8",
    measurementId: "G-RR2JLVLNNX"
};
// Initialize Firebase
firebase.initializeApp(firebaseConfig);
export default firebase;
