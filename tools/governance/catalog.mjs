import { catalog, prepareTask } from "./agent-catalog.mjs";

const args = process.argv.slice(2);
try {
  const write = args.length === 1 && args[0] === "--write";
  const registry = catalog(undefined, { write });
  if (args.length === 0 || write) {
    console.log(`Catálogo ${write ? "gerado" : "validado"}: ${registry.profiles.size} perfis, ${Object.keys(registry.aliases).length} migrações.`);
  } else if (args.length === 3 && args[0] === "--prepare") {
    console.log(JSON.stringify(prepareTask(registry, args[1], args[2]), null, 2));
  } else {
    throw new Error("Uso: node tools/governance/catalog.mjs [--write | --prepare <id> <tarefa>]");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
