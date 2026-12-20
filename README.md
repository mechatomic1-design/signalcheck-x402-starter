# SignalCheck x402 Starter

Call [SignalCheck](https://signalcheck.overloadstudio.ca/), an evidence-based email, phone, IP and domain checker from Overload Studio, from the command line or Node.js.

There are two ways to call it:

| Path | Endpoint | Auth / payment |
|---|---|---|
| **x402 pay-per-lookup** (no account) | `POST https://signalcheck.overloadstudio.ca/x402/v1/lookup` | x402 v2 `exact`, **$0.005 USDC** per lookup on Base mainnet (`eip155:8453`) |
| **Account REST API** (API key + credits) | `POST https://signalcheck.overloadstudio.ca/api/v1/lookup` | `Authorization: Bearer <SignalCheck API key>` |

Request body for both: `{"type":"auto","input":"example.com"}`, where `type` is one of `auto`, `email`, `phone`, `ip`, `domain`.

## Links

- SignalCheck (General Edition): https://signalcheck.overloadstudio.ca/general/
- SignalCheck for Contractors: https://signalcheck.overloadstudio.ca/contractors/
- Free lookup directory (area codes, country codes, email providers, disposable domains): https://signalcheck.overloadstudio.ca/check/
- x402 machine docs: https://signalcheck.overloadstudio.ca/docs/x402
- OpenAPI: https://signalcheck.overloadstudio.ca/openapi.yaml
- Agent skill: https://signalcheck.overloadstudio.ca/skill.md

## x402 with curl

The first request returns **HTTP 402 Payment Required** with a base64 `PAYMENT-REQUIRED` header that describes the price, network, asset and pay-to address:

```bash
curl -i -X POST https://signalcheck.overloadstudio.ca/x402/v1/lookup \
  -H 'Content-Type: application/json' \
  -d '{"type":"domain","input":"example.com"}'
```

Decode the challenge:

```bash
curl -s -D - -o /dev/null -X POST https://signalcheck.overloadstudio.ca/x402/v1/lookup \
  -H 'Content-Type: application/json' \
  -d '{"type":"email","input":"hello@example.com"}' \
  | tr -d '\r' | awk 'tolower($1)=="payment-required:" {print $2}' | base64 -d
```

A compatible x402 client signs the payment and retries the same request with a `PAYMENT-SIGNATURE` header. See the [x402 docs](https://signalcheck.overloadstudio.ca/docs/x402) and the [x402 protocol](https://github.com/coinbase/x402).

## Account REST API with curl

```bash
curl -s -X POST https://signalcheck.overloadstudio.ca/api/v1/lookup \
  -H "Authorization: Bearer $SIGNALCHECK_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"type":"auto","input":"+1 403 555 0100"}'
```

Without a key the REST API answers `401 UNAUTHORIZED`.

## Node.js (no dependencies, Node 18+)

```bash
node example.mjs example.com          # x402: prints the 402 challenge
SIGNALCHECK_API_KEY=... node example.mjs --rest hello@example.com
```

`example.mjs` never holds a wallet or private key and never pays. It shows the challenge an x402 client would pay. To pay automatically, wrap `fetch` with an x402 client such as [`@x402/fetch`](https://www.npmjs.com/package/@x402/fetch).

## What SignalCheck does and does not claim

SignalCheck reports syntax, numbering-plan, DNS and configured IP-provider evidence. It does not claim carrier reachability, DNC status, SMTP mailbox existence or paid reputation intelligence.

## License

[MIT](LICENSE)
