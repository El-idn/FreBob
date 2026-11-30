#!/usr/bin/env node
/**
 * Wake the free Render API before an investor demo.
 * Usage: npm run wake:render
 */
const url = (process.env.FREBOB_WAKE_URL || 'https://frebob-backend.onrender.com/v1/health').replace(
  /\/$/,
  '',
);

async function main() {
  console.log('Waking', url, '…');
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const text = await res.text();
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      body = { raw: text.slice(0, 200) };
    }
    const ms = Date.now() - started;
    if (!res.ok) {
      console.error(`FAIL ${res.status} in ${ms}ms`, body);
      process.exit(1);
    }
    console.log(`ok in ${ms}ms`, {
      store: body.store,
      gemini: body.geminiConfigured,
      yarn: body.yarnGptConfigured,
    });
  } catch (err) {
    console.error(
      'Wake failed:',
      err instanceof Error ? err.message : err,
      '\nRetry once — free Render can take ~1 minute on first request.',
    );
    process.exit(1);
  } finally {
    clearTimeout(timer);
  }
}

main();
