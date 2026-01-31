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
  console.log("=== TEST: Notifications ===");

  // 1. Create a notification
  console.log("\n→ Creating notification...");
  const create = await run(
    `curl -s -X POST http://localhost:3000/api/notifications \
      -H "Content-Type: application/json" \
      -d '{"user_id":1,"message":"Automated test notification"}'`
  );
  console.log(create);

  // 2. Fetch all notifications
  console.log("\n→ Fetching all notifications...");
  const list = await run(`curl -s http://localhost:3000/api/notifications`);
  console.log(list);

  console.log("\n=== Notifications test complete ===");
}

main().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
