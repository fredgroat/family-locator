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
  console.log("=== TEST: Notification History ===");

  // 1. Create a history entry
  console.log("\n→ Creating history entry...");
  const create = await run(
    `curl -s -X POST http://localhost:3000/api/notification-history \
      -H "Content-Type: application/json" \
      -d '{"user_id":1,"message":"Automated history test"}'`
  );
  console.log(create);

  // 2. Fetch history entries
  console.log("\n→ Fetching notification history...");
  const list = await run(`curl -s http://localhost:3000/api/notification-history`);
  console.log(list);

  console.log("\n=== Notification History test complete ===");
}

main().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
