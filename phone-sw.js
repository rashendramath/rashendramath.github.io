// Milova on the phone: shows "Milova is calling" when your own PC knocks, and opens the call when you tap it.
// The knock itself carries nothing; what she wants to say is read from your account after you open the page.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const pages = () => self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((all) => all.filter((c) => new URL(c.url).pathname.startsWith("/phone")));

self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    for (const c of await pages()) c.postMessage("milova-calling");
    await self.registration.showNotification("Milova is calling 📞", {
      body: "Tap to answer", tag: "milova-call", renotify: true, requireInteraction: true, icon: "/milova-192.png", badge: "/milova-96.png",
      vibrate: [500, 250, 500, 250, 500, 600, 500, 250, 500], actions: [{ action: "answer", title: "Answer" }, { action: "no", title: "Not now" }],
    });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  if (e.action === "no") return;
  e.waitUntil((async () => {
    const [open] = await pages();
    if (open) { await open.focus(); open.postMessage("milova-calling"); return; }
    await self.clients.openWindow("/phone/?call=1");
  })());
});
