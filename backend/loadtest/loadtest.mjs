// Usage: node loadtest.mjs <url> [users] [seconds] [body.json]   (Node 18+, no installs)
import { readFileSync } from "fs";

const [url, users = "20", seconds = "30", bodyFile] = process.argv.slice(2);
if (!url) {
  console.error("Usage: node loadtest.mjs <url> [users] [seconds] [body.json]");
  process.exit(1);
}

// A body file turns the request into a JSON POST.
const options = bodyFile
  ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: readFileSync(bodyFile, "utf8"),
    }
  : {};

const times = [];
let errors = 0;
const reasons = {};
const fail = (why) => {
  errors++;
  reasons[why] = (reasons[why] || 0) + 1;
};
const start = Date.now();
const end = start + Number(seconds) * 1000;

// One virtual user: send a request, wait for the reply, repeat.
async function user() {
  while (Date.now() < end) {
    const t = performance.now();
    try {
      const res = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(10000),
      });
      const text = await res.text();
      // This API reports failures as HTTP 200 with success:false.
      if (res.ok && !text.includes('"success":false'))
        times.push(performance.now() - t);
      else fail(`HTTP ${res.status} ${text.slice(0, 100)}`);
    } catch (err) {
      fail(err.cause?.code || err.name);
    }
  }
}

(async () => {
  await Promise.all(Array.from({ length: Number(users) }, user));
  const elapsed = (Date.now() - start) / 1000;
  const total = times.length + errors;
  times.sort((a, b) => a - b);
  const pct = (p) =>
    times.length
      ? times[Math.ceil((p / 100) * times.length) - 1].toFixed(0) + " ms"
      : "n/a";

  console.log(`Users:         ${users}`);
  console.log(`Requests:      ${total}`);
  console.log(`Successful/s:  ${(times.length / elapsed).toFixed(1)}`);
  console.log(
    `Error rate:    ${total ? ((errors / total) * 100).toFixed(2) : 0}%`,
  );
  console.log(`p50 / p95:     ${pct(50)} / ${pct(95)}`);
  if (errors) console.log("Errors:", reasons);
})();
