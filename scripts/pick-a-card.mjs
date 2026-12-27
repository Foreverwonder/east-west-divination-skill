#!/usr/bin/env node
/**
 * 1909 Rider-Waite-Smith 4-Group Blind-Lock Pick-a-Card runner.
 * - `deal`: cryptographically shuffles 4 distinct indicator cards + 4 hidden spreads,
 *           locks them into session.json, renders pick tabletop JPG, prints BLIND-SAFE JSON only.
 * - `reveal`: unlocks ONLY the user-chosen group (1-4), invokes scripts/mingyu.mjs,
 *             renders reveal tabletop JPG (with 180deg reversed cards), prints reading context.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_DIR = path.dirname(__dirname);
const DECK_PATH = path.join(REPO_DIR, 'assets', 'rws-1909', 'deck.json');
const MINGYU_PATH = path.join(__dirname, 'mingyu.mjs');
const RENDER_PATH = path.join(__dirname, 'render-table.py');

const SPREAD_COUNTS = {
  single: 1, three: 3, mindBodySpirit: 3, holyTriangle: 3,
  love: 5, problemSolving: 5, fourElements: 5, wealth: 5, universal: 5,
  career: 6, decision: 6, relationship: 6,
  horseshoe: 7, hexagram: 7, chakra: 7,
  celtic: 10, year: 12, twelveHouses: 12,
};

const REV_RATES = { realistic: 0.30, balanced: 0.50, 'upright-only': 0.0 };

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        out[k] = next;
        i += 1;
      } else {
        out[k] = true;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

function shuffleIds(maxId = 78) {
  const arr = Array.from({ length: maxId }, (_, i) => i + 1);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function drawReversed(mode) {
  const rate = REV_RATES[mode] ?? 0.30;
  if (rate <= 0) return false;
  return crypto.randomInt(0, 10000) / 10000 < rate;
}

function loadDeckMap() {
  const list = JSON.parse(fs.readFileSync(DECK_PATH, 'utf8'));
  return new Map(list.map((c) => [c.id, c]));
}

function runRender(mode, payloadObj, outImage) {
  const tmpJson = path.join(os.tmpdir(), `rws-render-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.json`);
  fs.writeFileSync(tmpJson, JSON.stringify(payloadObj), 'utf8');
  try {
    const py = process.platform === 'win32' ? 'python' : 'python3';
    const res = spawnSync(py, [RENDER_PATH, '--mode', mode, '--data', tmpJson, '--out', outImage], {
      env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' },
      encoding: 'utf8',
      windowsHide: true,
    });
    if (res.status !== 0) {
      throw new Error(`render-table.py failed (${res.status}): ${res.stderr || res.stdout}`);
    }
  } finally {
    try { fs.unlinkSync(tmpJson); } catch { /* ignore */ }
  }
}

function extractPositions(promptText, count) {
  const lines = String(promptText || '').split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith('牌阵：'));
  const labels = [];
  if (start >= 0) {
    for (let i = start + 1; i < lines.length && labels.length < count; i += 1) {
      const ln = lines[i].trim();
      if (!ln || ln.startsWith('牌阵关联：') || ln.startsWith('【')) break;
      const m = ln.match(/^([^：:]+)[：:]/);
      if (m) labels.push(m[1].trim());
    }
  }
  while (labels.length < count) labels.push(`第 ${labels.length + 1} 张`);
  return labels;
}

function cmdDeal(args) {
  const question = String(args.question || '当下最值得我看清的能量与指引是什么？').trim();
  const spread = String(args.spread || 'problemSolving');
  const cardCount = SPREAD_COUNTS[spread];
  if (!cardCount) throw new Error(`Unsupported spread: ${spread}`);
  const reversalMode = String(args['reversal-mode'] || 'realistic');
  if (!(reversalMode in REV_RATES)) throw new Error(`Unsupported reversal mode: ${reversalMode}`);

  const baseDir = path.join(os.tmpdir(), `rws-session-${Date.now()}`);
  const sessionPath = path.resolve(String(args.session || path.join(baseDir, 'session.json')));
  const imagePath = path.resolve(String(args.image || path.join(path.dirname(sessionPath), 'pick.jpg')));
  fs.mkdirSync(path.dirname(sessionPath), { recursive: true });
  fs.mkdirSync(path.dirname(imagePath), { recursive: true });

  const deck = loadDeckMap();
  // 4 distinct indicator cards from full 78-card deck (authentic RWS visual variety)
  const indicators = shuffleIds(78).slice(0, 4);
  const groups = indicators.map((indicatorId, idx) => {
    const info = deck.get(indicatorId);
    const hiddenIds = shuffleIds(78).slice(0, cardCount);
    return {
      group: idx + 1,
      indicatorId,
      indicatorZh: info.zh,
      indicatorEn: info.en,
      cards: hiddenIds.map((id) => ({ id, reversed: drawReversed(reversalMode) })),
    };
  });

  const session = {
    version: 1,
    createdAt: new Date().toISOString(),
    question,
    spread,
    cardCount,
    reversalMode,
    revealedGroup: null,
    pickImagePath: imagePath,
    groups,
  };
  fs.writeFileSync(sessionPath, JSON.stringify(session, null, 2), 'utf8');

  runRender('pick', {
    title: args.title || '请静心想着你的问题 · 凭第一眼直觉四选一',
    subtitle: '1909 复古韦特塔罗盲选桌 · 四组暗牌已离线真随机锁定，选定后不换不重抽',
    cards: groups.map((g) => ({ group: g.group, id: g.indicatorId, zh: g.indicatorZh, en: g.indicatorEn })),
  }, imagePath);

  // BLIND-SAFE output only: never leak hidden cards!
  console.log(JSON.stringify({
    sessionPath,
    imagePath,
    spread,
    cardCount,
    reversalMode,
    groups: groups.map((g) => ({
      group: g.group,
      indicatorId: g.indicatorId,
      indicatorZh: g.indicatorZh,
      indicatorEn: g.indicatorEn,
    })),
  }, null, 2));
}

function cmdReveal(args) {
  if (!args.session) throw new Error('Missing --session <path>');
  const groupNum = Number(args.group);
  if (![1, 2, 3, 4].includes(groupNum)) throw new Error('Invalid --group (must be 1, 2, 3, or 4)');

  const sessionPath = path.resolve(String(args.session));
  const session = JSON.parse(fs.readFileSync(sessionPath, 'utf8'));
  if (session.revealedGroup !== null && session.revealedGroup !== groupNum) {
    throw new Error(`本次盲选已锁定第 ${session.revealedGroup} 组，按规则严禁换组重抽！`);
  }

  const chosen = session.groups.find((g) => g.group === groupNum);
  if (!chosen) throw new Error(`Group ${groupNum} not found in session`);

  const outResult = path.resolve(String(args.output || path.join(path.dirname(sessionPath), `result-group${groupNum}.json`)));
  const outImage = path.resolve(String(args.image || path.join(path.dirname(sessionPath), `reveal-group${groupNum}.jpg`)));
  const question = String(args.question || session.question).trim();

  const payload = {
    question,
    currentTime: new Date().toISOString(),
    tarot: { spread: session.spread, manualCards: chosen.cards, selectionMode: 'random' },
  };
  if (args['topic-id'] || args['subtopic-id']) {
    payload.prompt = {};
    if (args['topic-id']) payload.prompt.topicId = String(args['topic-id']);
    if (args['subtopic-id']) payload.prompt.subtopicId = String(args['subtopic-id']);
  }

  const tmpIn = path.join(os.tmpdir(), `rws-mingyu-${Date.now()}.json`);
  fs.writeFileSync(tmpIn, JSON.stringify(payload), 'utf8');
  let compactObj;
  try {
    const res = spawnSync(process.execPath, [MINGYU_PATH, 'calculate', 'tarot', '--input-file', tmpIn, '--output', outResult, '--compact'], {
      encoding: 'utf8',
      windowsHide: true,
    });
    if (res.status !== 0) throw new Error(`mingyu.mjs failed (${res.status}): ${res.stderr || res.stdout}`);
    compactObj = JSON.parse(res.stdout);
  } finally {
    try { fs.unlinkSync(tmpIn); } catch { /* ignore */ }
  }

  const deck = loadDeckMap();
  const promptText = compactObj?.prompt?.text || '';
  const positions = extractPositions(promptText, chosen.cards.length);
  const renderCards = chosen.cards.map((c, idx) => {
    const info = deck.get(c.id);
    return { id: c.id, zh: info.zh, en: info.en, reversed: c.reversed, position: positions[idx] };
  });

  runRender('reveal', {
    title: `第 ${String(groupNum).padStart(2, '0')} 组（${chosen.indicatorZh}）· 揭牌桌面`,
    subtitle: '1909 复古韦特塔罗 · 逆位牌已按真实牌面 180° 倒置呈现',
    cards: renderCards,
  }, outImage);

  session.revealedGroup = groupNum;
  session.resultPath = outResult;
  session.revealImagePath = outImage;
  session.revealedAt = new Date().toISOString();
  fs.writeFileSync(sessionPath, JSON.stringify(session, null, 2), 'utf8');

  console.log(JSON.stringify({
    group: groupNum,
    indicator: { id: chosen.indicatorId, zh: chosen.indicatorZh, en: chosen.indicatorEn },
    spread: session.spread,
    cards: renderCards,
    resultPath: outResult,
    revealImagePath: outImage,
    repromptToken: compactObj.repromptToken || null,
    promptText,
  }, null, 2));
}

try {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];
  if (cmd === 'deal') cmdDeal(args);
  else if (cmd === 'reveal') cmdReveal(args);
  else {
    console.log('Usage:\n  node scripts/pick-a-card.mjs deal --question "..." [--spread problemSolving] [--session s.json] [--image pick.jpg]\n  node scripts/pick-a-card.mjs reveal --session s.json --group <1-4> [--output res.json] [--image reveal.jpg]');
    process.exit(cmd ? 1 : 0);
  }
} catch (err) {
  console.error(`[pick-a-card] ERROR: ${err.message}`);
  process.exit(1);
}
