import { coordinator } from "./coordinator.mjs";

const usage = `node tools/mission/cli.mjs plan <all|perfil[,perfil]> [timeoutMs]
node tools/mission/cli.mjs status <id>
node tools/mission/cli.mjs run <id> <approval>
node tools/mission/cli.mjs cancel <id>`;

async function main([command, ...args]) {
  const local = coordinator();
  if (command === "plan" && (args.length === 1 || (args.length === 2 && /^\d+$/.test(args[1])))) {
    return local.plan(args[0], args.length === 2 ? Number(args[1]) : undefined);
  }
  if (command === "status" && args.length === 1) return local.status(args[0]);
  if (command === "cancel" && args.length === 1) return local.cancel(args[0]);
  if (command === "run" && args.length === 2) {
    const controller = new AbortController();
    for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => controller.abort());
    const result = await local.run(...args, { signal: controller.signal });
    if (result.status !== "passed") process.exitCode = 1;
    return result;
  }
  throw new Error(usage);
}

try {
  console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
