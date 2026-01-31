import { exec } from "child_process";

function run(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) return reject(err);
      resolve(stdout || stderr);
    });
  });
}

async function main() {
  console.log("=== TEST: Notification Queue ===");

  // 1. Add a queued notification
  console.log("\n→ Adding queued notification...");
  const create = await run(
    `curl -s -X POST http://localhost:3000/api/notification-queue \
      -H "Content-Type: application/json" \
      -d '{"user_id":1,"message":"Automated queue test"}'`
  );
  console.log(create);

  // 2. Fetch all queued notifications
  console.log("\n→ Fetching queued notifications...");
  const list = await run(`curl -s http://localhost:3000/api/notification-queue`);
  console.log(list);

  console.log("\n=== Notification Queue test complete ===");
}

main().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
