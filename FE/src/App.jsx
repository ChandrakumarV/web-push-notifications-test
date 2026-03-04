import { useEffect } from "react";

const SERVER_URL = "http://localhost:5000";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

function App() {
  async function initPush() {
    try {
      if (!("serviceWorker" in navigator)) {
        console.log("Service workers not supported");
        return;
      }

      if (!("PushManager" in window)) {
        console.log("Push not supported");
        return;
      }

      // register service worker
      const registration = await navigator.serviceWorker.register("/sw.js");

      console.log("Service Worker registered");

      // ask permission
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        console.log("Notification permission denied");
        return;
      }

      // get public key from server
      const res = await fetch(`${SERVER_URL}/vapid-public-key`);
      const publicKey = await res.text();

      // subscribe
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      console.log("Push subscription:", subscription);

      // send subscription to server
      await fetch(`${SERVER_URL}/subscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subscription),
      });

      console.log("Subscription saved on server");
    } catch (err) {
      console.error("Push setup failed:", err);
    }
  }

  useEffect(() => {
    initPush();
  }, []);

  return (
    <div style={{ padding: 40 }}>
      <h1>Milk Shop App</h1>
      <p>Push notifications enabled</p>
      <p>Check console logs</p>
    </div>
  );
}

export default App;
// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'

// function App() {
//   const [count, setCount] = useState(0)

//   return (
//     <>
//       <div>
//         <a href="https://vite.dev" target="_blank">
//           <img src={viteLogo} className="logo" alt="Vite logo" />
//         </a>
//         <a href="https://react.dev" target="_blank">
//           <img src={reactLogo} className="logo react" alt="React logo" />
//         </a>
//       </div>
//       <h1>Vite + React</h1>
//       <div className="card">
//         <button onClick={() => setCount((count) => count + 1)}>
//           count is {count}
//         </button>
//         <p>
//           Edit <code>src/App.jsx</code> and save to test HMR
//         </p>
//       </div>
//       <p className="read-the-docs">
//         Click on the Vite and React logos to learn more
//       </p>
//     </>
//   )
// }

// export default App
