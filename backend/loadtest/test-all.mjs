// Usage: node test-all.mjs [baseUrl]
// Needs Node 18+, body.json in this folder, and: npm install socket.io-client
import { readFileSync, writeFileSync } from "fs";
import { io } from "socket.io-client";

const BASE = process.argv[2] || "http://localhost:5000";
const LEVELS = [10, 25, 50, 100, 200, 400]; // users, raised step by step
const SECONDS = 20; // time per HTTP step
const MAX_P95 = 2000; // ms
const MAX_ERROR = 1; // percent

const body = readFileSync("body.json", "utf8");
const post = {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body,
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const report = [
  "| Test | Users | OK/s | p50 ms | p95 ms | Error % | Pass |",
  "|---|---|---|---|---|---|---|",
];

function summarize(name, users, times, reasons, seconds) {
  times.sort((a, b) => a - b);
  const pct = (p) =>
    times.length
      ? Math.round(times[Math.ceil((p / 100) * times.length) - 1])
      : null;
  const errors = Object.values(reasons).reduce((a, b) => a + b, 0);
  const total = times.length + errors;
  const errorPct = total ? (errors / total) * 100 : 100;
  const pass = times.length > 0 && errorPct <= MAX_ERROR && pct(95) <= MAX_P95;
  const rate = seconds ? (times.length / seconds).toFixed(1) : "-";
  const row = `| ${name} | ${users} | ${rate} | ${pct(50) ?? "-"} | ${pct(95) ?? "-"} | ${errorPct.toFixed(2)} | ${pass ? "yes" : "NO"} |`;
  report.push(row);
  console.log(row);
  if (errors) console.log("  Errors:", reasons);
  writeFileSync("results.md", report.join("\n") + "\n");
  return pass;
}

async function httpStep(name, path, options, users) {
  const times = [];
  const reasons = {};
  const fail = (why) => (reasons[why] = (reasons[why] || 0) + 1);
  const start = Date.now();
  const end = start + SECONDS * 1000;

  async function user() {
    while (Date.now() < end) {
      const t = performance.now();
      try {
        const res = await fetch(BASE + path, {
          ...options,
          signal: AbortSignal.timeout(10000),
        });
        const text = await res.text();
        if (res.ok && !text.includes('"success":false'))
          times.push(performance.now() - t);
        else fail(`HTTP ${res.status} ${text.slice(0, 80)}`);
      } catch (err) {
        fail(err.cause?.code || err.name);
        await sleep(100);
      }
    }
  }

  await Promise.all(Array.from({ length: users }, user));
  return summarize(name, users, times, reasons, (Date.now() - start) / 1000);
}

// Opens many sockets, holds them for 10 s, counts failures and drops.
async function socketStep(users) {
  const times = [];
  const reasons = {};
  const fail = (why) => (reasons[why] = (reasons[why] || 0) + 1);
  const sockets = [];

  await Promise.all(
    Array.from(
      { length: users },
      () =>
        new Promise((done) => {
          const t = performance.now();
          const socket = io(BASE, {
            transports: ["websocket"],
            reconnection: false,
            timeout: 10000,
          });
          sockets.push(socket);
          socket.once("connect", () => {
            const ms = performance.now() - t;
            socket.once("disconnect", (why) => {
              times.splice(times.indexOf(ms), 1);
              fail(`dropped: ${why}`);
            });
            times.push(ms);
            done();
          });
          socket.once("connect_error", (err) => {
            fail(err.message);
            done();
          });
        }),
    ),
  );

  await sleep(10000);
  const pass = summarize("socket connect", users, times, reasons, 0);
  sockets.forEach((s) => {
    s.off("disconnect");
    s.disconnect();
  });
  return pass;
}

const tests = [
  ["health", (n) => httpStep("health", "/health", {}, n)],
  [
    "room create",
    (n) => httpStep("room create", "/api/game/room/create", post, n),
  ],
  ["login", (n) => httpStep("login", "/api/login", post, n)],
  ["socket connect", socketStep],
];

console.log(report.join("\n"));
for (const [name, run] of tests) {
  for (const users of LEVELS) {
    const pass = await run(users);
    await sleep(5000); // let the server recover
    if (!pass) {
      console.log(`${name}: stopped at ${users} users`);
      break;
    }
  }
}
console.log("Saved to results.md");
