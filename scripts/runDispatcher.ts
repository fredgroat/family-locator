import { runNotificationDispatcher } from "../src/engines/notificationDispatcher";

async function main() {
  console.log("▶ Running notification dispatcher script...");
  await runNotificationDispatcher();
  console.log("✔ Dispatcher finished");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Dispatcher error:", err);
  process.exit(1);
});
