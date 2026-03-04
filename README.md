# Web Push Notification Demo

## Purpose

This project demonstrates how to send **Web Push Notifications** from a backend server to user's browsers.
Notifications can appear even if the **website tab is closed**, as long as the user has previously allowed notifications.

---

# Libraries Used (Important)

### Backend

- **express** → Creates the backend server and APIs
- **web-push** → Sends push notifications to browsers
- **node-cron** → Runs scheduled jobs (for sending notifications at specific times)

### Frontend

- **react** → Frontend UI
- **Service Worker API** → Receives push messages in the background
- **Notification API** → Displays system notifications

---

# How to Run the Project

## 1. Install Dependencies

Backend:

```
cd BE
npm install
```

Frontend:

```
cd FE
npm install
```

## 2. Generate VAPID Keys

Before running the project, generate VAPID keys.
These keys identify your server when sending push notifications.

Run the following command inside the backend folder:

```
npx web-push generate-vapid-keys
```

Example output:

Public Key:
BExxxxxxxxxxxxxxxxxxxxxxxxx

Private Key:
KExxxxxxxxxxxxxxxxxxxxxxxxx

Copy these keys and add them to your server.js file.

## 3. Start Backend Server

Run the backend using nodemon:

```
nodemon server.js
```

Backend will run on:

http://localhost:5000

---

## 3. Start Frontend

Run the React development server:

```
npm run dev
```

Frontend will run on:

http://localhost:5173

---

# How to Use

1. Open the frontend URL in your browser.
2. Allow **notification permission** when prompted.
3. The browser will subscribe to push notifications.
4. The subscription is sent to the backend server.
5. When the backend cron job runs, it sends notifications to all subscribed users.
6. Notifications will appear as **system notifications** on your device.
