import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
const env = {
  ...process.env,
  STUDIO_ORIGIN: "http://127.0.0.1:3142",
  STUDIO_MODEL_URL: "http://127.0.0.1:18480",
  SCROLLFLOW_AI_KEY: randomUUID(),
};
const args = { stdio: ["ignore", "ignore", "inherit"], windowsHide: true };
const model = spawn(
  process.argv[2],
  [
    "-m",
    process.argv[3],
    "--host",
    "127.0.0.1",
    "--port",
    "18480",
    "-c",
    "4096",
    "-np",
    "1",
  ],
  { ...args, env: { ...process.env, LLAMA_API_KEY: env.SCROLLFLOW_AI_KEY } },
);
const web = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3142"],
  { ...args, env },
);
try {
  for (let n = 0; n < 60; n++) {
    if (web.exitCode !== null || model.exitCode !== null)
      throw Error("test services exited");
    if (
      await fetch(env.STUDIO_MODEL_URL + "/health", {
        headers: { Authorization: "Bearer " + env.SCROLLFLOW_AI_KEY },
      })
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await delay(1000);
  }
  const test = spawn(
    process.execPath,
    [
      process.argv[4] === "auto"
        ? "studio-runtime/auto-test.mjs"
        : process.argv[4] === "templates"
          ? "studio-runtime/templates-test.mjs"
          : process.argv[4] === "app"
            ? "studio-runtime/app-test.mjs"
            : "studio-runtime/e2e.mjs",
    ],
    {
      env: { ...process.env, TEST_ORIGIN: env.STUDIO_ORIGIN },
      windowsHide: true,
      stdio: "inherit",
    },
  );
  const [code] = await once(test, "exit");
  process.exitCode = code ?? 1;
} finally {
  web.kill();
  model.kill();
}
