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
  console.log("=== TEST: Notification Dispatcher ===");

  // 1. Add a queued notification
  console.log("\n→ Adding queued notification...");
  const create = await run(
    `curl -s -X POST http://localhost:3000/api/notification-queue \
      -H "Content-Type: application/json" \
      -d '{"user_id":1,"message":"Automated dispatcher test"}'`
  );
  console.log(create);

  // 2. Run the dispatcher script
  console.log("\n→ Running dispatcher engine...");
  const dispatch = await run(`npx ts-node scripts/runDispatcher.ts`);
  console.log(dispatch);

  // 3. Fetch queue (should be empty)
  console.log("\n→ Fetching queue after dispatch...");
  const queue = await run(`curl -s http://localhost:3000/api/notification-queue`);
  console.log(queue);

  // 4. Fetch history (should contain the delivered entry)
  console.log("\n→ Fetching history after dispatch...");
  const history = await run(`curl -s http://localhost:3000/api/notification-history`);
  console.log(history);

  console.log("\n=== Dispatcher test complete ===");
}

main().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
