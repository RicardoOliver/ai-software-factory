import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";

export function digest(data) {
  return createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

function directory(dir) {
  if (!fs.lstatSync(dir).isDirectory()) throw new Error("Diretório inseguro");
  return dir;
}

export function openJournal(root, id, create = false) {
  if (typeof id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) {
    throw new Error("ID de missão inválido");
  }
  if (create) fs.mkdirSync(root, { recursive: true, mode: 0o700 });
  const dir = path.join(directory(root), id);
  if (create) fs.mkdirSync(dir, { mode: 0o700 });
  directory(dir);
  const file = (seq) => path.join(dir, seq + ".json");

  function load() {
    const events = [];
    let head = null;
    const entries = fs.readdirSync(dir).filter((name) => name.endsWith(".json"));
    if (!entries.length || entries.length > 64) throw new Error("Tamanho de diário inválido");
    for (let seq = 0; seq < entries.length; seq++) {
      const name = file(seq);
      const stat = fs.lstatSync(name);
      if (!stat.isFile() || stat.size > 65536) throw new Error("Registro inseguro");
      const { event, checksum } = JSON.parse(fs.readFileSync(name, "utf8"));
      if (event.id !== id || event.seq !== seq || event.previous !== head ||
          checksum !== digest(event)) throw new Error("Diário inconsistente");
      events.push(event);
      head = checksum;
    }
    return { events, head };
  }

  // A hard link publishes one complete record only if nobody else won this sequence.
  function append({ events, head }, type, data = {}, at = Date.now()) {
    const seq = events.length;
    const event = { id, seq, previous: head, at, actor: "local", type, data };
    const checksum = digest(event);
    const temp = path.join(dir, randomUUID() + ".tmp");
    fs.writeFileSync(temp, JSON.stringify({ event, checksum }) + "\n", { mode: 0o600, flag: "wx" });
    try {
      fs.linkSync(temp, file(seq));
    } catch (err) {
      if (err.code === "EEXIST") throw new Error("Conflito de versão", { cause: err });
      throw err;
    } finally {
      fs.unlinkSync(temp);
    }
    return { events: [...events, event], head: checksum };
  }
  return { load, append, changed: (seq) => fs.existsSync(file(seq)) };
}
