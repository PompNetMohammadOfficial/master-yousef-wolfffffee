#!/usr/bin/env node
'use strict';

// Static release gate only. It does not test live login, user creation,
// subscriptions, QR generation, traffic accounting, or client connectivity.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
const worker = read('panel-silence-worker.js');
const css = read('branding/wolf-ui.css');
const wrangler = read('wrangler.toml');

const checks = [
  ['Worker default export exists', worker.includes('export{sn as default}')],
  ['LiveCounter Durable Object class exists', worker.includes('export class LiveCounter')],
  ['HTML branding hook exists', worker.includes('function rewriteHtml(body)')],
  ['Login CSS injection hook exists', worker.includes('WOLF_LOGIN_CSS')],
  ['Core WOLF CSS injection hook exists', worker.includes('WOLF_CSS')],
  ['Official WOLF creator credit exists', worker.includes('Created by MASTER YOUSEF WOLF') && css.includes('ساخته و توسعه توسط MASTER YOUSEF WOLF')],
  ['No legacy POMP NET or Mohammad branding remains', !/pomp\s*net|mohammad/i.test(worker) && !/pomp\s*net|mohammad/i.test(css)],
  ['All ten official WOLF config names are present', [
    '𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 🐺 𝐖𝐎𝐋𝐅 𝐕𝐈𝐏',
    '🔥 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | ⚡',
    '🐺 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 👑',
    '💎 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 🚀',
    '🩸 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 🦅',
    '⚜️ 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 🔱',
    '🌌 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | ✨',
    '🖤 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 🐉',
    '⚡ 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 🔥',
    '🏆 𝐌𝐀𝐒𝐓𝐄𝐑 𝐘𝐎𝐔𝐒𝐄𝐅 | 👑'
  ].every(name => worker.includes(name))],
  ['Legacy Telegram channel redirects to official WOLF channel', worker.includes("body = body.split('https://t.me/SUKOT1344').join('https://t.me/vpnstan1');")],
  ['Official support link is injected separately', worker.includes('https://t.me/Kmnbvczx0090')],
  ['Official Telegram channel is configured', wrangler.includes('TELEGRAM_CHANNEL = \"https://t.me/vpnstan1\"')],
  ['Official support is configured separately', wrangler.includes('SUPPORT_URL = \"https://t.me/Kmnbvczx0090\"')],
  ['Mobile layout rules exist', css.includes('@media (max-width: 640px)')],
  ['Subscription page uses WOLF palette', css.includes('html.wolf-sub-page') && css.includes('--blue: #b52c38;') && css.includes('--cyan: #e7bd63;')],
  ['Reduced-motion accessibility exists', css.includes('prefers-reduced-motion: reduce')],
  ['Premium WOLF command visual layer exists', css.includes('WOLF / GENIX-INSPIRED COMMAND EXPERIENCE') && css.includes('--wolf-forge-light: #ffe6ad;')],
  ['WOLF forge pulse animation exists', css.includes('@keyframes wolfForgePulse')],
  ['Mobile command layout is present', css.includes('@media (max-width: 760px)')],
  ['Signature UI V2 dashboard theme exists', css.includes('MASTER YOUSEF WOLF — SIGNATURE UI V2') && css.includes('--wolf-v2-gold-bright: #ffebbd;')],
  ['Signature UI V2 subscription page theme exists', css.includes('html.wolf-sub-page :is(.card,.panel,.box,.sub-card,#subcard)')],
  ['Signature UI V2 mobile layout exists', css.includes('@media (max-width: 760px)') && css.includes('max-width: 100% !important;')],
  ['Subscription URLs normalize a full PUBLIC_URL without double https prefix', worker.includes("const publicHost = (env.PUBLIC_URL || new URL(req.url).host).toString().trim()") && worker.includes("const pubUrl = (env.PUBLIC_URL || url.host).toString().trim()")],
  ['Worker main points to the existing core', wrangler.includes('main = "panel-silence-worker.js"')],
  ['KV binding is configured', wrangler.includes('[[kv_namespaces]]') && wrangler.includes('binding = "KV"')],
  ['LiveCounter binding is configured', wrangler.includes('name = "LiveCounter"') && wrangler.includes('class_name = "LiveCounter"')]
];

let failed = false;
for (const [label, ok] of checks) {
  process.stdout.write((ok ? 'PASS  ' : 'FAIL  ') + label + '\n');
  if (!ok) failed = true;
}
if (failed) process.exit(1);
process.stdout.write('Static release checks passed. Live runtime tests are still required.\n');
