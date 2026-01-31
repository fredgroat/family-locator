// run_frontend_tests.js

const { registerDevice } = require("./lib/devices");
const { getNotifications } = require("./lib/notifications");
const { getGroups, getInvites } = require("./lib/groups");

async function run() {
  console.log("\n=== FRONTEND FLOW TEST ===\n");

  // 1. Register device
  console.log("→ Registering device...");
  const reg = await registerDevice(`browser-${Date.now()}`);
  console.log("  Status:", reg.status);
  console.log("  Device:", reg.data);

  const deviceId = reg.data?.device_id;
  if (!deviceId) {
    console.log("\n✖ No deviceId returned — stopping.\n");
    return;
  }

  // 2. Inbox
  console.log("\n→ Fetching inbox...");
  const inbox = await getNotifications(deviceId);
  console.log("  Status:", inbox.status);
  console.log("  Items:", inbox.data);

  // 3. Groups (initial)
  console.log("\n→ Fetching groups (initial)...");
  const groups1 = await getGroups(deviceId);
  console.log("  Status:", groups1.status);
  console.log("  Groups:", groups1.data);

  // 4. Invites
  console.log("\n→ Fetching invites...");
  const invites = await getInvites(deviceId);
  console.log("  Status:", invites.status);
  console.log("  Invites:", invites.data);

  console.log("\n=== DONE ===\n");
}

run();
