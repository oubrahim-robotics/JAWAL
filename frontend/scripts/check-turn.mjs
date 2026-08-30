/**
 * Verifies a TURN server actually works, before you waste time debugging a call.
 *
 *   node scripts/check-turn.mjs turn:192.168.1.42:3478 jawal jawaldev
 *
 * It forces iceTransportPolicy:"relay" so ONLY relay candidates can be produced —
 * if any come back, the relay is genuinely reachable and authenticating.
 *
 * Common failures:
 *   701 host lookup   -> the hostname does not resolve (dead/typo'd server)
 *   401 unauthorized  -> wrong username/credential
 *   no candidates     -> firewall blocking UDP/TCP 3478 or the relay port range
 *
 * Requires playwright (dev-only, not a runtime dependency):
 *   npx --yes playwright@1.62.1 install chromium
 *   npm i -D playwright
 */
let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {
  console.error(
    "This check needs playwright. Install it once with:\n  npm i -D playwright && npx playwright install chromium"
  );
  process.exit(1);
}

const [url, username, credential] = process.argv.slice(2);

if (!url) {
  console.error("usage: node scripts/check-turn.mjs <turn-url> [username] [credential]");
  process.exit(1);
}

const iceServers = [
  username && credential ? { urls: url.split(",").map((u) => u.trim()), username, credential } : { urls: url },
];

const browser = await chromium.launch();
const page = await browser.newPage();
// about:blank is fine: RTCPeerConnection needs no page content.
await page.goto("about:blank");

const result = await page.evaluate(async (iceServers) => {
  return await new Promise((resolve) => {
    const relay = [];
    const errors = [];
    let pc;
    try {
      pc = new RTCPeerConnection({ iceServers, iceTransportPolicy: "relay" });
    } catch (e) {
      return resolve({ fatal: String(e) });
    }
    pc.onicecandidateerror = (e) => errors.push({ code: e.errorCode, text: e.errorText, url: e.url });
    pc.onicecandidate = (e) => {
      if (e.candidate) {
        if (e.candidate.candidate.includes("typ relay")) relay.push(e.candidate.candidate);
      } else {
        resolve({ relay, errors });
      }
    };
    pc.createDataChannel("probe");
    pc.createOffer().then((o) => pc.setLocalDescription(o));
    setTimeout(() => resolve({ relay, errors, timedOut: true }), 12000);
  });
}, iceServers);

await browser.close();

console.log(`\nTURN: ${url}`);
if (result.fatal) {
  console.log(`FAILED to construct peer connection: ${result.fatal}`);
  process.exit(1);
}

if (result.relay?.length) {
  console.log(`WORKS — ${result.relay.length} relay candidate(s)`);
  result.relay.slice(0, 2).forEach((c) => console.log(`  ${c}`));
  process.exit(0);
}

console.log("NOT WORKING — no relay candidates");
const seen = new Map((result.errors ?? []).map((e) => [`${e.code}${e.url}`, e]));
[...seen.values()].slice(0, 6).forEach((e) => console.log(`  error ${e.code}: ${e.text}  (${e.url})`));
if (!seen.size) console.log("  (no ICE errors reported — likely a firewall dropping packets silently)");
process.exit(1);
