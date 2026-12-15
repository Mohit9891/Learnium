/**
 * Keep-alive ping for the free Render web service.
 *
 * Render spins down free web services after 15 minutes without inbound
 * traffic. The Render Cron Job defined in /render.yaml runs this script
 * every 10 minutes; the GET to /api/health counts as inbound traffic and
 * wakes the service if it has spun down (Render holds the connection while
 * it spins back up, ~1 minute), so retries cover slow wake-ups.
 *
 * Uses only Node built-ins (core https, agent:false so the socket closes
 * after each response and the process exits cleanly).
 */
const https = require('https');

const HEALTH_URL =
  process.env.HEALTH_URL || 'https://learnium-wxsl.onrender.com/api/health';
const MAX_ATTEMPTS = 3;

function pingOnce(attempt) {
  return new Promise((resolve) => {
    const req = https.get(
      HEALTH_URL,
      { agent: false, timeout: 120000 },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          const ok = res.statusCode >= 200 && res.statusCode < 300;
          console.log(
            `[keepalive] attempt ${attempt}: HTTP ${res.statusCode} ${data.slice(0, 120)}`
          );
          resolve(ok);
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('request timed out')));
    req.on('error', (err) => {
      console.error(`[keepalive] attempt ${attempt} failed: ${err.message}`);
      resolve(false);
    });
  });
}

(async () => {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    if (await pingOnce(attempt)) return; // exitCode stays 0
    if (attempt < MAX_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, 15000));
    }
  }
  console.error('[keepalive] health endpoint unreachable after retries');
  process.exitCode = 1;
})();
