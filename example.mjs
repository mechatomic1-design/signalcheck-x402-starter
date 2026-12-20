#!/usr/bin/env node
// SignalCheck starter: https://signalcheck.overloadstudio.ca/
// Usage:
//   node example.mjs example.com                 -> x402 challenge (HTTP 402), no payment made
//   SIGNALCHECK_API_KEY=... node example.mjs --rest hello@example.com
const BASE = "https://signalcheck.overloadstudio.ca";
const args = process.argv.slice(2);
const rest = args.includes("--rest");
const input = args.find((a) => !a.startsWith("--")) || "example.com";

if (rest) {
  const key = process.env.SIGNALCHECK_API_KEY;
  if (!key) {
    console.error("Set SIGNALCHECK_API_KEY to use the account REST API.");
    process.exit(1);
  }
  const res = await fetch(BASE + "/api/v1/lookup", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ type: "auto", input }),
  });
  console.log("HTTP", res.status);
  console.log(JSON.stringify(await res.json(), null, 2));
} else {
  const res = await fetch(BASE + "/x402/v1/lookup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "auto", input }),
  });
  console.log("HTTP", res.status, res.statusText);
  const header = res.headers.get("payment-required");
  if (res.status === 402 && header) {
    const challenge = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
    console.log(JSON.stringify(challenge, null, 2));
    for (const a of challenge.accepts || []) {
      const usdc = Number(a.amount) / 1e6;
      console.log(`Price: ${usdc} USDC on ${a.network}, pay to ${a.payTo}`);
    }
    console.log("Retry the same request with a PAYMENT-SIGNATURE header from an x402 client to get the result.");
  } else {
    console.log(await res.text());
  }
}
