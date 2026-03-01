import { execSync } from "child_process";
import { writeFileSync } from "fs";

try {
  const result = execSync("npm run build");
  writeFileSync("build.log", result);
} catch (error) {
  writeFileSync("build.log", error.stdout + "\n" + error.stderr);
}
