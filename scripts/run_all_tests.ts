import { exec } from "child_process";

function run(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      if (err) return reject(err);
      resolve(stdout || stderr);
    });
  });
}

async function section(title: string, command: string) {
  console.log(`\n==============================`);
  console.log(`=== ${title}`);
  console.log(`==============================\n`);

  const output = await run(command);
  console.log(output);
}

async function main() {
  console.log("🔥 Running ALL backend tests...\n");

  await section(
    "Notifications Test",
    "npx ts-node scripts/tests/test_notifications.ts"
  );

  await section(
    "Notification Queue Test",
    "npx ts-node scripts/tests/test_notification_queue.ts"
  );

  await section(
    "Notification History Test",
    "npx ts-node scripts/tests/test_notification_history.ts"
  );

  await section(
    "Dispatcher Test",
    "npx ts-node scripts/tests/test_dispatcher.ts"
  );

  console.log("\n🎉 ALL TESTS COMPLETE — system is healthy.\n");
}

main().catch((err) => {
  console.error("❌ Master test runner failed:", err);
  process.exit(1);
});
