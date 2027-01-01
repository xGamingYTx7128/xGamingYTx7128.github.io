// LIVE COUNTERS: paste your Firebase config between the { } below.
const firebaseConfig = {
  apiKey: "AIzaSyD41exCeyp4uU0i5bSHhyHafi8vniQxQa0",
  databaseURL: "https://roshan-s-arcade-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "roshan-s-arcade",
  appId: "1:268579692724:web:fc97e974e1d65dd28877e1"
};

const box = document.getElementById("liveStats");

async function start() {
  if (firebaseConfig.databaseURL === "PASTE_HERE") return; // stays hidden until set up
  const base = "https://www.gstatic.com/firebasejs/10.12.2/";
  const { initializeApp } = await import(base + "firebase-app.js");
  const db = await import(base + "firebase-database.js");
  const data = db.getDatabase(initializeApp(firebaseConfig));

  db.onValue(db.ref(data, "views"), (s) => {
    document.getElementById("viewCount").textContent = (s.val() || 0).toLocaleString();
    box.hidden = false;
  });
  db.onValue(db.ref(data, "online"), (s) => {
    document.getElementById("onlineCount").textContent = s.size;
  });

  // Mark this tab as online, and remove it when the visitor leaves.
  const me = db.push(db.ref(data, "online"));
  db.onValue(db.ref(data, ".info/connected"), async (s) => {
    if (s.val() !== true) return;
    await db.onDisconnect(me).remove();
    await db.set(me, true);
  });

  // Count one view per browser tab session, so refreshing doesn't add more.
  if (!sessionStorage.getItem("counted")) {
    await db.runTransaction(db.ref(data, "views"), (n) => (n || 0) + 1);
    sessionStorage.setItem("counted", "yes");
  }
}

start().catch((error) => console.error("Live counter:", error));
