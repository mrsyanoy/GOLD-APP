// XAU Confluence Desk — 24/7 Background Signal Monitor (GitHub Actions Cron)
// Zero external dependencies (Node 20+ native fetch).

const USD_PER_PIP = Number(process.env.USD_PER_PIP || '0.10');
const ZONE_WIDTH_PIPS = Number(process.env.ZONE_WIDTH_PIPS || '30');
const THRESHOLD = Number(process.env.CONFLUENCE_THRESHOLD || '60');
const SL_PIPS = 60;
const TP1_PIPS = 30;
const TP2_PIPS = 60;
const TP3_PIPS = 100;
const FORCE_TEST = process.env.FORCE_TEST === 'true' || process.env.FORCE_TEST === '1';

import webpush from 'web-push';

const VAPID_PUBLIC_KEY = (process.env.VAPID_PUBLIC_KEY || '').trim();
const VAPID_PRIVATE_KEY = (process.env.VAPID_PRIVATE_KEY || '').trim();
const VAPID_SUBJECT = (process.env.VAPID_SUBJECT || 'mailto:alerts@xauconfluencedesk.local').trim();
const WEB_PUSH_SUBSCRIPTION = (process.env.WEB_PUSH_SUBSCRIPTION || '').trim();

const round2 = (n) => Math.round(n * 100) / 100;
const toPips = (usd) => Math.round((usd / USD_PER_PIP) * 10) / 10;

function formatMyt(ms) {
  const d = new Date(ms + 8 * 3600 * 1000);
  const pad = (v) => String(v).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} MYT`;
}

function getActiveKillzone(ms) {
  const h = new Date(ms + 8 * 3600 * 1000).getUTCHours();
  if (h >= 8 && h < 11) return 'Asia (08:00-11:00 MYT)';
  if (h >= 15 && h < 18) return 'London (15:00-18:00 MYT)';
  if (h >= 21 && h < 24) return 'New York (21:00-00:00 MYT)';
  return 'Outside Killzone';
}

function calcEMA(closes, period) {
  if (!closes.length) return [];
  const k = 2 / (period + 1);
  const out = [closes[0]];
  for (let i = 1; i < closes.length; i++) {
    out.push(closes[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

function computeTrend(candles) {
  const closes = candles.map((c) => c.close);
  const ema20 = calcEMA(closes, 20);
  const ema50 = calcEMA(closes, 50);
  const last = candles[candles.length - 1];
  const e20 = ema20[ema20.length - 1];
  const e50 = ema50[ema50.length - 1];
  const prevE50 = ema50[Math.max(0, ema50.length - 6)];
  let score = 0;
  if (last.close > e20 && e20 > e50) score += 2;
  else if (last.close < e20 && e20 < e50) score -= 2;
  if (e50 > prevE50) score += 1;
  else if (e50 < prevE50) score -= 1;
  return score >= 2 ? 'BULL' : score <= -2 ? 'BEAR' : 'RANGE';
}

function detectH1Zones(h1Candles, spot) {
  const half = (ZONE_WIDTH_PIPS * USD_PER_PIP) / 2;
  const raw = [];
  for (let i = 3; i < h1Candles.length - 3; i++) {
    const c = h1Candles[i];
    const isSwingHigh =
      c.high >= h1Candles[i - 1].high &&
      c.high >= h1Candles[i - 2].high &&
      c.high >= h1Candles[i + 1].high &&
      c.high >= h1Candles[i + 2].high;
    const isSwingLow =
      c.low <= h1Candles[i - 1].low &&
      c.low <= h1Candles[i - 2].low &&
      c.low <= h1Candles[i + 1].low &&
      c.low <= h1Candles[i + 2].low;
    if (isSwingHigh) {
      const mid = round2(c.high - half * 0.45);
      raw.push({
        side: spot < mid ? 'SELL' : 'BUY',
        type: spot < mid ? 'SnR Resistance' : 'RBS',
        priceLow: round2(mid - half),
        priceHigh: round2(mid + half),
        midpoint: mid,
      });
    }
    if (isSwingLow) {
      const mid = round2(c.low + half * 0.45);
      raw.push({
        side: spot > mid ? 'BUY' : 'SELL',
        type: spot > mid ? 'SnR Support' : 'SBR',
        priceLow: round2(mid - half),
        priceHigh: round2(mid + half),
        midpoint: mid,
      });
    }
  }
  // Deduplicate close zones
  const merged = [];
  for (const z of raw) {
    if (!merged.some((m) => Math.abs(m.midpoint - z.midpoint) < ZONE_WIDTH_PIPS * USD_PER_PIP * 0.9)) {
      merged.push(z);
    }
  }
  return merged.slice(-8);
}

async function fetchKlines(interval, limit) {
  const url = `https://data-api.binance.vision/api/v3/klines?symbol=PAXGUSDT&interval=${interval}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Binance ${interval} HTTP ${res.status}`);
  const rows = await res.json();
  return rows.map((r) => ({
    time: Number(r[0]),
    open: Number(r[1]),
    high: Number(r[2]),
    low: Number(r[3]),
    close: Number(r[4]),
  }));
}

async function fetchSpotXau() {
  try {
    const res = await fetch('https://api.gold-api.com/price/XAU');
    if (res.ok) {
      const json = await res.json();
      if (Number.isFinite(json.price)) return Number(json.price);
    }
  } catch {
    // Fallback to PAXG ticker
  }
  const res = await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbol=PAXGUSDT');
  const json = await res.json();
  return Number(json.price);
}

async function sendNotifications(title, body) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !WEB_PUSH_SUBSCRIPTION) {
    console.log('Web Push secrets not configured yet. Set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, WEB_PUSH_SUBSCRIPTION.');
    return;
  }
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  let subs = [];
  try {
    const parsed = JSON.parse(WEB_PUSH_SUBSCRIPTION);
    subs = Array.isArray(parsed) ? parsed : [parsed];
  } catch (err) {
    console.error('Invalid WEB_PUSH_SUBSCRIPTION JSON:', err.message);
    return;
  }
  const payload = JSON.stringify({
    title,
    body,
    url: './',
    tag: 'xau-m15-signal',
  });
  for (const sub of subs) {
    try {
      await webpush.sendNotification(sub, payload);
      console.log('Native Web Push sent successfully to device endpoint.');
    } catch (err) {
      console.error('Web Push delivery error:', err.statusCode || '', err.message);
    }
  }
}

async function main() {
  const [spot, m5, m15, m30, h1, h4] = await Promise.all([
    fetchSpotXau(),
    fetchKlines('5m', 80),
    fetchKlines('15m', 120),
    fetchKlines('30m', 80),
    fetchKlines('1h', 120),
    fetchKlines('4h', 80),
  ]);

  const paxgLast = m15[m15.length - 1].close;
  const offset = round2(spot - paxgLast);
  const shift = (arr) =>
    arr.map((c) => ({
      ...c,
      open: round2(c.open + offset),
      high: round2(c.high + offset),
      low: round2(c.low + offset),
      close: round2(c.close + offset),
    }));

  const m5s = shift(m5);
  const m15s = shift(m15);
  const m30s = shift(m30);
  const h1s = shift(h1);
  const h4s = shift(h4);

  const trends = {
    M5: computeTrend(m5s),
    M15: computeTrend(m15s),
    M30: computeTrend(m30s),
    H1: computeTrend(h1s),
    H4: computeTrend(h4s),
  };
  const bullCount = Object.values(trends).filter((v) => v === 'BULL').length;
  const bearCount = Object.values(trends).filter((v) => v === 'BEAR').length;

  const zones = detectH1Zones(h1s, spot);
  let nearestZone = null;
  let minDistUsd = Infinity;
  for (const z of zones) {
    const d = spot < z.priceLow ? z.priceLow - spot : spot > z.priceHigh ? spot - z.priceHigh : 0;
    if (d < minDistUsd) {
      minDistUsd = d;
      nearestZone = z;
    }
  }
  const distPips = Number.isFinite(minDistUsd) ? toPips(minDistUsd) : 999;

  // Use last closed M15 candle (index -2)
  const closedM15 = m15s[m15s.length - 2];
  const prev3M15 = m15s.slice(-6, -2);
  const prevHigh = Math.max(...prev3M15.map((c) => c.high));
  const prevLow = Math.min(...prev3M15.map((c) => c.low));

  const dir = nearestZone ? nearestZone.side : bullCount >= bearCount ? 'BUY' : 'SELL';
  const retestBuffer = USD_PER_PIP * 8;
  const zoneRetest = Boolean(
    nearestZone &&
      closedM15.low <= nearestZone.priceHigh + retestBuffer &&
      closedM15.high >= nearestZone.priceLow - retestBuffer
  );
  const structureBreak =
    dir === 'BUY' ? closedM15.close > prevHigh : closedM15.close < prevLow;
  const alignedCount = dir === 'BUY' ? bullCount : bearCount;

  const zonePts = zoneRetest ? 30 : Math.max(0, Math.round(18 - distPips * 0.25));
  const structPts = structureBreak ? 28 : 8;
  const mtfPts = Math.round((alignedCount / 5) * 32);
  const kz = getActiveKillzone(Date.now());
  const kzPts = kz !== 'Outside Killzone' ? 10 : 4;
  const score = Math.min(100, zonePts + structPts + mtfPts + kzPts);

  const triggered = zoneRetest && structureBreak && alignedCount >= 3 && score >= THRESHOLD;
  const status = triggered ? dir : 'WAIT';

  const sl = dir === 'BUY' ? round2(spot - SL_PIPS * USD_PER_PIP) : round2(spot + SL_PIPS * USD_PER_PIP);
  const tp1 = dir === 'BUY' ? round2(spot + TP1_PIPS * USD_PER_PIP) : round2(spot - TP1_PIPS * USD_PER_PIP);
  const tp2 = dir === 'BUY' ? round2(spot + TP2_PIPS * USD_PER_PIP) : round2(spot - TP2_PIPS * USD_PER_PIP);
  const tp3 = dir === 'BUY' ? round2(spot + TP3_PIPS * USD_PER_PIP) : round2(spot - TP3_PIPS * USD_PER_PIP);

  console.log({
    time: formatMyt(Date.now()),
    spot,
    status,
    score,
    threshold: THRESHOLD,
    trends,
    nearestZone: nearestZone ? `${nearestZone.type} ${nearestZone.priceLow}-${nearestZone.priceHigh}` : null,
    distPips,
    kz,
  });

  if (triggered || FORCE_TEST) {
    const grade = score >= 80 ? 'A+' : score >= 68 ? 'A' : 'B+';
    const dirLabel = status === 'WAIT' ? 'TEST SELL' : status;
    const isBuyDir = dirLabel === 'BUY';
    const findNearestBySide = (targetSide) => {
      let best = null;
      let bestDist = Infinity;
      for (const z of zones) {
        if (z.side !== targetSide) continue;
        const d = spot < z.priceLow ? z.priceLow - spot : spot > z.priceHigh ? spot - z.priceHigh : 0;
        if (d < bestDist) {
          bestDist = d;
          best = z;
        }
      }
      return best;
    };
    const nearestBuy = findNearestBySide('BUY');
    const nearestSell = findNearestBySide('SELL');
    const refZone = (isBuyDir ? nearestBuy : nearestSell) || nearestZone;
    const zRange = refZone ? `${refZone.priceLow.toFixed(2)}-${refZone.priceHigh.toFixed(2)}` : `${spot.toFixed(2)}`;
    const zKind = refZone ? refZone.type : (isBuyDir ? 'SnR Support' : 'SBR S->R');
    const entry = refZone ? (isBuyDir ? refZone.priceHigh : refZone.priceLow) : spot;
    const notifSl = isBuyDir ? entry - SL_PIPS * USD_PER_PIP : entry + SL_PIPS * USD_PER_PIP;
    const notifTp2 = isBuyDir ? entry + TP2_PIPS * USD_PER_PIP : entry - TP2_PIPS * USD_PER_PIP;

    const cleanDir = dirLabel.replace('TEST ', '');
    const title = `GOLD ${cleanDir} NOW [${grade}]`;
    const body = `ZONE: ${zRange.replace('-', ' - ')}\nSL: ${notifSl.toFixed(2)}\nTP: ${notifTp2.toFixed(2)}\n${zKind} (M15 Reject)`;
    await sendNotifications(title, body);
  }
}

main().catch((err) => {
  console.error('Monitor error:', err);
  process.exit(1);
});
