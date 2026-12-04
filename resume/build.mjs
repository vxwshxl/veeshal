// Prints resume/resume.html to public/RESUME - VEESHAL.pdf with headless Chrome (one US-letter page).
// Run from the repo root: node resume/build.mjs [output.pdf]
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] ?? resolve(here, '../public/RESUME - VEESHAL.pdf'));
const chrome = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found: set CHROME to its path');

execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  '--virtual-time-budget=4000',
  `--print-to-pdf=${out}`,
  pathToFileURL(resolve(here, 'resume.html')).href,
], { stdio: 'inherit' });
console.log(`wrote ${out}`);
