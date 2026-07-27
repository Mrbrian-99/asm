import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium-browser'
].filter(Boolean);

const chrome = chromeCandidates.find((p) => fs.existsSync(p));
if (!chrome) {
  console.error('No Chrome/Edge found for e2e tests');
  process.exit(1);
}

const base = process.env.E2E_BASE || 'http://127.0.0.1:4173';

const routes = [
  { name: 'home', hash: '#/', must: ['Fundamentals', 'Practice', 'XOR Cipher'] },
  { name: 'lesson-registers', hash: '#/lesson/registers', must: ['x64 Registers', 'Mark as Complete'] },
  { name: 'lesson-stack', hash: '#/lesson/stack', must: ['The Stack'] },
  { name: 'lesson-arithmetic', hash: '#/lesson/arithmetic', must: ['Arithmetic'] },
  { name: 'lesson-bitwise', hash: '#/lesson/bitwise', must: ['Bitwise Logic'] },
  { name: 'lesson-strings', hash: '#/lesson/strings', must: ['String Operations'] },
  { name: 'lesson-fileio', hash: '#/lesson/fileio', must: ['File I/O'] },
  { name: 'projects-hub', hash: '#/projects', must: ['Practice Projects', 'XOR Cipher', 'Base Converter', 'Sorting'] },
  { name: 'project-xor', hash: '#/projects/xor', must: ['XOR Cipher', 'Encrypt'] },
  { name: 'project-converter', hash: '#/projects/converter', must: ['Number Base Converter', 'Decimal'] },
  { name: 'project-sorter', hash: '#/projects/sorter', must: ['Sorting Visualiser', 'Bubble Sort'] },
  { name: 'editor', hash: '#/editor', must: ['Code Playground', 'Run', 'Registers'] },
  { name: 'games', hash: '#/games', must: ['Mini-Games Hub', 'Register Match'] },
  { name: 'game-rm', hash: '#/games/register-match', must: ['Register Match'] },
  { name: 'game-id', hash: '#/games/instruction-decode', must: ['Instruction Decoder'] },
  { name: 'game-bw', hash: '#/games/bitwise-challenge', must: ['Bitwise Challenge'] },
  { name: 'game-sp', hash: '#/games/stack-puzzle', must: ['Stack Puzzle'] },
  { name: 'leaderboard', hash: '#/leaderboard', must: ['Global Leaderboard'] },
  { name: 'advanced', hash: '#/advanced', must: ['Memory Dump', 'HTTP'] },
  { name: '404', hash: '#/does-not-exist', must: ['404'] }
];

function dumpDom(url) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--virtual-time-budget=10000',
        '--run-all-compositor-stages-before-draw',
        '--dump-dom',
        url
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, out, err }));
  });
}

function extractApp(html) {
  const m = html.match(/<main[^>]*id="app"[^>]*>([\s\S]*?)<\/main>/i);
  return m ? m[1] : '';
}

let failed = 0;

console.log(`E2E base: ${base}`);
console.log(`Browser: ${chrome}\n`);

for (const route of routes) {
  const url = `${base}/${route.hash}`;
  const { out } = await dumpDom(url);
  const app = extractApp(out);
  const hay = app || out;
  const problems = [];

  if (/Page Error/i.test(hay)) problems.push('Page Error shown');
  if (/>Loading\.\.\.</.test(hay)) problems.push('stuck on Loading');
  if (app.length < 40 && route.name !== '404') problems.push(`app too short (${app.length})`);

  for (const needle of route.must) {
    if (!hay.includes(needle)) problems.push(`missing "${needle}"`);
  }

  if (problems.length) {
    failed++;
    console.error(`FAIL ${route.name}: ${problems.join('; ')}`);
  } else {
    console.log(`PASS ${route.name} (app ${app.length} chars)`);
  }
}

// Stress: hammer navigation dumps rapidly
console.log('\nStress: 12 rapid route dumps...');
const stressRoutes = ['#/', '#/projects', '#/editor', '#/games', '#/advanced', '#/lesson/registers'];
const t0 = Date.now();
for (let i = 0; i < 12; i++) {
  const hash = stressRoutes[i % stressRoutes.length];
  const { out } = await dumpDom(`${base}/${hash}`);
  if (/Page Error/i.test(out)) {
    failed++;
    console.error(`FAIL stress iter ${i} on ${hash}`);
    break;
  }
}
const dt = Date.now() - t0;
console.log(`Stress finished in ${dt}ms`);

if (failed > 0) {
  console.error(`\n${failed} e2e check(s) failed`);
  process.exit(1);
}
console.log('\nAll e2e checks passed.');
