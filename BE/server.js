const express = require("express");
const cors = require("cors");
const webpush = require("web-push");
const cron = require("node-cron");

const app = express();
app.use(cors());
app.use(express.json());

/* -------------------------
   VAPID KEYS
-------------------------- */

const VAPID_PUBLIC_KEY =
  "BJcgXiuBuvVG7Sl1W1X9znSHt4XqBW8f7c-tw-L89vexQUCCQlCJfElXg7BEadtPNmfKaDxFQ_1262dlqCoBVUg";
const VAPID_PRIVATE_KEY = "6ADQd1V0-PXDWj8NIWl8-cp5odmXH-vI6VA-kOZ9HiU";

webpush.setVapidDetails(
  "mailto:test@test.com",
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY,
);

/* -------------------------
   IN MEMORY DATABASE
-------------------------- */

let subscriptions = [];

function addSubscription(sub) {
  const exists = subscriptions.find((s) => s.endpoint === sub.endpoint);

  if (!exists) {
    subscriptions.push(sub);
  }
}

function getSubscriptions() {
  return subscriptions;
}

function removeSubscription(endpoint) {
  subscriptions = subscriptions.filter((s) => s.endpoint !== endpoint);
}

/* -------------------------
   ROUTES
-------------------------- */

// get public key (frontend needs this)
app.get("/vapid-public-key", (req, res) => {
  res.send(VAPID_PUBLIC_KEY);
});

// save subscription
app.post("/subscribe", (req, res) => {
  const subscription = req.body;

  addSubscription(subscription);

  console.log("New subscriber:", subscription.endpoint);

  res.status(201).json({ success: true });
});

// manual test notification
app.post("/notify", async (req, res) => {
  const { title, message } = req.body;

  await sendNotification(title, message);

  res.json({ success: true });
});

/* -------------------------
   SEND NOTIFICATION
-------------------------- */

async function sendNotification(title, message) {
  const payload = JSON.stringify({
    title,
    body: message,
  });

  const subs = getSubscriptions();

  for (const sub of subs) {
    try {
      await webpush.sendNotification(sub, payload);
    } catch (err) {
      console.error("Push failed:", err.statusCode);

      // remove invalid subscriptions
      if (err.statusCode === 410 || err.statusCode === 404) {
        removeSubscription(sub.endpoint);
      }
    }
  }
}

/* -------------------------
   CRON JOBS
-------------------------- */

// 9 AM
cron.schedule("0 9 * * *", () => {
  console.log("Running 9 AM notification");

  sendNotification(
    "Milk Collection Reminder",
    "Submit morning milk collection",
  );
});

// 5 PM
cron.schedule("0 17 * * *", () => {
  console.log("Running 5 PM notification");

  sendNotification(
    "Milk Collection Reminder",
    "Submit evening milk collection",
  );
});

// Every 10 sec
cron.schedule("*/5 * * * * *", () => {
  const now = new Date();

  const time = now.toLocaleTimeString("en-IN", {
    hour12: false,
  });

  console.log("Running Every 5 sec notification", time);

  sendNotification(
    `Milk Collection Reminder ${time}`,
    "Submit evening milk collection",
  );
});

/* -------------------------
   SERVER
-------------------------- */

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
