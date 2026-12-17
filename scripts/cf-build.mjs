import { execSync } from "node:child_process";

const isInnerBuild = process.env.OPENNEXT_INNER_BUILD === "1";

if (isInnerBuild) {
  execSync("npx next build", { stdio: "inherit" });
} else {
  execSync("npx opennextjs-cloudflare build", {
    stdio: "inherit",
    env: {
      ...process.env,
      OPENNEXT_INNER_BUILD: "1",
    },
  });
}
