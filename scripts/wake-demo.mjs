#!/usr/bin/env node
/**
 * Wake the free Render API and print the browser demo checklist.
 * Usage: npm run wake:demo
 */
const apiHealth = (
  process.env.FREBOB_WAKE_URL || 'https://frebob-backend.onrender.com/v1/health'
).replace(/\/$/, '');
const webUrl = (process.env.FREBOB_WEB_URL || 'https://frebob-web.onrender.com').replace(/\/$/, '');

async function main() {
  console.log('1) Waking API', apiHealth, '…');
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    const res = await fetch(apiHealth, { signal: controller.signal });
    const body = await res.json().catch(() => ({}));
    const ms = Date.now() - started;
    if (!res.ok) {
      console.error(`API FAIL ${res.status} in ${ms}ms`, body);
      process.exit(1);
    }
    console.log(`   ok in ${ms}ms`, {
      store: body.store,
      gemini: body.geminiConfigured,
      yarn: body.yarnGptConfigured,
      voiceLangs: body.yarnGptVoiceLanguages,
    });
  } catch (err) {
    console.error(
      '   Wake failed:',
      err instanceof Error ? err.message : err,
      '\n   Retry once — free Render can take ~1 minute on first request.',
    );
    process.exit(1);
  } finally {
    clearTimeout(timer);
  }

  console.log('\n2) Browser pitch URL');
  console.log(`   ${webUrl}`);
  console.log('\nChecklist');
  console.log('   [ ] Open the web URL (incognito if needed)');
  console.log('   [ ] Sign in or Explore Demo');
  console.log('   [ ] Settings → Connection shows API reachable + Gemini/YarnGPT');
  console.log('   [ ] Ask Bob → speaker plays YarnGPT (not Pidgin)');
  console.log('   [ ] Refresh a deep path (e.g. /settings) — no 404');
  console.log('\nLocal web alternate: npm run web  →  http://localhost:8081');
}

main();
