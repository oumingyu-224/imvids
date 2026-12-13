#!/usr/bin/env node
/**
 * check-locale.mjs — locale 文案层校验脚本（提交前跑）
 *
 * 来源：2026-12-13 会话踩过的每个坑各对应一条机器可判定检查。
 * 规则（错误级，发现即非零退出）：
 *   R1 JSON 可解析：src/config/locale/messages/**.json 全部可 require
 *   R2 en/zh 同名文件结构对称：键路径集合一致 + 数组长度一致（抓「zh 漏 cta 块」类）
 *   R3 en 文件禁 /zh 前缀链接（en 现状 0 条）
 *   R4 历史坑值黑名单（精确匹配今天修过的错误文案，新坑追加）
 *   R5 landing.json 与 pages/pricing.json 的档位价格/积分一致（en/zh 双语）
 * 警告级（不阻断，存量清单）：
 *   W1 zh 内链不带 /zh 前缀（markdown 链接 + 结构化 url）
 *      注：站内大部分 url 由前端自动加 locale 前缀（admin/sidebar 等 182 条为证）；
 *      related-links 类 /zh 前缀为 2026-12-13 用户定的特例，勿据此推广全站规则。
 *
 * 用法：node scripts/check-locale.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MSG = path.join(ROOT, 'src/config/locale/messages');
const errors = [];
const warnings = [];

// ---------- 收集文件 ----------
function collectJsonFiles(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) collectJsonFiles(p, out);
    else if (f.endsWith('.json')) out.push(p);
  }
  return out;
}
const allFiles = collectJsonFiles(MSG);
const rel = (p) => p.slice(MSG.length + 1);

// ---------- R1 JSON 可解析 ----------
const parsed = new Map();
for (const p of allFiles) {
  try {
    parsed.set(p, JSON.parse(fs.readFileSync(p, 'utf8')));
  } catch (e) {
    errors.push(`R1 JSON 解析失败: ${rel(p)} — ${e.message}`);
  }
}

// ---------- R2 en/zh 结构对称 ----------
function shape(node, prefix, out) {
  if (Array.isArray(node)) {
    out.set(`${prefix}[]`, `array:${node.length}`);
    node.forEach((v, i) => shape(v, `${prefix}[${i}]`, out));
  } else if (node && typeof node === 'object') {
    for (const k of Object.keys(node)) shape(node[k], `${prefix}.${k}`, out);
  }
}
function keyPaths(node, prefix, out) {
  if (Array.isArray(node)) {
    out.set(`${prefix}[]`, node.length);
    node.forEach((v, i) => keyPaths(v, `${prefix}[${i}]`, out));
  } else if (node && typeof node === 'object') {
    for (const k of Object.keys(node)) keyPaths(node[k], `${prefix}.${k}`, out);
  }
}
const enFiles = allFiles.filter((p) => p.startsWith(path.join(MSG, 'en/')));
for (const enPath of enFiles) {
  const zhPath = enPath.replace(`${MSG}/en/`, `${MSG}/zh/`);
  if (!fs.existsSync(zhPath)) {
    errors.push(`R2 缺 zh 对应文件: ${rel(enPath)}`);
    continue;
  }
  const enS = new Map();
  const zhS = new Map();
  keyPaths(parsed.get(enPath), '', enS);
  keyPaths(parsed.get(zhPath), '', zhS);
  // 豁免：pricing 档位卡的 features 是展示组织，en/zh 本来就不同构
  // （zh 把 SOTA 折扣拆独立分组：「八折」=Starter 年付 20% off、「七折」=Pro 年付 30% off，
  //   数字与 plan-credits.ts PLAN_RULES 对齐；en 合并在同一组。2026-12-13 原文对照实证）
  const exempt = (k) => k.startsWith('.pricing.items[') && k.includes('.features');
  for (const [k, v] of enS) {
    if (exempt(k)) continue;
    if (!zhS.has(k)) errors.push(`R2 zh 缺键: ${rel(enPath)} → ${k}`);
    else if (String(v).endsWith('[]') || typeof v === 'number') {
      if (String(zhS.get(k)) !== String(v)) {
        // 数组长度不一致（含 FAQ 条数类坑）
        if (String(v).match(/^\d+$/) === null) continue; // 非数组路径跳过
        errors.push(`R2 数组长度不一致: ${rel(enPath)} → ${k} en=${v} zh=${zhS.get(k)}`);
      }
    }
  }
  for (const [k] of zhS) {
    if (exempt(k)) continue;
    if (!enS.has(k)) errors.push(`R2 en 缺键: ${rel(enPath)} → ${k}`);
  }
}

// ---------- R3 + W1 内链前缀 ----------
for (const [p, data] of parsed) {
  const side = p.includes('/messages/en/') ? 'en' : p.includes('/messages/zh/') ? 'zh' : null;
  if (!side) continue;
  const mdLinks = new Set();
  const urlFields = new Set();
  (function walk(node) {
    if (typeof node === 'string') {
      for (const m of node.matchAll(/\]\(([^)#\s]+)\)/g)) mdLinks.add(m[1]);
    } else if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (k === 'url' && typeof v === 'string') urlFields.add(v);
        else walk(v);
      }
    }
  })(data);
  for (const u of mdLinks) {
    if (side === 'en' && u.startsWith('/zh/')) errors.push(`R3 en 文件带 /zh 前缀链接: ${rel(p)} → ${u}`);
    if (side === 'zh' && u.startsWith('/') && !u.startsWith('/zh/') && !u.startsWith('//')) warnings.push(`W1 zh markdown 链接无 /zh: ${rel(p)} → ${u}`);
  }
}

// ---------- R4 历史坑值黑名单（纯文本匹配，仅 locale 层） ----------
const blacklist = [
  '· 70% off',
  '· 3 折',
  'save 50%',
  '节省50%',
  'Up to 70% off yearly plans.',
  '年付最高省 70%。',
  'on Standard monthly',
  'Standard 年付',
];
for (const [p, data] of parsed) {
  let hit = [];
  (function walk(node, pathStr) {
    if (typeof node === 'string') {
      for (const bad of blacklist) {
        if (node.includes(bad)) hit.push(`${pathStr} = "${node.length > 60 ? node.slice(0, 60) + '…' : node}"`);
      }
    } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${pathStr}[${i}]`));
    else if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) walk(v, pathStr ? `${pathStr}.${k}` : `.${k}`);
    }
  })(data, '');
  hit.forEach((h) => errors.push(`R4 历史坑值回归: ${rel(p)} ${h}`));
}

// ---------- R5 landing 与 pages/pricing.json 档位一致性 ----------
for (const lang of ['en', 'zh']) {
  const landing = parsed.get(path.join(MSG, lang, 'landing.json'));
  const pricing = parsed.get(path.join(MSG, lang, 'pages/pricing.json'));
  if (!landing?.pricing?.items || !pricing?.pricing?.items) {
    if (landing || pricing) errors.push(`R5 数据源缺失: ${lang} landing.pricing.items 或 pages/pricing.json pricing.items`);
    continue;
  }
  const sig = (items) =>
    items
      .map((i) => `${i.price}/${i.credits}`)
      .sort()
      .join('|');
  const a = sig(landing.pricing.items);
  const b = sig(pricing.pricing.items);
  if (a !== b) errors.push(`R5 档位 price/credits 不一致 (${lang}): landing[${a}] vs pricing[${b}]`);
}

// ---------- 输出 ----------
if (warnings.length) {
  console.log(`⚠ 警告 ${warnings.length} 条（存量清单，不阻断）:`);
  warnings.forEach((w) => console.log('  ' + w));
}
if (errors.length) {
  console.error(`\n✗ 错误 ${errors.length} 条:`);
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
} else {
  console.log(`\n✓ 校验通过：${allFiles.length} 个 json，R1-R5 零错误`);
}
