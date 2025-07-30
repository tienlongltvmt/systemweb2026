const firebaseConfig = {
  apiKey: "AIzaSyA2rUZZMSSzJa6ZG0vOLHUqkINzKAayjoU",
    authDomain: "systemz-notification.firebaseapp.com",
    projectId: "systemz-notification",
    storageBucket: "systemz-notification.appspot.com",
    messagingSenderId: "156752052585",
    appId: "1:156752052585:web:fb8d44fda803d0fdda7df8",
    measurementId: "G-RR2JLVLNNX"
};

if ('serviceWorker' in navigator) {
  const firebaseConfigParams = new URLSearchParams(firebaseConfig).toString();
  navigator.serviceWorker
    .register(`../firebase-messaging-sw.js?${firebaseConfigParams}`)
    .then(function (registration) {
      console.log('Registration successful, scope is:', registration.scope);
    })
    .catch(function (err) {
      console.log('Service worker registration failed, error:', err);
    });
}
