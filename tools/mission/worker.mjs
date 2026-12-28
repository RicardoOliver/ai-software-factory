import { parentPort, workerData } from "node:worker_threads";
import { calculateMatchPercent, promptBody } from "../governance/score.mjs";

const { prompt, patterns } = workerData;
parentPort.postMessage(calculateMatchPercent(promptBody(prompt), patterns));
