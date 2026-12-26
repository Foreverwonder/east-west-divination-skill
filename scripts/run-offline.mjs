#!/usr/bin/env node
/**
 * Cross-platform offline wrapper for scripts/mingyu.mjs.
 * - Automatically strips UTF-8 BOM from --input-file JSON (fixes Windows PowerShell Set-Content -Encoding UTF8 quirk).
 * - Guarantees 100% local offline execution against the bundled scripts/mingyu.mjs.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const enginePath = path.join(__dirname, 'mingyu.mjs');

if (!fs.existsSync(enginePath)) {
  console.error(`[east-west-divination] Missing offline engine: ${enginePath}`);
  process.exit(1);
}

const rawArgs = process.argv.slice(2);
if (rawArgs.length === 0 || rawArgs[0] === '--help' || rawArgs[0] === '-h') {
  console.log([
    'East-West Divination Offline Runner (wrapping scripts/mingyu.mjs)',
    '',
    'Usage:',
    '  node scripts/run-offline.mjs methods',
    '  node scripts/run-offline.mjs schema <method>',
    '  node scripts/run-offline.mjs prompts [method]',
    '  node scripts/run-offline.mjs calculate <method> --input-file <path> [--output <out.json>] [--compact]',
    '  node scripts/run-offline.mjs reprompt <method> --result-file <out.json> --question "<text>"',
  ].join('\n'));
  process.exit(0);
}

const forwardedArgs = [...rawArgs];
const tempFiles = [];

try {
  for (let i = 0; i < forwardedArgs.length; i += 1) {
    if (forwardedArgs[i] === '--input-file' && i + 1 < forwardedArgs.length) {
      const inputPath = forwardedArgs[i + 1];
      if (fs.existsSync(inputPath)) {
        const buf = fs.readFileSync(inputPath);
        // Strip UTF-8 BOM (EF BB BF) if present (common on Windows PowerShell 5.1)
        if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
          const cleanPath = path.join(
            os.tmpdir(),
            `ewd-clean-${Date.now()}-${Math.random().toString(16).slice(2)}.json`,
          );
          fs.writeFileSync(cleanPath, buf.subarray(3));
          tempFiles.push(cleanPath);
          forwardedArgs[i + 1] = cleanPath;
        }
      }
    }
  }

  const res = spawnSync(process.execPath, [enginePath, ...forwardedArgs], {
    stdio: 'inherit',
    windowsHide: true,
  });

  if (res.error) {
    console.error(`[east-west-divination] Failed to invoke engine: ${res.error.message}`);
    process.exit(1);
  }
  process.exit(res.status ?? 1);
} finally {
  for (const tmp of tempFiles) {
    try {
      fs.unlinkSync(tmp);
    } catch {
      // ignore temp cleanup errors
    }
  }
}
