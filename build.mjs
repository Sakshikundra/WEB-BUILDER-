import { execSync } from "child_process";
import fs from "fs";

try {
  console.log("Starting Next.js build...");
  const result = execSync("npx next build", {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ANTHROPIC_API_KEY: "dummy" },
    stdio: "pipe"
  });
  console.log("Build successful.");
  fs.writeFileSync("build.log", result);
} catch (error) {
  console.error("Build failed.");
  fs.writeFileSync("build.log", error.stdout + "\n" + error.stderr);
}
