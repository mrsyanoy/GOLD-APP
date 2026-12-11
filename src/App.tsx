import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Activity,
  Award,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  Bell,
  BellRing,
  Calendar,
  CheckCircle2,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  History,
  Menu,
  Newspaper,
  Sparkles,
  Trophy,
  ChevronUp,
  Clock,
  Cpu,
  Crosshair,
  Database,
  DollarSign,
  Download,
  Smartphone,
  Filter,
  Layers,
  Lock,
  Minus,
  Pause,
  Play,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingDown,
  Trash2,
  TrendingUp,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';

// ============================================================================
// MODULE 1: TYPES & CONFIGURATION (src/types/trading.ts)
// ============================================================================

export type ChartTimeframe = 'M5' | 'M15' | 'M30' | 'H1';
export type TrendTimeframe = 'M5' | 'M15' | 'M30' | 'H1' | 'H4';
export type TrendStatus = 'BULL' | 'BEAR' | 'RANGE';
export type SignalStatus = 'WAIT' | 'BUY' | 'SELL';
export type SignalDirection = 'BUY' | 'SELL';
export type ZoneType = 'SnR Support' | 'SnR Resistance' | 'RBS' | 'SBR';
export type StructureType = 'BOS' | 'CHoCH';
export type BreakoutType = 'SBO' | 'RBO';
export type SignalOutcome = 'TP1 Hit' | 'TP2 Hit' | 'TP3 Hit' | 'Breakeven' | 'Stop Loss';
export type HistoryPeriodFilter = 'Hari' | 'Minggu' | 'Bulan' | 'Semua';
export type UiLang = 'bm' | 'en';
export type TopTabId = 'dashboard' | 'rekod';
export type MainTab =
  | 'live'
  | 'performance'
  | 'history'
  | 'news'
  | 'news-ai'
  | 'lot'
  | 'pnl'
  | 'install'
  | 'leaderboard';

const SIDEBAR_NAV_ITEMS: Array<{
  id: MainTab;
  labelBm: string;
  labelEn: string;
  topGroup: TopTabId;
}> = [
  { id: 'live', labelBm: 'Live Signal', labelEn: 'Live Signal', topGroup: 'dashboard' },
  { id: 'performance', labelBm: 'Performance', labelEn: 'Performance', topGroup: 'dashboard' },
  { id: 'history', labelBm: 'Signal History', labelEn: 'Signal History', topGroup: 'rekod' },
  { id: 'news', labelBm: 'News', labelEn: 'News', topGroup: 'dashboard' },
  { id: 'news-ai', labelBm: 'News AI', labelEn: 'News AI', topGroup: 'dashboard' },
  { id: 'lot', labelBm: 'Smart Lot', labelEn: 'Smart Lot', topGroup: 'dashboard' },
  { id: 'pnl', labelBm: 'P&L Calendar', labelEn: 'P&L Calendar', topGroup: 'rekod' },
  { id: 'install', labelBm: 'Install App', labelEn: 'Install App', topGroup: 'dashboard' },
  { id: 'leaderboard', labelBm: 'Leaderboard', labelEn: 'Leaderboard', topGroup: 'rekod' },
];

export interface PersonalPnlEntry {
  dateKey: string; // YYYY-MM-DD (MYT)
  pnlUsd: number;
  pips: number;
  trades: number;
  note: string;
}
export type RiskTierId = 'low' | 'medium' | 'high';

const RISK_TIERS: Array<{
  id: RiskTierId;
  pct: number;
  labelBm: string;
  labelEn: string;
  shortBm: string;
  shortEn: string;
}> = [
  {
    id: 'low',
    pct: 2,
    labelBm: 'Low Risk (2% - Konservatif)',
    labelEn: 'Low Risk (2% - Conservative)',
    shortBm: 'Low Risk · 2%',
    shortEn: 'Low Risk · 2%',
  },
  {
    id: 'medium',
    pct: 5,
    labelBm: 'Medium Risk (5% - Standard)',
    labelEn: 'Medium Risk (5% - Standard)',
    shortBm: 'Medium · 5% Standard',
    shortEn: 'Medium · 5% Standard',
  },
  {
    id: 'high',
    pct: 10,
    labelBm: 'High Risk (10% - Agresif)',
    labelEn: 'High Risk (10% - Aggressive)',
    shortBm: 'High Risk · 10% Agresif',
    shortEn: 'High Risk · 10% Aggressive',
  },
];

export interface PriceAlertRule {
  id: string;
  targetPrice: number;
  condition: 'above' | 'below';
  note: string;
  triggered: boolean;
  createdAtMs: number;
}

export interface AlertLogItem {
  id: string;
  kind: 'BUY' | 'SELL' | 'PRICE' | 'TEST';
  title: string;
  body: string;
  timestampMs: number;
}

function playAlertChime(kind: 'BUY' | 'SELL' | 'PRICE' | 'TEST'): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const freqs =
      kind === 'BUY'
        ? [587.33, 880]
        : kind === 'SELL'
          ? [783.99, 523.25]
          : kind === 'PRICE'
            ? [659.25, 987.77]
            : [660, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.13);
      gain.gain.setValueAtTime(0.001, now + idx * 0.13);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.13 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.13 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.13);
      osc.stop(now + idx * 0.13 + 0.24);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}

const UI_COPY: Record<
  UiLang,
  {
    tabLive: string;
    tabHistory: string;
    tabLot: string;
    tabOverall: string;
    tabPnl: string;
    activeBadge: string;
    connecting: string;
    autoLabel: string;
    pausedLabel: string;
    refreshLive: string;
    closeM15: string;
    settings: string;
    reconnect: string;
    liveSignalTitle: string;
    scalpingBadge: string;
    monitoringActive: string;
    monitoringPaused: string;
    waitingSetup: string;
    waitingSub: string;
    activeSetupDetected: string;
    scoreLabel: string;
    thresholdLabel: string;
    nearestZoneLabel: string;
    winRateSub: string;
    totalSignalsSub: string;
    netPipsSub: string;
    riskTargetTitle: string;
    riskTargetSub: string;
    mtfBarTitle: string;
    mtfBarHint: string;
    closeDetail: string;
    showDetail: string;
    scoreWord: string;
    activeZonesTitle: string;
    widthLabel: string;
    touchesWord: string;
    inZone: string;
    pipsAway: string;
    aiEngineTitle: string;
    confluenceScore: string;
    thresholdWord: string;
    nearestActiveZone: string;
    tradeLevelsTitle: string;
    previewWord: string;
    activeWord: string;
    entryRef: string;
    riskTargetFooter: string;
    killzoneTitle: string;
    activeSuffix: string;
    perfHistoryTitle: string;
    perfHistorySub: string;
    noSignalsFound: string;
    priceSource: string;
    calibration: string;
    footerTimeNote: string;
    settingsModalTitle: string;
    periodLabels: Record<HistoryPeriodFilter, string>;
    dirAllLabel: string;
    viewHistoryCta: string;
  }
> = {
  bm: {
    tabLive: 'Live Signal',
    tabHistory: 'Sejarah Isyarat',
    tabLot: 'Smart Lot Manager',
    tabOverall: 'Overall',
    tabPnl: 'Kalendar P&L',
    activeBadge: 'AKTIF',
    connecting: 'Menyambung...',
    autoLabel: 'Auto',
    pausedLabel: 'Jeda',
    refreshLive: 'Kemas Kini',
    closeM15: 'Tutup M15',
    settings: 'Tetapan',
    reconnect: 'Cuba Sambung Semula',
    liveSignalTitle: 'LIVE SIGNAL',
    scalpingBadge: 'SCALPING',
    monitoringActive: 'Pemantauan Langsung Aktif',
    monitoringPaused: 'Pemantauan Dijeda',
    waitingSetup: 'Menunggu isyarat seterusnya pada penutupan lilin M15...',
    waitingSub: 'Enjin sedang memantau retest zon H1, pecahan struktur searah dan bias MTF.',
    activeSetupDetected: 'Isyarat aktif dikesan berdasarkan pengesahan M15',
    scoreLabel: 'Skor Konfluens',
    thresholdLabel: 'Ambang',
    nearestZoneLabel: 'Zon Terdekat',
    winRateSub: 'Berdasarkan rekod aktif',
    totalSignalsSub: 'Jumlah isyarat direkod',
    netPipsSub: 'Terkumpul keseluruhan',
    riskTargetTitle: 'RISK / TARGET',
    riskTargetSub: 'SL / TP3 dalam pip',
    mtfBarTitle: 'Bar Trend MTF',
    mtfBarHint: '(Klik timeframe untuk sebab teknikal & skor)',
    closeDetail: 'Tutup',
    showDetail: 'Butiran',
    scoreWord: 'skor',
    activeZonesTitle: 'Zon Aktif H1 (Swing & Base Supply/Demand)',
    widthLabel: 'Lebar',
    touchesWord: 'sentuhan',
    inZone: 'Dalam zon',
    pipsAway: 'pips away',
    aiEngineTitle: 'AI Engine',
    confluenceScore: 'Skor Konfluens',
    thresholdWord: 'Ambang',
    nearestActiveZone: 'Jarak ke Zon Aktif Terdekat',
    tradeLevelsTitle: 'Tahap Dagangan (SL / TP)',
    previewWord: 'Pratonton',
    activeWord: 'Aktif',
    entryRef: 'Rujukan Entry',
    riskTargetFooter: 'Risiko/Sasaran: 60 / 100 pip',
    killzoneTitle: 'Killzone MYT',
    activeSuffix: 'Aktif',
    perfHistoryTitle: 'Prestasi & Sejarah Isyarat',
    perfHistorySub: '(Dikira terus daripada rekod isyarat aplikasi)',
    noSignalsFound: 'Tiada rekod isyarat ditemui untuk penapis yang dipilih.',
    priceSource: 'Sumber Harga',
    calibration: 'Kalibrasi',
    footerTimeNote: 'XAU Confluence Desk · Semua masa dalam MYT (UTC+8)',
    settingsModalTitle: 'Tetapan Enjin, Feed & Kunci Akses',
    periodLabels: {
      Hari: 'Hari',
      Minggu: 'Minggu',
      Bulan: 'Bulan',
      Semua: 'Semua',
    },
    dirAllLabel: 'Semua',
    viewHistoryCta: 'Lihat Sejarah Isyarat',
  },
  en: {
    tabLive: 'Live Signal',
    tabHistory: 'Signal History',
    tabLot: 'Smart Lot Manager',
    tabOverall: 'Overall',
    tabPnl: 'P&L Calendar',
    activeBadge: 'ACTIVE',
    connecting: 'Connecting...',
    autoLabel: 'Auto',
    pausedLabel: 'Paused',
    refreshLive: 'Refresh',
    closeM15: 'Close M15',
    settings: 'Settings',
    reconnect: 'Reconnect Now',
    liveSignalTitle: 'LIVE SIGNAL',
    scalpingBadge: 'SCALPING',
    monitoringActive: 'Live Monitoring Active',
    monitoringPaused: 'Monitoring Paused',
    waitingSetup: 'Waiting for next confirmed M15 candle-close setup...',
    waitingSub: 'Engine is scanning H1 zone retests, directional structure breaks, and MTF alignment.',
    activeSetupDetected: 'Active setup triggered on M15 confirmation',
    scoreLabel: 'Confluence Score',
    thresholdLabel: 'Threshold',
    nearestZoneLabel: 'Nearest Zone',
    winRateSub: 'Computed from app records',
    totalSignalsSub: 'Total recorded signals',
    netPipsSub: 'Accumulated total',
    riskTargetTitle: 'RISK / TARGET',
    riskTargetSub: 'SL / TP3 in pips',
    mtfBarTitle: 'MTF Trend Bar',
    mtfBarHint: '(Click any timeframe for technical reasons & score)',
    closeDetail: 'Hide',
    showDetail: 'Details',
    scoreWord: 'score',
    activeZonesTitle: 'Active H1 Zones (Swing & Supply/Demand Base)',
    widthLabel: 'Width',
    touchesWord: 'touches',
    inZone: 'Inside zone',
    pipsAway: 'pips away',
    aiEngineTitle: 'AI Engine',
    confluenceScore: 'Confluence Score',
    thresholdWord: 'Threshold',
    nearestActiveZone: 'Distance to Nearest Active Zone',
    tradeLevelsTitle: 'Trade Levels (SL / TP)',
    previewWord: 'Preview',
    activeWord: 'Active',
    entryRef: 'Reference Entry',
    riskTargetFooter: 'Risk/Target: 60 / 100 pips',
    killzoneTitle: 'MYT Killzones',
    activeSuffix: 'Active',
    perfHistoryTitle: 'Performance & Signal History',
    perfHistorySub: '(Computed directly from application signal records)',
    noSignalsFound: 'No signal records found for the selected filters.',
    priceSource: 'Price Feed',
    calibration: 'Calibration',
    footerTimeNote: 'XAU Confluence Desk · All times in MYT (UTC+8)',
    settingsModalTitle: 'Engine, Feed & Access Lock Settings',
    periodLabels: {
      Hari: 'Today',
      Minggu: 'Week',
      Bulan: 'Month',
      Semua: 'All',
    },
    dirAllLabel: 'All',
    viewHistoryCta: 'View Signal History',
  },
};
export type FeedMode = 'live_binance' | 'demo';
export type ChartViewMode = 'confluence' | 'tradingview';

export interface Candle {
  time: number; // Unix timestamp in ms
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface PriceZone {
  id: string;
  type: ZoneType;
  side: SignalDirection; // BUY = Blue, SELL = Red
  priceLow: number;
  priceHigh: number;
  midpoint: number;
  touches: number;
  originTime: number;
  source: 'H1 Swing' | 'H1 Base S/D';
  active: boolean;
}

export interface StructureEvent {
  id: string;
  type: StructureType;
  direction: SignalDirection;
  price: number;
  breakTime: number;
  originTime: number;
  candleIndex: number;
}

export interface BreakoutMarker {
  id: string;
  type: BreakoutType; // SBO = Support Breakout (orange down), RBO = Resistance Breakout (green up)
  time: number;
  price: number;
  candleIndex: number;
}

export interface ChartEntryMarker {
  id: string;
  time: number;
  price: number;
  direction: SignalDirection;
  label: string;
  score: number;
}

export interface MTFStatus {
  timeframe: TrendTimeframe;
  status: TrendStatus;
  tfScore: number; // Signed score (-10 to +10)
  structureLabel: 'HH/HL' | 'LH/LL' | 'RANGE';
  ema20: number;
  ema50: number;
  atr14: number;
  rsi14: number;
  adx14: number;
  nearestS: number;
  nearestR: number;
  slope: number;
  reasons: string[];
}

export interface ConfluenceFactor {
  label: string;
  passed: boolean;
  points: number;
  maxPoints: number;
  detail: string;
}

export interface AIEngineResult {
  status: SignalStatus;
  candidateDirection: SignalDirection | null;
  confluenceScore: number; // 0 - 100
  threshold: number;
  biasSummary: string;
  alignmentBadge: 'SELARI' | 'CAMPURAN';
  alignmentHeadline: string;
  nearestZone: PriceZone | null;
  nearestBuyZone: PriceZone | null;
  nearestSellZone: PriceZone | null;
  distanceToNearestZonePips: number;
  distanceToBuyZonePips: number;
  distanceToSellZonePips: number;
  checks: {
    zoneRetest: boolean;
    directionalStructureBreak: boolean;
    mtfBiasAligned: boolean;
  };
  factors: ConfluenceFactor[];
  m15CloseTime: number;
  m15ClosePrice: number;
}

export interface TradeLevels {
  direction: SignalDirection;
  isPreview: boolean;
  entryPrice: number;
  slPrice: number;
  slPips: number;
  tp1Price: number;
  tp1Pips: number;
  tp2Price: number;
  tp2Pips: number;
  tp3Price: number;
  tp3Pips: number;
  usdPerPip: number;
}

export interface KillzoneWindow {
  id: 'asia' | 'london' | 'newyork';
  shortTag: 'ASIA' | 'LDN' | 'US';
  name: string;
  startHour: number; // MYT 24h
  endHour: number; // MYT 24h (24 = 00:00)
  label: string;
  isActive: boolean;
}

export interface SignalRecord {
  id: string;
  direction: SignalDirection;
  timestampMs: number;
  entryPrice: number;
  zoneLabel: ZoneType;
  structureLabel: StructureType;
  confluenceScore: number;
  outcome: SignalOutcome;
  pips: number;
  session: 'Asia' | 'London' | 'New York' | 'Off-Session';
}

export interface PerformanceMetrics {
  winRate: number;
  totalSignals: number;
  netPips: number;
  tpHitCount: number;
  breakevenCount: number;
  stopLossCount: number;
  tpHitPct: number;
  breakevenPct: number;
  stopLossPct: number;
}

export interface EngineConfig {
  zoneWidthPips: number; // Default 30
  usdPerPip: number; // Default 0.10
  confluenceThreshold: number; // Default 60
  brokerOffsetUsd: number;
  slPips: number; // Fixed 60
  tp1Pips: number; // Fixed 30
  tp2Pips: number; // Fixed 60
  tp3Pips: number; // Fixed 100
}

export interface FeedSnapshot {
  symbol: string;
  isDemo: boolean;
  providerName: string;
  lastPrice: number;
  bid: number;
  ask: number;
  dailyOpen: number;
  updatedAtMs: number;
  basisOffsetUsd: number;
  candlesByTf: Record<TrendTimeframe, Candle[]>;
}

export interface IPriceFeedProvider {
  readonly id: string;
  readonly name: string;
  readonly isDemo: boolean;
  getSnapshot(): FeedSnapshot;
  stepTick(): FeedSnapshot;
  stepM15CandleClose(): FeedSnapshot;
  reset(): FeedSnapshot;
}

const DEFAULT_CONFIG: EngineConfig = {
  zoneWidthPips: 30,
  usdPerPip: 0.1,
  confluenceThreshold: 60,
  brokerOffsetUsd: 0,
  slPips: 60,
  tp1Pips: 30,
  tp2Pips: 60,
  tp3Pips: 100,
};

const KILLZONE_DEFINITIONS = [
  { id: 'asia' as const, shortTag: 'ASIA' as const, name: 'Asia', startHour: 8, endHour: 11, label: '08:00–11:00 MYT' },
  { id: 'london' as const, shortTag: 'LDN' as const, name: 'London', startHour: 15, endHour: 18, label: '15:00–18:00 MYT' },
  { id: 'newyork' as const, shortTag: 'US' as const, name: 'New York', startHour: 21, endHour: 24, label: '21:00–00:00 MYT' },
];

// ============================================================================
// UTILITY: SAFE STORAGE, PASSWORD HASH, MYT FORMATTING & PRNG
// ============================================================================

function safeStorageGet(key: string, fallback = ''): string {
  try {
    const v = window.localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted storage
  }
}

function safeStorageRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

function hashPassword(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `cd_${(h >>> 0).toString(16)}_${str.length}`;
}

const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;
const MALAY_MONTHS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];

function toMytDate(utcMs: number): Date {
  return new Date(utcMs + MYT_OFFSET_MS);
}

function formatMytFull(utcMs: number): string {
  const d = toMytDate(utcMs);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = MALAY_MONTHS[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const ss = String(d.getUTCSeconds()).padStart(2, '0');
  return `${day} ${mon} ${year}, ${hh}:${mm}:${ss} MYT`;
}

function formatMytShort(utcMs: number): string {
  const d = toMytDate(utcMs);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = MALAY_MONTHS[d.getUTCMonth()];
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon} · ${hh}:${mm}`;
}

function formatMytAxisTime(utcMs: number, tf: ChartTimeframe): string {
  const d = toMytDate(utcMs);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  if (tf === 'H1') {
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${day}/${d.getUTCMonth() + 1} ${hh}:00`;
  }
  return `${hh}:${mm}`;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundPrice(val: number): number {
  return Math.round(val * 100) / 100;
}

function getSignalGrade(score: number): 'A+' | 'A' | 'B' {
  if (score >= 80) return 'A+';
  if (score >= 70) return 'A';
  return 'B';
}

function formatZoneBadgeLabel(z: PriceZone): string {
  if (z.type === 'SBR') return `SBR · S→R`;
  if (z.type === 'RBS') return `RBS · R→S`;
  return `${z.type} ×${z.touches}`;
}

// ============================================================================
// MODULE 2: PRICE FEED ADAPTERS (src/feed/binanceFeed.ts & demoPriceFeed.ts)
// ============================================================================

const TF_DURATION_MS: Record<TrendTimeframe, number> = {
  M5: 5 * 60 * 1000,
  M15: 15 * 60 * 1000,
  M30: 30 * 60 * 1000,
  H1: 60 * 60 * 1000,
  H4: 240 * 60 * 1000,
};

const BINANCE_INTERVAL_MAP: Record<TrendTimeframe, string> = {
  M5: '5m',
  M15: '15m',
  M30: '30m',
  H1: '1h',
  H4: '4h',
};

const ANCHOR_UTC_MS = Date.UTC(2026, 11, 10, 15, 0, 0);

function aggregateCandles(m5Candles: Candle[], targetTf: TrendTimeframe): Candle[] {
  const stepMs = TF_DURATION_MS[targetTf];
  const buckets = new Map<number, Candle>();

  for (const c of m5Candles) {
    const bucketTime = Math.floor(c.time / stepMs) * stepMs;
    const existing = buckets.get(bucketTime);
    if (!existing) {
      buckets.set(bucketTime, {
        time: bucketTime,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
        volume: c.volume,
      });
    } else {
      existing.high = Math.max(existing.high, c.high);
      existing.low = Math.min(existing.low, c.low);
      existing.close = c.close;
      existing.volume += c.volume;
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
}

async function fetchLiveBinanceSnapshot(brokerOffsetUsd: number): Promise<FeedSnapshot> {
  let goldSpotRef: number | null = null;
  try {
    const spotResp = await fetch('https://api.gold-api.com/price/XAU', { cache: 'no-store' });
    if (spotResp.ok) {
      const spotJson = await spotResp.json();
      const p = Number(spotJson && spotJson.price);
      if (Number.isFinite(p) && p > 0) goldSpotRef = p;
    }
  } catch {
    // Fallback to raw PAXGUSDT if Gold-API fails
  }

  const timeframes: TrendTimeframe[] = ['M5', 'M15', 'M30', 'H1', 'H4'];
  const rawResults = await Promise.all(
    timeframes.map(async (tf) => {
      const interval = BINANCE_INTERVAL_MAP[tf];
      const limit = tf === 'H4' ? 80 : 140;
      const url = `https://data-api.binance.vision/api/v3/klines?symbol=PAXGUSDT&interval=${encodeURIComponent(
        interval
      )}&limit=${limit}`;
      const resp = await fetch(url, { cache: 'no-store' });
      if (!resp.ok) throw new Error(`Binance ${interval} HTTP ${resp.status}`);
      const rows = await resp.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        throw new Error(`Binance ${interval} data kosong`);
      }
      return { tf, rows };
    })
  );

  const m5Rows = rawResults.find((r) => r.tf === 'M5')!.rows;
  const latestRawClose = Number(m5Rows[m5Rows.length - 1][4]);
  const basisOffsetUsd =
    goldSpotRef !== null && Number.isFinite(latestRawClose) && latestRawClose > 0
      ? roundPrice(goldSpotRef - latestRawClose + brokerOffsetUsd)
      : roundPrice(brokerOffsetUsd);

  const candlesByTf = {} as Record<TrendTimeframe, Candle[]>;
  for (const { tf, rows } of rawResults) {
    candlesByTf[tf] = rows
      .map((k: unknown[]) => ({
        time: Number(k[0]),
        open: roundPrice(Number(k[1]) + basisOffsetUsd),
        high: roundPrice(Number(k[2]) + basisOffsetUsd),
        low: roundPrice(Number(k[3]) + basisOffsetUsd),
        close: roundPrice(Number(k[4]) + basisOffsetUsd),
        volume: Math.round(Number(k[5]) || 0),
      }))
      .filter((c: Candle) => Number.isFinite(c.close));
  }

  const m5 = candlesByTf.M5;
  const last = m5[m5.length - 1];
  const nowMs = Date.now();
  const lastMyt = toMytDate(nowMs);
  const mytDayStartUtc =
    Date.UTC(lastMyt.getUTCFullYear(), lastMyt.getUTCMonth(), lastMyt.getUTCDate(), 0, 0, 0) -
    MYT_OFFSET_MS;
  const dayBar = candlesByTf.H1.find((c) => c.time >= mytDayStartUtc) || candlesByTf.H1[0] || m5[0];

  return {
    symbol: 'XAU/USD',
    isDemo: false,
    providerName:
      goldSpotRef !== null
        ? 'Binance PAXGUSDT · Kalibrasi Gold-API'
        : 'Binance PAXGUSDT Live',
    lastPrice: last.close,
    bid: roundPrice(last.close - 0.15),
    ask: roundPrice(last.close + 0.15),
    dailyOpen: dayBar.open,
    updatedAtMs: nowMs,
    basisOffsetUsd,
    candlesByTf,
  };
}

async function fetchLiveBinanceTick(basisOffsetUsd: number): Promise<number | null> {
  try {
    const resp = await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbol=PAXGUSDT', {
      cache: 'no-store',
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const raw = Number(data && data.price);
    if (!Number.isFinite(raw) || raw <= 0) return null;
    return roundPrice(raw + basisOffsetUsd);
  } catch {
    return null;
  }
}

function buildInitialM5Series(seed = 20261210): Candle[] {
  const rand = mulberry32(seed);
  const totalBars = 1800;
  const startTime = ANCHOR_UTC_MS - (totalBars - 1) * TF_DURATION_MS.M5;

  const waypoints: Array<{ idx: number; price: number }> = [
    { idx: 0, price: 3762.0 },
    { idx: 180, price: 3784.0 },
    { idx: 320, price: 3768.5 },
    { idx: 500, price: 3796.0 },
    { idx: 660, price: 3774.0 },
    { idx: 840, price: 3808.5 },
    { idx: 1000, price: 3788.0 },
    { idx: 1140, price: 3816.0 },
    { idx: 1280, price: 3792.0 },
    { idx: 1410, price: 3802.0 },
    { idx: 1520, price: 3769.0 },
    { idx: 1600, price: 3782.5 },
    { idx: 1650, price: 3771.0 },
    { idx: 1710, price: 3791.5 },
    { idx: 1750, price: 3796.8 },
    { idx: 1778, price: 3783.2 },
    { idx: 1794, price: 3786.9 },
    { idx: 1799, price: 3787.4 },
  ];

  const getTarget = (i: number): number => {
    for (let w = 0; w < waypoints.length - 1; w++) {
      const a = waypoints[w];
      const b = waypoints[w + 1];
      if (i >= a.idx && i <= b.idx) {
        const t = (i - a.idx) / Math.max(1, b.idx - a.idx);
        const smooth = (1 - Math.cos(t * Math.PI)) / 2;
        return a.price + (b.price - a.price) * smooth;
      }
    }
    return waypoints[waypoints.length - 1].price;
  };

  const candles: Candle[] = [];
  let prevClose = waypoints[0].price;

  for (let i = 0; i < totalBars; i++) {
    const time = startTime + i * TF_DURATION_MS.M5;
    const target = getTarget(i);
    const drift = (target - prevClose) * 0.42;
    const noise = (rand() - 0.5) * 1.45;
    const open = roundPrice(prevClose);
    const close = roundPrice(open + drift + noise);
    const bodyHigh = Math.max(open, close);
    const bodyLow = Math.min(open, close);
    const upperWick = roundPrice(rand() * 0.95 + 0.12);
    const lowerWick = roundPrice(rand() * 0.95 + 0.12);

    const high = roundPrice(bodyHigh + upperWick);
    const low = roundPrice(bodyLow - lowerWick);
    const volume = Math.round(120 + rand() * 380 + Math.abs(close - open) * 90);

    candles.push({ time, open, high, low, close, volume });
    prevClose = close;
  }

  return candles;
}

class DemoXauPriceFeed implements IPriceFeedProvider {
  public readonly id = 'demo-xau-feed';
  public readonly name = 'DEMO Feed Adapter (Simulated XAU/USD)';
  public readonly isDemo = true;

  private m5Candles: Candle[];
  private updatedAtMs: number;
  private rand: () => number;
  private tickCounter = 0;

  constructor(seed = 20261210) {
    this.rand = mulberry32(seed + 77);
    this.m5Candles = buildInitialM5Series(seed);
    this.updatedAtMs = ANCHOR_UTC_MS + 2 * 60 * 1000 + 19 * 1000;
  }

  public getSnapshot(): FeedSnapshot {
    const last = this.m5Candles[this.m5Candles.length - 1];
    const h1 = aggregateCandles(this.m5Candles, 'H1');
    const h4 = aggregateCandles(this.m5Candles, 'H4');
    const m30 = aggregateCandles(this.m5Candles, 'M30');
    const m15 = aggregateCandles(this.m5Candles, 'M15');

    const lastMyt = toMytDate(last.time);
    const mytDayStartUtc =
      Date.UTC(lastMyt.getUTCFullYear(), lastMyt.getUTCMonth(), lastMyt.getUTCDate(), 0, 0, 0) -
      MYT_OFFSET_MS;
    const dayCandle = this.m5Candles.find((c) => c.time >= mytDayStartUtc) || this.m5Candles[0];

    return {
      symbol: 'XAU/USD',
      isDemo: true,
      providerName: this.name,
      lastPrice: last.close,
      bid: roundPrice(last.close - 0.12),
      ask: roundPrice(last.close + 0.12),
      dailyOpen: dayCandle.open,
      updatedAtMs: this.updatedAtMs,
      basisOffsetUsd: 0,
      candlesByTf: {
        M5: this.m5Candles.slice(-160),
        M15: m15.slice(-140),
        M30: m30.slice(-120),
        H1: h1.slice(-110),
        H4: h4.slice(-60),
      },
    };
  }

  public stepTick(): FeedSnapshot {
    this.tickCounter += 1;
    const last = this.m5Candles[this.m5Candles.length - 1];
    const delta = (this.rand() - 0.485) * 0.72;
    const nextClose = roundPrice(Math.max(3750, Math.min(3835, last.close + delta)));
    const updated: Candle = {
      ...last,
      close: nextClose,
      high: roundPrice(Math.max(last.high, nextClose)),
      low: roundPrice(Math.min(last.low, nextClose)),
      volume: last.volume + Math.round(10 + this.rand() * 25),
    };
    this.m5Candles = [...this.m5Candles.slice(0, -1), updated];
    this.updatedAtMs += 3000;

    if (this.tickCounter % 12 === 0) {
      const nextTime = updated.time + TF_DURATION_MS.M5;
      this.m5Candles = [
        ...this.m5Candles,
        {
          time: nextTime,
          open: updated.close,
          high: updated.close,
          low: updated.close,
          close: updated.close,
          volume: 40,
        },
      ];
    }

    return this.getSnapshot();
  }

  public stepM15CandleClose(): FeedSnapshot {
    const nextCandles = [...this.m5Candles];
    let last = nextCandles[nextCandles.length - 1];
    const cyclePhase = Math.sin(nextCandles.length * 0.14);
    const bias = cyclePhase * 1.1;

    for (let k = 0; k < 3; k++) {
      const open = last.close;
      const move = bias + (this.rand() - 0.5) * 2.4;
      const close = roundPrice(Math.max(3756, Math.min(3824, open + move)));
      const high = roundPrice(Math.max(open, close) + 0.25 + this.rand() * 1.15);
      const low = roundPrice(Math.min(open, close) - 0.25 - this.rand() * 1.15);
      const candle: Candle = {
        time: last.time + TF_DURATION_MS.M5,
        open,
        high,
        low,
        close,
        volume: Math.round(180 + this.rand() * 340),
      };
      nextCandles.push(candle);
      last = candle;
    }

    this.m5Candles = nextCandles;
    this.updatedAtMs = last.time + TF_DURATION_MS.M5;
    return this.getSnapshot();
  }

  public reset(): FeedSnapshot {
    this.rand = mulberry32(20261210 + 77);
    this.m5Candles = buildInitialM5Series(20261210);
    this.updatedAtMs = ANCHOR_UTC_MS + 2 * 60 * 1000 + 19 * 1000;
    this.tickCounter = 0;
    return this.getSnapshot();
  }
}

function createInitialDemoSignals(anchorUtcMs = Date.now()): SignalRecord[] {
  const H = 60 * 60 * 1000;
  const D = 24 * H;
  return [
    {
      id: 'SIG-261210-03',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 1.5 * H,
      entryPrice: 3783.4,
      zoneLabel: 'RBS',
      structureLabel: 'BOS',
      confluenceScore: 84,
      outcome: 'TP2 Hit',
      pips: 60,
      session: 'New York',
    },
    {
      id: 'SIG-261210-02',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 4.75 * H,
      entryPrice: 3796.2,
      zoneLabel: 'SBR',
      structureLabel: 'CHoCH',
      confluenceScore: 76,
      outcome: 'TP1 Hit',
      pips: 30,
      session: 'London',
    },
    {
      id: 'SIG-261210-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 9.5 * H,
      entryPrice: 3771.8,
      zoneLabel: 'SnR Support',
      structureLabel: 'BOS',
      confluenceScore: 68,
      outcome: 'Breakeven',
      pips: 0,
      session: 'Asia',
    },
    {
      id: 'SIG-261209-02',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 1 * D - 1.25 * H,
      entryPrice: 3814.5,
      zoneLabel: 'SnR Resistance',
      structureLabel: 'CHoCH',
      confluenceScore: 86,
      outcome: 'TP3 Hit',
      pips: 100,
      session: 'New York',
    },
    {
      id: 'SIG-261209-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 1 * D - 7 * H,
      entryPrice: 3789.0,
      zoneLabel: 'RBS',
      structureLabel: 'BOS',
      confluenceScore: 64,
      outcome: 'Stop Loss',
      pips: -60,
      session: 'London',
    },
    {
      id: 'SIG-261208-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 2 * D - 2 * H,
      entryPrice: 3774.6,
      zoneLabel: 'SnR Support',
      structureLabel: 'CHoCH',
      confluenceScore: 81,
      outcome: 'TP2 Hit',
      pips: 60,
      session: 'New York',
    },
    {
      id: 'SIG-261207-01',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 3 * D - 6.5 * H,
      entryPrice: 3807.2,
      zoneLabel: 'SnR Resistance',
      structureLabel: 'BOS',
      confluenceScore: 73,
      outcome: 'TP1 Hit',
      pips: 30,
      session: 'London',
    },
    {
      id: 'SIG-261205-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 5 * D - 1.75 * H,
      entryPrice: 3769.4,
      zoneLabel: 'RBS',
      structureLabel: 'BOS',
      confluenceScore: 66,
      outcome: 'Stop Loss',
      pips: -60,
      session: 'New York',
    },
    {
      id: 'SIG-261202-01',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 8 * D - 6 * H,
      entryPrice: 3822.1,
      zoneLabel: 'SBR',
      structureLabel: 'CHoCH',
      confluenceScore: 88,
      outcome: 'TP3 Hit',
      pips: 100,
      session: 'London',
    },
    {
      id: 'SIG-261128-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 12 * D - 1.5 * H,
      entryPrice: 3758.9,
      zoneLabel: 'SnR Support',
      structureLabel: 'BOS',
      confluenceScore: 76,
      outcome: 'TP2 Hit',
      pips: 60,
      session: 'New York',
    },
    {
      id: 'SIG-261124-01',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 16 * D - 13 * H,
      entryPrice: 3804.0,
      zoneLabel: 'SnR Resistance',
      structureLabel: 'BOS',
      confluenceScore: 63,
      outcome: 'Breakeven',
      pips: 0,
      session: 'Asia',
    },
    {
      id: 'SIG-261119-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 21 * D - 7.25 * H,
      entryPrice: 3765.5,
      zoneLabel: 'RBS',
      structureLabel: 'CHoCH',
      confluenceScore: 81,
      outcome: 'TP2 Hit',
      pips: 60,
      session: 'London',
    },
    {
      id: 'SIG-261106-01',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 34 * D - 1.5 * H,
      entryPrice: 3841.3,
      zoneLabel: 'SnR Resistance',
      structureLabel: 'CHoCH',
      confluenceScore: 84,
      outcome: 'TP3 Hit',
      pips: 100,
      session: 'New York',
    },
    {
      id: 'SIG-261102-01',
      direction: 'BUY',
      timestampMs: anchorUtcMs - 38 * D - 6.5 * H,
      entryPrice: 3748.2,
      zoneLabel: 'SnR Support',
      structureLabel: 'BOS',
      confluenceScore: 62,
      outcome: 'Stop Loss',
      pips: -60,
      session: 'London',
    },
    {
      id: 'SIG-261028-01',
      direction: 'SELL',
      timestampMs: anchorUtcMs - 43 * D - 2 * H,
      entryPrice: 3819.7,
      zoneLabel: 'SBR',
      structureLabel: 'BOS',
      confluenceScore: 73,
      outcome: 'TP1 Hit',
      pips: 30,
      session: 'New York',
    },
  ];
}

// ============================================================================
// MODULE 3: CONFLUENCE SIGNAL ENGINE (src/engine/signalEngine.ts)
// ============================================================================

export function calculateEMA(candles: Candle[], period = 20): number[] {
  if (candles.length === 0) return [];
  const k = 2 / (period + 1);
  const ema: number[] = [candles[0].close];
  for (let i = 1; i < candles.length; i++) {
    ema.push(candles[i].close * k + ema[i - 1] * (1 - k));
  }
  return ema;
}

export function calculateRSI(candles: Candle[], period = 14): number {
  if (candles.length <= period) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  for (let i = period + 1; i < candles.length; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    const g = diff > 0 ? diff : 0;
    const l = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
  }
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return Math.round((100 - 100 / (1 + rs)) * 10) / 10;
}

export function calculateATR(candles: Candle[], period = 14): number {
  if (candles.length <= period) return 0;
  const trs: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const prevClose = candles[i - 1].close;
    trs.push(Math.max(c.high - c.low, Math.abs(c.high - prevClose), Math.abs(c.low - prevClose)));
  }
  let atr = 0;
  for (let i = 0; i < period; i++) atr += trs[i];
  atr /= period;
  for (let i = period; i < trs.length; i++) {
    atr = (atr * (period - 1) + trs[i]) / period;
  }
  return roundPrice(atr);
}

export function calculateMACD(candles: Candle[]): {
  hist: number;
  prevHist: number;
  macd: number;
} {
  if (candles.length < 30) return { hist: 0, prevHist: 0, macd: 0 };
  const ema12 = calculateEMA(candles, 12);
  const ema26 = calculateEMA(candles, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const k = 2 / (9 + 1);
  const sigLine: number[] = [macdLine[0]];
  for (let i = 1; i < macdLine.length; i++) {
    sigLine.push(macdLine[i] * k + sigLine[i - 1] * (1 - k));
  }
  const n = macdLine.length - 1;
  return {
    macd: macdLine[n],
    hist: macdLine[n] - sigLine[n],
    prevHist: macdLine[n - 1] - sigLine[n - 1],
  };
}

export function calculateADX(candles: Candle[], period = 14): number {
  if (candles.length < period * 2 + 2) return 18;
  const trs: number[] = [];
  const plusDMs: number[] = [];
  const minusDMs: number[] = [];
  for (let i = 1; i < candles.length; i++) {
    const cur = candles[i];
    const prev = candles[i - 1];
    const up = cur.high - prev.high;
    const down = prev.low - cur.low;
    plusDMs.push(up > down && up > 0 ? up : 0);
    minusDMs.push(down > up && down > 0 ? down : 0);
    trs.push(Math.max(cur.high - cur.low, Math.abs(cur.high - prev.close), Math.abs(cur.low - prev.close)));
  }
  let smTR = 0;
  let smPlus = 0;
  let smMinus = 0;
  for (let i = 0; i < period; i++) {
    smTR += trs[i];
    smPlus += plusDMs[i];
    smMinus += minusDMs[i];
  }
  const dxs: number[] = [];
  for (let i = period; i < trs.length; i++) {
    smTR = smTR - smTR / period + trs[i];
    smPlus = smPlus - smPlus / period + plusDMs[i];
    smMinus = smMinus - smMinus / period + minusDMs[i];
    const pdi = smTR > 0 ? (100 * smPlus) / smTR : 0;
    const mdi = smTR > 0 ? (100 * smMinus) / smTR : 0;
    const sum = pdi + mdi;
    dxs.push(sum > 0 ? (100 * Math.abs(pdi - mdi)) / sum : 0);
  }
  if (dxs.length < period) return 20;
  let adx = 0;
  for (let i = 0; i < period; i++) adx += dxs[i];
  adx /= period;
  for (let i = period; i < dxs.length; i++) {
    adx = (adx * (period - 1) + dxs[i]) / period;
  }
  return Math.round(adx * 10) / 10;
}

/**
 * Full per-timeframe technical analysis (signed score, HH/HL vs LH/LL,
 * EMA20/EMA50, ATR, RSI, MACD, ADX, local S/R, and Malay bullet reasons).
 */
export function computeTrendForCandles(candles: Candle[], timeframe: TrendTimeframe): MTFStatus {
  if (candles.length < 15) {
    const p = candles[candles.length - 1]?.close ?? 0;
    return {
      timeframe,
      status: 'RANGE',
      tfScore: 0,
      structureLabel: 'RANGE',
      ema20: p,
      ema50: p,
      atr14: 0,
      rsi14: 50,
      adx14: 15,
      nearestS: p,
      nearestR: p,
      slope: 0,
      reasons: ['Data lilin belum mencukupi untuk analisis penuh.'],
    };
  }

  const ema20Arr = calculateEMA(candles, 20);
  const ema50Arr = calculateEMA(candles, Math.min(50, candles.length - 1));
  const lastIdx = candles.length - 1;
  const lastClose = candles[lastIdx].close;
  const ema20 = roundPrice(ema20Arr[lastIdx]);
  const ema50 = roundPrice(ema50Arr[lastIdx]);
  const prevEma50 = ema50Arr[Math.max(0, lastIdx - 5)];
  const ema50Slope = ema50 - prevEma50;
  const ema20Slope = ema20Arr[lastIdx] - ema20Arr[Math.max(0, lastIdx - 5)];

  const rsi14 = calculateRSI(candles, 14);
  const atr14 = calculateATR(candles, 14);
  const adx14 = calculateADX(candles, 14);
  const macd = calculateMACD(candles);

  // Recent swing HH/HL vs LH/LL detection
  const recent = candles.slice(-24);
  const firstHalf = recent.slice(0, 12);
  const secondHalf = recent.slice(12);
  const h1 = Math.max(...firstHalf.map((c) => c.high));
  const l1 = Math.min(...firstHalf.map((c) => c.low));
  const h2 = Math.max(...secondHalf.map((c) => c.high));
  const l2 = Math.min(...secondHalf.map((c) => c.low));

  let structureLabel: 'HH/HL' | 'LH/LL' | 'RANGE' = 'RANGE';
  let tfScore = 0;
  const reasons: string[] = [];

  if (h2 > h1 && l2 > l1) {
    structureLabel = 'HH/HL';
    tfScore += 2;
    reasons.push('Struktur HH/HL (naik)');
  } else if (h2 < h1 && l2 < l1) {
    structureLabel = 'LH/LL';
    tfScore -= 2;
    reasons.push('Struktur LH/LL (turun)');
  } else {
    reasons.push('Struktur konsolidasi (RANGE)');
  }

  // EMA20 / EMA50 alignment
  if (lastClose > ema20 && ema20 > ema50) {
    tfScore += 3;
    reasons.push('Harga > EMA20 > EMA50');
  } else if (lastClose < ema20 && ema20 < ema50) {
    tfScore -= 3;
    reasons.push('Harga < EMA20 < EMA50');
  } else if (lastClose > ema50) {
    tfScore += 1;
    reasons.push('Harga di atas EMA50 (bercampur dengan EMA20)');
  } else {
    tfScore -= 1;
    reasons.push('Harga di bawah EMA50 (bercampur dengan EMA20)');
  }

  // EMA50 slope
  if (ema50Slope > 0.25) {
    tfScore += 1;
    reasons.push('EMA50 sedang naik');
  } else if (ema50Slope < -0.25) {
    tfScore -= 1;
    reasons.push('EMA50 sedang turun');
  } else {
    reasons.push('EMA50 mendatar');
  }

  // MACD momentum
  if (macd.hist >= 0) {
    if (macd.hist >= macd.prevHist) {
      tfScore += 2;
      reasons.push('MACD positif & menguat');
    } else {
      tfScore += 1;
      reasons.push('MACD positif tapi melemah');
    }
  } else {
    if (macd.hist <= macd.prevHist) {
      tfScore -= 2;
      reasons.push('MACD negatif & menguat');
    } else {
      tfScore -= 1;
      reasons.push('MACD negatif tapi melemah');
    }
  }

  // RSI
  if (rsi14 > 55) tfScore += 1;
  else if (rsi14 < 45) tfScore -= 1;
  const rsiNote =
    rsi14 >= 70 ? ' (overbought)' : rsi14 <= 30 ? ' (oversold)' : '';
  reasons.push(`RSI ${rsi14.toFixed(1)}${rsiNote}`);

  // ADX
  const adxLabel =
    adx14 >= 35 ? 'trend kuat' : adx14 >= 20 ? 'trend wujud' : 'trend lemah / julat';
  reasons.push(`ADX ${adx14.toFixed(1)} – ${adxLabel}`);

  // Final BULL / BEAR / RANGE classification
  let status: TrendStatus = 'RANGE';
  if (tfScore >= 3) status = 'BULL';
  else if (tfScore <= -3) status = 'BEAR';

  const nearestS = roundPrice(Math.min(...candles.slice(-16).map((c) => c.low)));
  const nearestR = roundPrice(Math.max(...candles.slice(-16).map((c) => c.high)));

  return {
    timeframe,
    status,
    tfScore,
    structureLabel,
    ema20,
    ema50,
    atr14,
    rsi14,
    adx14,
    nearestS,
    nearestR,
    slope: roundPrice(ema20Slope),
    reasons,
  };
}

export function computeMTFTrends(candlesByTf: Record<TrendTimeframe, Candle[]>): MTFStatus[] {
  const order: TrendTimeframe[] = ['M5', 'M15', 'M30', 'H1', 'H4'];
  return order.map((tf) => computeTrendForCandles(candlesByTf[tf], tf));
}

export function detectH1Zones(
  h1Candles: Candle[],
  currentPrice: number,
  config: EngineConfig,
  m15Candles: Candle[] = []
): PriceZone[] {
  if (h1Candles.length < 15) return [];

  const zoneHeight = Math.max(0.5, config.zoneWidthPips * config.usdPerPip);
  const halfHeight = zoneHeight / 2;

  interface WickPivot {
    wickPrice: number; // Exact candle wick high (SELL) or wick low (BUY)
    origSide: SignalDirection;
    originTime: number;
    weight: number;
    source: 'H1 Swing' | 'H1 Base S/D';
  }

  const pivots: WickPivot[] = [];

  // Helper to extract exact wick-anchored swing pivots from any timeframe
  const scanCandles = (bars: Candle[], majorSpan: number, localSpan: number, baseWeight: number) => {
    if (bars.length < localSpan * 2 + 3) return;
    for (let i = localSpan; i < bars.length - localSpan; i++) {
      const c = bars[i];
      let isLocalHigh = true;
      let isLocalLow = true;
      for (let j = 1; j <= localSpan; j++) {
        if (bars[i - j].high >= c.high || bars[i + j].high > c.high) isLocalHigh = false;
        if (bars[i - j].low <= c.low || bars[i + j].low < c.low) isLocalLow = false;
      }

      let isMajorHigh = isLocalHigh && i >= majorSpan && i < bars.length - majorSpan;
      let isMajorLow = isLocalLow && i >= majorSpan && i < bars.length - majorSpan;
      if (isMajorHigh || isMajorLow) {
        for (let j = localSpan + 1; j <= majorSpan; j++) {
          if (isMajorHigh && (bars[i - j].high >= c.high || bars[i + j].high > c.high)) {
            isMajorHigh = false;
          }
          if (isMajorLow && (bars[i - j].low <= c.low || bars[i + j].low < c.low)) {
            isMajorLow = false;
          }
        }
      }

      if (isLocalHigh) {
        const nextClose = bars[Math.min(bars.length - 1, i + 2)].close;
        const impulse = c.high - nextClose;
        pivots.push({
          wickPrice: roundPrice(c.high),
          origSide: 'SELL',
          originTime: c.time,
          weight: baseWeight * (isMajorHigh ? 2.2 : 1.0),
          source: impulse > zoneHeight * 0.9 ? 'H1 Base S/D' : 'H1 Swing',
        });
      }

      if (isLocalLow) {
        const nextClose = bars[Math.min(bars.length - 1, i + 2)].close;
        const impulse = nextClose - c.low;
        pivots.push({
          wickPrice: roundPrice(c.low),
          origSide: 'BUY',
          originTime: c.time,
          weight: baseWeight * (isMajorLow ? 2.2 : 1.0),
          source: impulse > zoneHeight * 0.9 ? 'H1 Base S/D' : 'H1 Swing',
        });
      }
    }
  };

  // Pass 1A: Macro H1 swings (24–72h structure + SBR/RBS)
  scanCandles(h1Candles, 4, 2, 1.35);

  // Pass 1B: Recent M15 intraday swings (catches fresh live SnR Support x3 / Resistance right under/above price!)
  if (m15Candles.length >= 12) {
    scanCandles(m15Candles.slice(-96), 4, 2, 1.15);
  }

  // Pass 2: Cluster exact wick levels into wick-anchored bands (priceLow = wickLow for BUY, priceHigh = wickHigh for SELL)
  interface ZoneCluster {
    anchorLow: number;
    anchorHigh: number;
    midpoint: number;
    totalWeight: number;
    hadBuyPivot: boolean;
    hadSellPivot: boolean;
    originTime: number;
    source: 'H1 Swing' | 'H1 Base S/D';
    pivotCount: number;
  }

  const clusters: ZoneCluster[] = [];
  const clusterTol = Math.max(zoneHeight * 0.9, 2.5);

  for (const p of pivots) {
    // Exact wick-anchored band for this pivot
    const pLow = p.origSide === 'BUY' ? p.wickPrice : roundPrice(p.wickPrice - zoneHeight);
    const pHigh = p.origSide === 'BUY' ? roundPrice(p.wickPrice + zoneHeight) : p.wickPrice;
    const pMid = roundPrice((pLow + pHigh) / 2);

    let bestCluster: ZoneCluster | null = null;
    let bestDist = Infinity;
    for (const cl of clusters) {
      const d = Math.abs(cl.midpoint - pMid);
      if (d <= clusterTol && d < bestDist) {
        bestDist = d;
        bestCluster = cl;
      }
    }

    if (bestCluster) {
      // Refine wick edge toward exact candle extreme while keeping tight zoneHeight
      if (p.origSide === 'BUY') {
        const refinedLow = roundPrice((bestCluster.anchorLow * bestCluster.totalWeight + p.wickPrice * p.weight) / (bestCluster.totalWeight + p.weight));
        bestCluster.anchorLow = refinedLow;
        bestCluster.anchorHigh = roundPrice(refinedLow + zoneHeight);
      } else {
        const refinedHigh = roundPrice((bestCluster.anchorHigh * bestCluster.totalWeight + p.wickPrice * p.weight) / (bestCluster.totalWeight + p.weight));
        bestCluster.anchorHigh = refinedHigh;
        bestCluster.anchorLow = roundPrice(refinedHigh - zoneHeight);
      }
      bestCluster.midpoint = roundPrice((bestCluster.anchorLow + bestCluster.anchorHigh) / 2);
      bestCluster.totalWeight += p.weight;
      bestCluster.hadBuyPivot = bestCluster.hadBuyPivot || p.origSide === 'BUY';
      bestCluster.hadSellPivot = bestCluster.hadSellPivot || p.origSide === 'SELL';
      bestCluster.originTime = Math.min(bestCluster.originTime, p.originTime);
      bestCluster.pivotCount += 1;
      if (p.source === 'H1 Base S/D') bestCluster.source = 'H1 Base S/D';
    } else {
      clusters.push({
        anchorLow: pLow,
        anchorHigh: pHigh,
        midpoint: pMid,
        totalWeight: p.weight,
        hadBuyPivot: p.origSide === 'BUY',
        hadSellPivot: p.origSide === 'SELL',
        originTime: p.originTime,
        source: p.source,
        pivotCount: 1,
      });
    }
  }

  // Pass 3: Count true distinct candle touches & role-reversals on M15 (finer precision) + H1
  const touchBars = m15Candles.length >= 24 ? m15Candles : h1Candles;
  const touchTol = Math.max(0.25, zoneHeight * 0.12);

  interface ScoredZone extends PriceZone {
    rankScore: number;
  }

  const allScored: ScoredZone[] = clusters.map((cl, idx) => {
    const priceLow = roundPrice(cl.anchorLow);
    const priceHigh = roundPrice(cl.anchorHigh);
    const midpoint = roundPrice((priceLow + priceHigh) / 2);

    // Zone side strictly follows midpoint vs currentPrice (never flips prematurely on a wick)
    const currentSide: SignalDirection = currentPrice >= midpoint ? 'BUY' : 'SELL';

    let touches = 0;
    let inTouch = false;
    let closedAboveBefore = false;
    let closedBelowBefore = false;

    for (let i = 0; i < touchBars.length; i++) {
      const bar = touchBars[i];
      const wickHits = bar.low <= priceHigh + touchTol && bar.high >= priceLow - touchTol;
      if (wickHits && !inTouch) {
        touches += 1;
        inTouch = true;
      } else if (!wickHits) {
        inTouch = false;
      }
      if (bar.close > priceHigh + halfHeight * 0.3) closedAboveBefore = true;
      if (bar.close < priceLow - halfHeight * 0.3) closedBelowBefore = true;
    }

    let type: ZoneType;
    if (currentSide === 'BUY') {
      type = cl.hadSellPivot && closedBelowBefore ? 'RBS' : 'SnR Support';
    } else {
      type = cl.hadBuyPivot || closedAboveBefore ? 'SBR' : 'SnR Resistance';
    }

    const distUsd = Math.abs(currentPrice - midpoint);
    const proximityBonus = Math.max(0, 12 - distUsd * 0.18);
    const rankScore = cl.totalWeight + Math.min(touches, 6) * 1.45 + proximityBonus;

    return {
      id: `H1-Z-${idx + 1}`,
      type,
      side: currentSide,
      priceLow,
      priceHigh,
      midpoint,
      touches: Math.max(1, touches),
      originTime: cl.originTime,
      source: cl.source,
      active: true,
      rankScore,
    };
  });

  // Pass 4: Deduplicate overlapping bands keeping the highest-touch / sharpest wick-anchored band
  const minSeparation = Math.max(zoneHeight * 1.05, 3.15);
  const deduped: ScoredZone[] = [];
  for (const z of [...allScored].sort((a, b) => b.rankScore - a.rankScore)) {
    const clash = deduped.some((d) => Math.abs(d.midpoint - z.midpoint) < minSeparation);
    if (!clash) deduped.push(z);
  }

  const buyZones = deduped
    .filter((z) => z.side === 'BUY')
    .sort((a, b) => Math.abs(currentPrice - a.midpoint) - Math.abs(currentPrice - b.midpoint))
    .slice(0, 3);
  const sellZones = deduped
    .filter((z) => z.side === 'SELL')
    .sort((a, b) => Math.abs(currentPrice - a.midpoint) - Math.abs(currentPrice - b.midpoint))
    .slice(0, 5);

  return [...sellZones, ...buyZones]
    .sort((a, b) => b.midpoint - a.midpoint)
    .map(({ rankScore: _r, ...rest }) => rest);
}

export function detectMarketStructure(candles: Candle[]): StructureEvent[] {
  if (candles.length < 20) return [];
  const events: StructureEvent[] = [];
  const pivotSpan = 4;

  let lastSwingHigh: { price: number; time: number; broken: boolean } | null = null;
  let lastSwingLow: { price: number; time: number; broken: boolean } | null = null;
  let structureBias: SignalDirection | null = null;

  for (let i = pivotSpan; i < candles.length; i++) {
    const pivotIdx = i - pivotSpan;
    if (pivotIdx >= pivotSpan) {
      const p = candles[pivotIdx];
      let isHigh = true;
      let isLow = true;
      for (let k = 1; k <= pivotSpan; k++) {
        if (candles[pivotIdx - k].high >= p.high || candles[pivotIdx + k].high > p.high) isHigh = false;
        if (candles[pivotIdx - k].low <= p.low || candles[pivotIdx + k].low < p.low) isLow = false;
      }
      if (isHigh) lastSwingHigh = { price: p.high, time: p.time, broken: false };
      if (isLow) lastSwingLow = { price: p.low, time: p.time, broken: false };
    }

    const curr = candles[i];
    if (lastSwingHigh && !lastSwingHigh.broken && curr.close > lastSwingHigh.price) {
      const type: StructureType = structureBias === 'SELL' ? 'CHoCH' : 'BOS';
      events.push({
        id: `STR-${i}-B`,
        type,
        direction: 'BUY',
        price: lastSwingHigh.price,
        breakTime: curr.time,
        originTime: lastSwingHigh.time,
        candleIndex: i,
      });
      lastSwingHigh.broken = true;
      structureBias = 'BUY';
    }

    if (lastSwingLow && !lastSwingLow.broken && curr.close < lastSwingLow.price) {
      const type: StructureType = structureBias === 'BUY' ? 'CHoCH' : 'BOS';
      events.push({
        id: `STR-${i}-S`,
        type,
        direction: 'SELL',
        price: lastSwingLow.price,
        breakTime: curr.time,
        originTime: lastSwingLow.time,
        candleIndex: i,
      });
      lastSwingLow.broken = true;
      structureBias = 'SELL';
    }
  }

  return events.slice(-6);
}

/**
 * Detects SBO (Support Breakout — bearish candle breaking local low / rejection down)
 * and RBO (Resistance Breakout — bullish candle breaking local high / rejection up).
 */
export function detectBreakoutMarkers(candles: Candle[]): BreakoutMarker[] {
  if (candles.length < 12) return [];
  const markers: BreakoutMarker[] = [];
  const lookback = 5;

  for (let i = lookback; i < candles.length; i++) {
    const c = candles[i];
    const prevSlice = candles.slice(i - lookback, i);
    const prevHigh = Math.max(...prevSlice.map((x) => x.high));
    const prevLow = Math.min(...prevSlice.map((x) => x.low));
    const body = Math.abs(c.close - c.open);
    const range = Math.max(0.01, c.high - c.low);

    // RBO: strong bullish close above recent resistance or engulfing rejection off low
    if (c.close > c.open && c.close > prevHigh && body / range >= 0.45) {
      markers.push({
        id: `RBO-${i}`,
        type: 'RBO',
        time: c.time,
        price: c.low,
        candleIndex: i,
      });
    } else if (c.close < c.open && c.close < prevLow && body / range >= 0.45) {
      // SBO: strong bearish close below recent support
      markers.push({
        id: `SBO-${i}`,
        type: 'SBO',
        time: c.time,
        price: c.high,
        candleIndex: i,
      });
    }
  }

  // Keep well-spaced recent markers so labels stay crisp
  const spaced: BreakoutMarker[] = [];
  for (const m of markers) {
    const prev = spaced[spaced.length - 1];
    if (!prev || m.candleIndex - prev.candleIndex >= 4) {
      spaced.push(m);
    }
  }
  return spaced.slice(-6);
}

export function getKillzoneStatus(nowUtcMs: number): {
  windows: KillzoneWindow[];
  activeWindow: KillzoneWindow | null;
  mytHourDecimal: number;
} {
  const myt = toMytDate(nowUtcMs);
  const hour = myt.getUTCHours();
  const min = myt.getUTCMinutes();
  const mytHourDecimal = hour + min / 60;

  const windows: KillzoneWindow[] = KILLZONE_DEFINITIONS.map((w) => ({
    ...w,
    isActive: hour >= w.startHour && hour < w.endHour,
  }));

  const activeWindow = windows.find((w) => w.isActive) ?? null;
  return { windows, activeWindow, mytHourDecimal };
}

export function evaluateM15Confluence(
  candlesByTf: Record<TrendTimeframe, Candle[]>,
  h1Zones: PriceZone[],
  m15Structures: StructureEvent[],
  mtfTrends: MTFStatus[],
  config: EngineConfig,
  nowUtcMs: number
): AIEngineResult {
  const m15 = candlesByTf.M15;
  const lastClosedM15 = m15[m15.length - 1];
  const recentM15 = m15.slice(-4);
  const price = lastClosedM15.close;

  const calcDistUsd = (z: PriceZone) => {
    if (price < z.priceLow) return z.priceLow - price;
    if (price > z.priceHigh) return price - z.priceHigh;
    return 0;
  };

  let nearestZone: PriceZone | null = null;
  let minDistUsd = Number.POSITIVE_INFINITY;
  let nearestBuyZone: PriceZone | null = null;
  let minBuyDistUsd = Number.POSITIVE_INFINITY;
  let nearestSellZone: PriceZone | null = null;
  let minSellDistUsd = Number.POSITIVE_INFINITY;

  for (const z of h1Zones) {
    const d = calcDistUsd(z);
    if (d < minDistUsd) {
      minDistUsd = d;
      nearestZone = z;
    }
    if (z.side === 'BUY' && d < minBuyDistUsd) {
      minBuyDistUsd = d;
      nearestBuyZone = z;
    }
    if (z.side === 'SELL' && d < minSellDistUsd) {
      minSellDistUsd = d;
      nearestSellZone = z;
    }
  }

  const toPips = (usd: number) =>
    usd === Number.POSITIVE_INFINITY ? 0 : Math.round((usd / config.usdPerPip) * 10) / 10;

  const distanceToNearestZonePips = toPips(minDistUsd);
  const distanceToBuyZonePips = toPips(minBuyDistUsd);
  const distanceToSellZonePips = toPips(minSellDistUsd);

  const latestStruct = m15Structures[m15Structures.length - 1] ?? null;
  const candidateDirection: SignalDirection | null = nearestZone
    ? nearestZone.side
    : latestStruct
      ? latestStruct.direction
      : null;

  const retestBuffer = config.usdPerPip * 12;
  const zoneRetest = Boolean(
    nearestZone &&
      recentM15.some(
        (c) => c.low <= nearestZone!.priceHigh + retestBuffer && c.high >= nearestZone!.priceLow - retestBuffer
      )
  );

  const directionalStructureBreak = Boolean(
    candidateDirection && m15Structures.slice(-2).some((s) => s.direction === candidateDirection)
  );

  const bullCount = mtfTrends.filter((t) => t.status === 'BULL').length;
  const bearCount = mtfTrends.filter((t) => t.status === 'BEAR').length;
  const alignedCount =
    candidateDirection === 'BUY' ? bullCount : candidateDirection === 'SELL' ? bearCount : Math.max(bullCount, bearCount);

  const mtfBiasAligned = alignedCount >= 3;
  const { activeWindow } = getKillzoneStatus(nowUtcMs);

  const zonePts = zoneRetest ? 30 : Math.max(0, Math.round(18 - distanceToNearestZonePips * 0.25));
  const structPts = directionalStructureBreak ? 28 : latestStruct ? 10 : 0;
  const mtfPts = Math.round((alignedCount / 5) * 30);
  const kzPts = activeWindow ? 12 : 4;

  const confluenceScore = Math.min(100, Math.max(0, zonePts + structPts + mtfPts + kzPts));

  const factors: ConfluenceFactor[] = [
    {
      label: 'Retest Zon H1',
      passed: zoneRetest,
      points: zonePts,
      maxPoints: 30,
      detail: nearestZone
        ? zoneRetest
          ? `Lilin M15 menguji ${formatZoneBadgeLabel(nearestZone)}`
          : `${distanceToNearestZonePips.toFixed(1)} pip dari ${nearestZone.type}`
        : 'Tiada zon aktif',
    },
    {
      label: 'Pecahan Struktur Searah',
      passed: directionalStructureBreak,
      points: structPts,
      maxPoints: 28,
      detail:
        directionalStructureBreak && latestStruct
          ? `${latestStruct.type} ${latestStruct.direction} disahkan pada M15`
          : 'Menunggu BOS/CHoCH searah',
    },
    {
      label: 'Keselarasan Bias MTF',
      passed: mtfBiasAligned,
      points: mtfPts,
      maxPoints: 30,
      detail: `${alignedCount}/5 timeframe selari (${bullCount} BULL · ${bearCount} BEAR)`,
    },
    {
      label: 'Sesi Killzone MYT',
      passed: Boolean(activeWindow),
      points: kzPts,
      maxPoints: 12,
      detail: activeWindow ? `${activeWindow.name} aktif (${activeWindow.label})` : 'Luar tetingkap Killzone',
    },
  ];

  let status: SignalStatus = 'WAIT';
  if (
    candidateDirection &&
    zoneRetest &&
    directionalStructureBreak &&
    mtfBiasAligned &&
    confluenceScore >= config.confluenceThreshold
  ) {
    status = candidateDirection;
  }

  // SELARI / CAMPURAN headline (matching reference guidance strip)
  const dominantDir: SignalDirection | null =
    bullCount >= 3 ? 'BUY' : bearCount >= 3 ? 'SELL' : null;
  const alignmentBadge: 'SELARI' | 'CAMPURAN' = dominantDir ? 'SELARI' : 'CAMPURAN';
  const alignmentHeadline =
    dominantDir === 'BUY'
      ? 'M15 dan timeframe besar selari BUY. Ikut arah BUY; entry terbaik di zon pullback, bukan kejar harga.'
      : dominantDir === 'SELL'
        ? 'M15 dan timeframe besar selari SELL. Ikut arah SELL; entry terbaik di zon pullback, bukan kejar harga.'
        : 'Isyarat timeframe bercampur (RANGE). Tunggu retest zon H1 dan pecahan struktur M15 sebelum entry.';

  let biasSummary = '';
  if (status === 'BUY') {
    biasSummary = `Bias menaik disahkan pada tutup lilin M15. Harga menguji zon ${nearestZone?.type ?? 'BUY'} dengan pecahan struktur menaik dan ${bullCount}/5 trend MTF BULL.`;
  } else if (status === 'SELL') {
    biasSummary = `Bias menurun disahkan pada tutup lilin M15. Harga menolak zon ${nearestZone?.type ?? 'SELL'} dengan pecahan struktur menurun dan ${bearCount}/5 trend MTF BEAR.`;
  } else {
    const missing: string[] = [];
    if (!zoneRetest) missing.push('retest zon H1');
    if (!directionalStructureBreak) missing.push('BOS/CHoCH searah');
    if (!mtfBiasAligned) missing.push('keselarasan MTF');
    if (confluenceScore < config.confluenceThreshold) missing.push(`skor >= ${config.confluenceThreshold}`);
    biasSummary = `Mod WAIT aktif (${bullCount} BULL / ${bearCount} BEAR). Menunggu pengesahan tutup lilin M15 untuk: ${missing.join(', ')}.`;
  }

  return {
    status,
    candidateDirection,
    confluenceScore,
    threshold: config.confluenceThreshold,
    biasSummary,
    alignmentBadge,
    alignmentHeadline,
    nearestZone,
    nearestBuyZone,
    nearestSellZone,
    distanceToNearestZonePips,
    distanceToBuyZonePips,
    distanceToSellZonePips,
    checks: {
      zoneRetest,
      directionalStructureBreak,
      mtfBiasAligned,
    },
    factors,
    m15CloseTime: lastClosedM15.time,
    m15ClosePrice: lastClosedM15.close,
  };
}

export function computeTradeLevels(
  aiState: AIEngineResult,
  currentPrice: number,
  config: EngineConfig
): TradeLevels {
  const direction: SignalDirection =
    aiState.status !== 'WAIT' ? aiState.status : aiState.candidateDirection ?? 'BUY';

  const isPreview = aiState.status === 'WAIT';
  const entryPrice = isPreview && aiState.nearestZone ? aiState.nearestZone.midpoint : currentPrice;
  const mult = direction === 'BUY' ? 1 : -1;

  return {
    direction,
    isPreview,
    entryPrice: roundPrice(entryPrice),
    slPrice: roundPrice(entryPrice - mult * config.slPips * config.usdPerPip),
    slPips: config.slPips,
    tp1Price: roundPrice(entryPrice + mult * config.tp1Pips * config.usdPerPip),
    tp1Pips: config.tp1Pips,
    tp2Price: roundPrice(entryPrice + mult * config.tp2Pips * config.usdPerPip),
    tp2Pips: config.tp2Pips,
    tp3Price: roundPrice(entryPrice + mult * config.tp3Pips * config.usdPerPip),
    tp3Pips: config.tp3Pips,
    usdPerPip: config.usdPerPip,
  };
}

export function filterSignalsByPeriod(
  signals: SignalRecord[],
  period: HistoryPeriodFilter,
  nowUtcMs: number
): SignalRecord[] {
  if (period === 'Semua') return signals;

  const nowMyt = toMytDate(nowUtcMs);
  const startOfTodayUtc =
    Date.UTC(nowMyt.getUTCFullYear(), nowMyt.getUTCMonth(), nowMyt.getUTCDate(), 0, 0, 0) -
    MYT_OFFSET_MS;

  if (period === 'Hari') {
    return signals.filter((s) => s.timestampMs >= startOfTodayUtc);
  }
  if (period === 'Minggu') {
    return signals.filter((s) => s.timestampMs >= startOfTodayUtc - 6 * 24 * 60 * 60 * 1000);
  }
  return signals.filter((s) => s.timestampMs >= startOfTodayUtc - 29 * 24 * 60 * 60 * 1000);
}

export function computePerformanceStats(records: SignalRecord[]): PerformanceMetrics {
  const totalSignals = records.length;
  if (totalSignals === 0) {
    return {
      winRate: 0,
      totalSignals: 0,
      netPips: 0,
      tpHitCount: 0,
      breakevenCount: 0,
      stopLossCount: 0,
      tpHitPct: 0,
      breakevenPct: 0,
      stopLossPct: 0,
    };
  }

  let tpHitCount = 0;
  let breakevenCount = 0;
  let stopLossCount = 0;
  let netPips = 0;

  for (const r of records) {
    netPips += r.pips;
    if (r.outcome === 'TP1 Hit' || r.outcome === 'TP2 Hit' || r.outcome === 'TP3 Hit') {
      tpHitCount += 1;
    } else if (r.outcome === 'Breakeven') {
      breakevenCount += 1;
    } else {
      stopLossCount += 1;
    }
  }

  return {
    winRate: Math.round((tpHitCount / totalSignals) * 1000) / 10,
    totalSignals,
    netPips,
    tpHitCount,
    breakevenCount,
    stopLossCount,
    tpHitPct: Math.round((tpHitCount / totalSignals) * 1000) / 10,
    breakevenPct: Math.round((breakevenCount / totalSignals) * 1000) / 10,
    stopLossPct: Math.round((stopLossCount / totalSignals) * 1000) / 10,
  };
}

// ============================================================================
// MODULE 4: UI COMPONENTS (src/components/*)
// ============================================================================

interface CandlestickChartProps {
  candles: Candle[];
  timeframe: ChartTimeframe;
  onTimeframeChange: (tf: ChartTimeframe) => void;
  chartViewMode: ChartViewMode;
  onChartViewModeChange: (mode: ChartViewMode) => void;
  zones: PriceZone[];
  nearestBuyZone: PriceZone | null;
  nearestSellZone: PriceZone | null;
  distanceToBuyZonePips: number;
  distanceToSellZonePips: number;
  structures: StructureEvent[];
  breakouts: BreakoutMarker[];
  entryMarkers: ChartEntryMarker[];
  currentPrice: number;
  activeKillzone: KillzoneWindow | null;
  updatedAtMs: number;
  showEma: boolean;
  onToggleEma: () => void;
  lang: UiLang;
}

const TV_INTERVAL_MAP: Record<ChartTimeframe, string> = {
  M5: '5',
  M15: '15',
  M30: '30',
  H1: '60',
};

const InteractiveCandlestickChart: React.FC<CandlestickChartProps> = ({
  candles,
  timeframe,
  onTimeframeChange,
  chartViewMode,
  onChartViewModeChange,
  zones,
  nearestBuyZone,
  nearestSellZone,
  distanceToBuyZonePips,
  distanceToSellZonePips,
  structures,
  breakouts,
  entryMarkers,
  currentPrice,
  activeKillzone,
  updatedAtMs,
  showEma,
  onToggleEma,
  lang,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [visibleCount, setVisibleCount] = useState<number>(56);
  const [rightOffset, setRightOffset] = useState<number>(-8);
  const [yScale, setYScale] = useState<number>(1);
  const [yOffset, setYOffset] = useState<number>(0);
  const [cursorStyle, setCursorStyle] = useState<'crosshair' | 'grabbing' | 'ns-resize'>('crosshair');
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    y: number;
    candle: Candle;
    priceAtCursor: number;
  } | null>(null);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 800,
    height: 430,
  });

  const dragRef = useRef<{
    active: boolean;
    mode: 'pan' | 'yscale';
    startX: number;
    startY: number;
    startOffset: number;
    startYScale: number;
    startYOffset: number;
  }>({
    active: false,
    mode: 'pan',
    startX: 0,
    startY: 0,
    startOffset: 0,
    startYScale: 1,
    startYOffset: 0,
  });

  useEffect(() => {
    setRightOffset(-8);
    setYScale(1);
    setYOffset(0);
  }, [timeframe]);

  useEffect(() => {
    if (chartViewMode !== 'confluence') return;
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [chartViewMode]);

  const ema20 = useMemo(() => calculateEMA(candles, 20), [candles]);

  const viewSlice = useMemo(() => {
    const total = candles.length;
    const clampedCount = Math.min(Math.max(14, visibleCount), Math.max(14, total));
    const minOffset = -Math.floor(clampedCount * 0.65);
    const maxOffset = Math.max(0, total - Math.max(6, Math.floor(clampedCount * 0.35)));
    const offset = Math.min(Math.max(minOffset, rightOffset), maxOffset);
    let startIdx: number;
    let endIdx: number;
    if (offset >= 0) {
      endIdx = total - offset;
      startIdx = Math.max(0, endIdx - clampedCount);
    } else {
      const futureSlots = -offset;
      const visibleBars = Math.max(4, clampedCount - futureSlots);
      endIdx = total;
      startIdx = Math.max(0, total - visibleBars);
    }
    return {
      startIdx,
      endIdx,
      slotCount: clampedCount,
      minOffset,
      maxOffset,
      slice: candles.slice(startIdx, endIdx),
      emaSlice: ema20.slice(startIdx, endIdx),
    };
  }, [candles, ema20, visibleCount, rightOffset]);

  const priceBounds = useMemo(() => {
    let minP = Number.POSITIVE_INFINITY;
    let maxP = Number.NEGATIVE_INFINITY;
    for (const c of viewSlice.slice) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
    }
    if (!Number.isFinite(minP) || !Number.isFinite(maxP)) {
      minP = currentPrice - 15;
      maxP = currentPrice + 15;
    }
    const pad = Math.max(2.2, (maxP - minP) * 0.14);
    const baseMin = minP - pad;
    const baseMax = maxP + pad;
    const mid = (baseMin + baseMax) / 2 + yOffset;
    const halfSpan = ((baseMax - baseMin) / 2) / Math.max(0.35, Math.min(3.5, yScale));
    return { min: mid - halfSpan, max: mid + halfSpan };
  }, [viewSlice.slice, currentPrice, yScale, yOffset]);

  const CHART_PAD = { top: 20, right: 78, bottom: 28, left: 10 };

  useEffect(() => {
    if (chartViewMode !== 'confluence') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const { width, height } = canvasSize;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const plotW = Math.max(50, width - CHART_PAD.left - CHART_PAD.right);
    const plotH = Math.max(50, height - CHART_PAD.top - CHART_PAD.bottom);

    const priceToY = (p: number) =>
      CHART_PAD.top + ((priceBounds.max - p) / Math.max(0.01, priceBounds.max - priceBounds.min)) * plotH;

    const n = viewSlice.slice.length;
    const stepX = plotW / Math.max(1, viewSlice.slotCount);
    const idxToX = (localIdx: number) => CHART_PAD.left + localIdx * stepX + stepX * 0.5;

    ctx.fillStyle = '#06090D';
    ctx.fillRect(0, 0, width, height);

    // 1. Vertical Killzone Shading (ASIA / LDN / US) behind candles
    ctx.save();
    ctx.beginPath();
    ctx.rect(CHART_PAD.left, CHART_PAD.top, plotW, plotH);
    ctx.clip();

    let prevSessionTag: string | null = null;
    for (let i = 0; i < n; i++) {
      const h = toMytDate(viewSlice.slice[i].time).getUTCHours();
      const kz = KILLZONE_DEFINITIONS.find((w) => h >= w.startHour && h < w.endHour);
      if (kz) {
        const xLeft = CHART_PAD.left + i * stepX;
        ctx.fillStyle =
          kz.shortTag === 'US'
            ? 'rgba(245, 158, 11, 0.065)'
            : kz.shortTag === 'LDN'
              ? 'rgba(0, 230, 118, 0.05)'
              : 'rgba(56, 189, 248, 0.045)';
        ctx.fillRect(xLeft, CHART_PAD.top, stepX + 0.5, plotH);

        if (prevSessionTag !== kz.shortTag) {
          ctx.fillStyle =
            kz.shortTag === 'US'
              ? 'rgba(251, 191, 36, 0.75)'
              : kz.shortTag === 'LDN'
                ? 'rgba(0, 230, 118, 0.7)'
                : 'rgba(56, 189, 248, 0.7)';
          ctx.font = '700 9.5px Inter, monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          ctx.fillText(kz.shortTag, xLeft + 3, CHART_PAD.top + plotH - 4);
        }
        prevSessionTag = kz.shortTag;
      } else {
        prevSessionTag = null;
      }
    }
    ctx.restore();

    // 2. Gridlines & Y-Axis Labels
    const gridRows = 6;
    ctx.font = '11px Inter, ui-monospace, SFMono-Regular, monospace';
    ctx.textBaseline = 'middle';
    for (let r = 0; r <= gridRows; r++) {
      const ratio = r / gridRows;
      const y = CHART_PAD.top + ratio * plotH;
      const priceVal = priceBounds.max - ratio * (priceBounds.max - priceBounds.min);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(CHART_PAD.left, y);
      ctx.lineTo(CHART_PAD.left + plotW, y);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.textAlign = 'left';
      ctx.fillText(priceVal.toFixed(2), CHART_PAD.left + plotW + 8, y);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(CHART_PAD.left, CHART_PAD.top, plotW, plotH);
    ctx.clip();

    // 3. H1 Confirmed BUY (Blue) & SELL (Red) Zones with SBR·S→R / RBS·R→S / SnR×N Labels
    for (const z of zones) {
      const yTop = priceToY(z.priceHigh);
      const yBot = priceToY(z.priceLow);
      const bandH = Math.max(4, yBot - yTop);
      if (yBot < CHART_PAD.top || yTop > CHART_PAD.top + plotH) continue;

      const isBuy = z.side === 'BUY';
      const isNearest = z.id === nearestBuyZone?.id || z.id === nearestSellZone?.id;

      ctx.fillStyle = isBuy
        ? isNearest
          ? 'rgba(37, 99, 235, 0.28)'
          : 'rgba(37, 99, 235, 0.17)'
        : isNearest
          ? 'rgba(220, 38, 38, 0.28)'
          : 'rgba(220, 38, 38, 0.17)';
      ctx.fillRect(CHART_PAD.left, yTop, plotW, bandH);

      ctx.strokeStyle = isBuy
        ? isNearest
          ? 'rgba(96, 165, 250, 0.95)'
          : 'rgba(96, 165, 250, 0.55)'
        : isNearest
          ? 'rgba(248, 113, 113, 0.95)'
          : 'rgba(248, 113, 113, 0.55)';
      ctx.lineWidth = isNearest ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(CHART_PAD.left, yTop);
      ctx.lineTo(CHART_PAD.left + plotW, yTop);
      ctx.moveTo(CHART_PAD.left, yBot);
      ctx.lineTo(CHART_PAD.left + plotW, yBot);
      ctx.stroke();

      const prefix = isNearest ? '◎ ' : '• ';
      const sideLabel = isBuy ? 'BUY ZONE' : 'SELL ZONE';
      const badgeText = `${prefix}${sideLabel}: ${z.priceLow.toFixed(2)}–${z.priceHigh.toFixed(2)} (${formatZoneBadgeLabel(z)})`;
      ctx.font = '600 9.5px Inter, monospace';
      const tw = ctx.measureText(badgeText).width;
      const bw = Math.min(plotW - 14, tw + 12);
      const bh = 16;
      const bx = CHART_PAD.left + 8;
      const by = Math.max(CHART_PAD.top + 2, Math.min(CHART_PAD.top + plotH - bh - 2, yTop + (bandH - bh) / 2));

      ctx.fillStyle = isBuy ? 'rgba(29, 78, 216, 0.92)' : 'rgba(153, 27, 27, 0.92)';
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 4);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, bx + 6, by + bh / 2);
    }

    // 5. BOS & CHoCH Structural Lines
    const firstVisTime = viewSlice.slice[0]?.time ?? 0;
    const lastVisTime = viewSlice.slice[n - 1]?.time ?? 0;

    for (const s of structures) {
      if (s.breakTime < firstVisTime || s.originTime > lastVisTime) continue;
      const y = priceToY(s.price);
      if (y < CHART_PAD.top || y > CHART_PAD.top + plotH) continue;

      let startLocal = viewSlice.slice.findIndex((c) => c.time >= s.originTime);
      let endLocal = viewSlice.slice.findIndex((c) => c.time >= s.breakTime);
      if (startLocal < 0) startLocal = 0;
      if (endLocal < 0) endLocal = n - 1;
      if (endLocal <= startLocal) endLocal = Math.min(n - 1, startLocal + 2);

      const x1 = idxToX(startLocal);
      const x2 = idxToX(endLocal);
      const isChoch = s.type === 'CHoCH';
      const strokeCol = isChoch ? '#00E676' : s.direction === 'BUY' ? '#34D399' : '#F87171';

      ctx.save();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = isChoch ? 1.5 : 1.15;
      ctx.setLineDash(isChoch ? [3, 2] : [5, 3]);
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      ctx.restore();

      const label = `${s.type} ${s.direction === 'BUY' ? '↑' : '↓'}`;
      ctx.font = '700 9.5px Inter, sans-serif';
      const lw = ctx.measureText(label).width + 10;
      const lx = Math.min(CHART_PAD.left + plotW - lw - 4, Math.max(CHART_PAD.left + 4, (x1 + x2) / 2 - lw / 2));
      const ly = s.direction === 'BUY' ? y - 16 : y + 4;

      ctx.fillStyle = isChoch
        ? 'rgba(0, 230, 118, 0.9)'
        : s.direction === 'BUY'
          ? 'rgba(5, 150, 105, 0.92)'
          : 'rgba(220, 38, 38, 0.92)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, 14, 3);
      ctx.fill();

      ctx.fillStyle = isChoch ? '#05070A' : '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + lw / 2, ly + 7);
    }

    // 6. Candlesticks
    const candleW = Math.max(3, Math.min(13, stepX * 0.66));
    for (let i = 0; i < n; i++) {
      const c = viewSlice.slice[i];
      const cx = idxToX(i);
      const isBull = c.close >= c.open;
      const color = isBull ? '#00E676' : '#F43F5E';

      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, yHigh);
      ctx.lineTo(cx, yLow);
      ctx.stroke();

      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
      ctx.fillStyle = color;
      ctx.fillRect(cx - candleW / 2, bodyTop, candleW, bodyH);
    }

    // 7. SBO (Orange Down Arrow) & RBO (Green Up Arrow) Breakout Labels
    for (const bm of breakouts) {
      const localIdx = bm.candleIndex - viewSlice.startIdx;
      if (localIdx < 0 || localIdx >= n) continue;
      const bar = viewSlice.slice[localIdx];
      const cx = idxToX(localIdx);
      const isRbo = bm.type === 'RBO';

      if (isRbo) {
        const arrowTop = priceToY(bar.low) + 6;
        if (arrowTop > CHART_PAD.top + plotH - 20) continue;
        // Green upward arrow
        ctx.fillStyle = '#00E676';
        ctx.beginPath();
        ctx.moveTo(cx, arrowTop);
        ctx.lineTo(cx - 5, arrowTop + 7);
        ctx.lineTo(cx - 2, arrowTop + 7);
        ctx.lineTo(cx - 2, arrowTop + 12);
        ctx.lineTo(cx + 2, arrowTop + 12);
        ctx.lineTo(cx + 2, arrowTop + 7);
        ctx.lineTo(cx + 5, arrowTop + 7);
        ctx.closePath();
        ctx.fill();

        ctx.font = '700 9.5px Inter, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('RBO', cx, arrowTop + 14);
      } else {
        const arrowBot = priceToY(bar.high) - 6;
        if (arrowBot < CHART_PAD.top + 20) continue;
        // Orange downward arrow
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(cx, arrowBot);
        ctx.lineTo(cx - 5, arrowBot - 7);
        ctx.lineTo(cx - 2, arrowBot - 7);
        ctx.lineTo(cx - 2, arrowBot - 12);
        ctx.lineTo(cx + 2, arrowBot - 12);
        ctx.lineTo(cx + 2, arrowBot - 7);
        ctx.lineTo(cx + 5, arrowBot - 7);
        ctx.closePath();
        ctx.fill();

        ctx.font = '700 9.5px Inter, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText('SBO', cx, arrowBot - 14);
      }
    }

    // 8. EMA 20 Overlay
    if (showEma && viewSlice.emaSlice.length === n) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = idxToX(i);
        const y = priceToY(viewSlice.emaSlice[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 9. Entry Labels
    for (const em of entryMarkers) {
      const localIdx = viewSlice.slice.findIndex((c) => Math.abs(c.time - em.time) <= TF_DURATION_MS[timeframe]);
      if (localIdx < 0) continue;
      const bar = viewSlice.slice[localIdx];
      const x = idxToX(localIdx);
      const isBuy = em.direction === 'BUY';
      const y = isBuy ? priceToY(bar.low) + 28 : priceToY(bar.high) - 28;

      const text = `${em.direction} ENTRY`;
      ctx.font = '700 9.5px Inter, sans-serif';
      const tw = ctx.measureText(text).width + 12;
      const bx = Math.min(CHART_PAD.left + plotW - tw - 4, Math.max(CHART_PAD.left + 4, x - tw / 2));
      const by = Math.max(CHART_PAD.top + 4, Math.min(CHART_PAD.top + plotH - 22, y - 9));

      ctx.fillStyle = isBuy ? '#2563EB' : '#DC2626';
      ctx.strokeStyle = isBuy ? '#93C5FD' : '#FCA5A5';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 17, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + tw / 2, by + 8.5);
    }

    // 10. Live Price Dashed Line
    const spotY = priceToY(currentPrice);
    if (spotY >= CHART_PAD.top && spotY <= CHART_PAD.top + plotH) {
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#00E676';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(CHART_PAD.left, spotY);
      ctx.lineTo(CHART_PAD.left + plotW, spotY);
      ctx.stroke();
      ctx.restore();
    }

    // 11. Crosshair
    if (hoverInfo) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hoverInfo.x, CHART_PAD.top);
      ctx.lineTo(hoverInfo.x, CHART_PAD.top + plotH);
      ctx.moveTo(CHART_PAD.left, hoverInfo.y);
      ctx.lineTo(CHART_PAD.left + plotW, hoverInfo.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // End clip

    // 12. Right-Axis Price Tags for Nearest BUY & SELL Zones + Live Spot
    const drawRightTag = (priceVal: number, bg: string, fg: string) => {
      const y = priceToY(priceVal);
      if (y < CHART_PAD.top || y > CHART_PAD.top + plotH) return;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(CHART_PAD.left + plotW + 3, y - 9, 70, 18, 3);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.font = '700 10px Inter, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(priceVal.toFixed(2), CHART_PAD.left + plotW + 38, y);
    };

    if (nearestSellZone) {
      drawRightTag(nearestSellZone.priceHigh, '#DC2626', '#FFFFFF');
      drawRightTag(nearestSellZone.priceLow, '#991B1B', '#FFFFFF');
    }
    if (nearestBuyZone) {
      drawRightTag(nearestBuyZone.priceHigh, '#2563EB', '#FFFFFF');
      drawRightTag(nearestBuyZone.priceLow, '#1E40AF', '#FFFFFF');
    }
    drawRightTag(currentPrice, '#00E676', '#05070A');

    // 13. X-Axis MYT Timestamps
    const tickInterval = Math.max(1, Math.floor(n / 6));
    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px Inter, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i < n; i += tickInterval) {
      const c = viewSlice.slice[i];
      const x = idxToX(i);
      ctx.fillText(formatMytAxisTime(c.time, timeframe), x, CHART_PAD.top + plotH + 8);
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CHART_PAD.left + plotW, CHART_PAD.top);
    ctx.lineTo(CHART_PAD.left + plotW, CHART_PAD.top + plotH);
    ctx.moveTo(CHART_PAD.left, CHART_PAD.top + plotH);
    ctx.lineTo(CHART_PAD.left + plotW, CHART_PAD.top + plotH);
    ctx.stroke();
  }, [
    chartViewMode,
    canvasSize,
    viewSlice,
    priceBounds,
    zones,
    nearestBuyZone,
    nearestSellZone,
    structures,
    breakouts,
    entryMarkers,
    currentPrice,
    showEma,
    hoverInfo,
    timeframe,
  ]);

  // Non-passive native wheel listener so mouse scroll zooms/pans the chart without scrolling the page
  useEffect(() => {
    if (chartViewMode !== 'confluence') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const horizontalScroll = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (horizontalScroll) {
        const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const step = rawDelta > 0 ? -3 : 3;
        setRightOffset((prev) => {
          const minOffset = -Math.floor(visibleCount * 0.65);
          const maxOffset = Math.max(0, candles.length - Math.max(6, Math.floor(visibleCount * 0.35)));
          return Math.min(maxOffset, Math.max(minOffset, prev + step));
        });
      } else {
        const step = Math.max(2, Math.round(visibleCount * 0.12));
        const delta = e.deltaY > 0 ? step : -step;
        setVisibleCount((prev) => Math.min(140, Math.max(14, prev + delta)));
      }
    };
    canvas.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onNativeWheel);
  }, [chartViewMode, candles.length, visibleCount]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const plotW = Math.max(50, canvasSize.width - CHART_PAD.left - CHART_PAD.right);
      const plotH = Math.max(50, canvasSize.height - CHART_PAD.top - CHART_PAD.bottom);

      if (dragRef.current.active) {
        if (dragRef.current.mode === 'yscale') {
          const dy = y - dragRef.current.startY;
          const factor = Math.exp(-dy * 0.008);
          setYScale(Math.max(0.35, Math.min(3.5, dragRef.current.startYScale * factor)));
        } else {
          const dx = x - dragRef.current.startX;
          const dy = y - dragRef.current.startY;
          const barsDelta = Math.round((dx / plotW) * visibleCount);
          const minOffset = -Math.floor(visibleCount * 0.65);
          const maxOffset = Math.max(0, candles.length - Math.max(6, Math.floor(visibleCount * 0.35)));
          setRightOffset(Math.min(maxOffset, Math.max(minOffset, dragRef.current.startOffset + barsDelta)));
          const priceSpan = Math.max(1, priceBounds.max - priceBounds.min);
          const priceDelta = (dy / plotH) * priceSpan;
          setYOffset(dragRef.current.startYOffset + priceDelta);
        }
        return;
      }

      if (x >= CHART_PAD.left + plotW) {
        setCursorStyle('ns-resize');
        setHoverInfo(null);
        return;
      }

      setCursorStyle('crosshair');

      if (
        x < CHART_PAD.left ||
        x > CHART_PAD.left + plotW ||
        y < CHART_PAD.top ||
        y > CHART_PAD.top + plotH ||
        viewSlice.slice.length === 0
      ) {
        setHoverInfo(null);
        return;
      }

      const ratioX = (x - CHART_PAD.left) / plotW;
      const rawIdx = Math.floor(ratioX * viewSlice.slotCount);
      const localIdx = Math.min(viewSlice.slice.length - 1, Math.max(0, rawIdx));
      const ratioY = (y - CHART_PAD.top) / plotH;
      const priceAtCursor = roundPrice(priceBounds.max - ratioY * (priceBounds.max - priceBounds.min));

      setHoverInfo({
        x,
        y,
        candle: viewSlice.slice[localIdx],
        priceAtCursor,
      });
    },
    [canvasSize, candles.length, priceBounds, viewSlice.slice, visibleCount]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const plotW = Math.max(50, canvasSize.width - CHART_PAD.left - CHART_PAD.right);
    const isPriceAxis = x >= CHART_PAD.left + plotW;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unsupported
    }
    dragRef.current = {
      active: true,
      mode: isPriceAxis ? 'yscale' : 'pan',
      startX: x,
      startY: y,
      startOffset: rightOffset,
      startYScale: yScale,
      startYOffset: yOffset,
    };
    setCursorStyle(isPriceAxis ? 'ns-resize' : 'grabbing');
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.active = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    setCursorStyle('crosshair');
  };

  const handleDoubleClick = () => {
    setVisibleCount(56);
    setRightOffset(-8);
    setYScale(1);
    setYOffset(0);
  };

  const timeframes: ChartTimeframe[] = ['M5', 'M15', 'M30', 'H1'];
  const tvIframeSrc = `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(
    'PEPPERSTONE:XAUUSD'
  )}&interval=${TV_INTERVAL_MAP[timeframe]}&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=06090d&theme=dark&style=1&timezone=Asia%2FKuala_Lumpur&withdateranges=1&hideideas=1&locale=en`;

  return (
    <div className="bg-[#0B0F14] border border-[#1B2430] rounded-xl overflow-hidden flex flex-col">
      {/* Chart Toolbar */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-[#1B2430] flex flex-wrap items-center justify-between gap-2 bg-[#080B0F]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-lg bg-[#05070A] border border-[#1B2430]">
            <button
              type="button"
              onClick={() => onChartViewModeChange('confluence')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                chartViewMode === 'confluence'
                  ? 'bg-[#00E676] text-[#05070A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              SnR Zones
            </button>
            <button
              type="button"
              onClick={() => onChartViewModeChange('tradingview')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                chartViewMode === 'tradingview'
                  ? 'bg-[#00E676] text-[#05070A]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              TradingView
            </button>
          </div>

          <div className="h-4 w-px bg-[#1E293B] hidden sm:block" />

          <div className="flex items-center gap-1">
            {timeframes.map((tf) => {
              const active = timeframe === tf;
              return (
                <button
                  key={tf}
                  type="button"
                  onClick={() => onTimeframeChange(tf)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#00E676] text-[#05070A] shadow-[0_0_12px_rgba(0,230,118,0.35)]'
                      : 'bg-[#121821] text-slate-300 hover:bg-[#1B2430] hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              );
            })}
          </div>
        </div>

        {chartViewMode === 'confluence' ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={onToggleEma}
              className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                showEma
                  ? 'bg-sky-500/15 border-sky-400/50 text-sky-300'
                  : 'bg-[#121821] border-[#1E293B] text-slate-400 hover:text-white'
              }`}
            >
              EMA 20
            </button>
            <div className="h-4 w-px bg-[#1E293B] mx-0.5 hidden sm:block" />

            <button
              type="button"
              onClick={() => setVisibleCount((v) => Math.max(14, v - 10))}
              title="Zum Masuk"
              className="p-1.5 rounded-md bg-[#121821] text-slate-300 hover:bg-[#1B2430] hover:text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount((v) => Math.min(140, v + 10))}
              title="Zum Keluar"
              className="p-1.5 rounded-md bg-[#121821] text-slate-300 hover:bg-[#1B2430] hover:text-white cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setVisibleCount(56);
                setRightOffset(-8);
                setYScale(1);
                setYOffset(0);
              }}
              title="Set Semula Paparan"
              className="p-1.5 rounded-md bg-[#121821] text-slate-300 hover:bg-[#1B2430] hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#00E676]/10 text-[#00E676] border border-[#00E676]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
            PEPPERSTONE:XAUUSD · {timeframe}
          </span>
        )}
      </div>

      {/* Legend Strip */}
      <div className="px-3 sm:px-4 py-1.5 border-b border-[#151D27] bg-[#070A0E] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        {chartViewMode === 'confluence' ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600/70 border border-blue-400" />
                BUY (SnR / RBS)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-red-600/70 border border-red-400" />
                SELL (SnR / SBR)
              </span>
              <span className="inline-flex items-center gap-1 text-[#00E676] font-mono font-bold">
                ↑ RBO
              </span>
              <span className="inline-flex items-center gap-1 text-orange-400 font-mono font-bold">
                ↓ SBO
              </span>
              <span className="inline-flex items-center gap-1 text-slate-300 font-mono">
                CHoCH / BOS
              </span>
            </div>
            <span className="text-[10px] text-slate-500">{lang === 'en' ? 'Mouse wheel to zoom · Drag chart to pan · Drag right price axis to scale' : 'Skrol tetikus untuk zum · Seret carta untuk pan · Seret paksi harga tepi untuk skala'}</span>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between w-full gap-2">
            <span>{lang === 'en' ? 'TradingView Live Chart (MYT) synced with the confluence engine timeframe.' : 'Carta TradingView Live (MYT) disegerakkan dengan timeframe enjin konfluens.'}</span>
            <span className="text-[10px] text-[#00E676]">{lang === 'en' ? 'Switch to "SnR Zones" for H1 zones, SBO/RBO & CHoCH' : 'Tukar ke "SnR Zones" untuk zon H1, SBO/RBO & CHoCH'}</span>
          </div>
        )}
      </div>

      {/* Canvas or TradingView */}
      {chartViewMode === 'confluence' ? (
        <div ref={containerRef} className="relative w-full h-[360px] sm:h-[430px] lg:h-[480px] select-none">
          <canvas
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            onPointerLeave={() => {
              if (!dragRef.current.active) {
                setHoverInfo(null);
                setCursorStyle('crosshair');
              }
            }}
            style={{ cursor: cursorStyle }}
            className="w-full h-full block touch-none"
          />

          {hoverInfo && (
            <div className="pointer-events-none absolute top-2.5 left-3 bg-[#0B0F14]/95 border border-[#243142] rounded-lg px-3 py-2 text-[11px] shadow-xl backdrop-blur-sm">
              <div className="text-slate-400 font-mono mb-1">{formatMytShort(hoverInfo.candle.time)} MYT</div>
              <div className="grid grid-cols-4 gap-2.5 font-mono">
                <div>
                  <span className="text-slate-500 mr-1">O</span>
                  <span className="text-white">{hoverInfo.candle.open.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-500 mr-1">H</span>
                  <span className="text-[#00E676]">{hoverInfo.candle.high.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-500 mr-1">L</span>
                  <span className="text-rose-400">{hoverInfo.candle.low.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-500 mr-1">C</span>
                  <span className="text-white font-semibold">{hoverInfo.candle.close.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full h-[380px] sm:h-[440px] lg:h-[490px] bg-[#06090D]">
          <iframe
            title="TradingView Live XAU/USD"
            src={tvIframeSrc}
            className="w-full h-full border-0"
            loading="lazy"
          />
        </div>
      )}

      {/* Nearest SELL & BUY Zone Distance + Killzone Footer Strip */}
      <div className="px-3 sm:px-4 py-2 border-t border-[#18202B] bg-[#080B0F] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex flex-wrap items-center gap-3">
          {nearestSellZone && (
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-red-400 font-semibold">Sell zone:</span>
              <span>
                {nearestSellZone.priceLow.toFixed(2)}–{nearestSellZone.priceHigh.toFixed(2)}
              </span>
              <span className="text-slate-400">({distanceToSellZonePips.toFixed(1)} pips)</span>
            </span>
          )}
          {nearestBuyZone && (
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-blue-400 font-semibold">Buy zone:</span>
              <span>
                {nearestBuyZone.priceLow.toFixed(2)}–{nearestBuyZone.priceHigh.toFixed(2)}
              </span>
              <span className="text-slate-400">({distanceToBuyZonePips.toFixed(1)} pips)</span>
            </span>
          )}
        </div>
        <div className="text-[10.5px] text-slate-400">
          {activeKillzone
            ? lang === 'en'
              ? `${activeKillzone.name} Killzone active (${activeKillzone.label})`
              : `Killzone ${activeKillzone.name} aktif (${activeKillzone.label})`
            : lang === 'en'
              ? 'Outside trading hours (Asia 08–11 · London 15–18 · NY 21–00 MYT)'
              : 'Luar waktu Killzone (Asia 08–11 · London 15–18 · NY 21–00 MYT)'}{' '}
          · {formatMytFull(updatedAtMs).split(', ')[1]}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const demoFeedRef = useRef<IPriceFeedProvider | null>(null);
  if (!demoFeedRef.current) {
    demoFeedRef.current = new DemoXauPriceFeed(20261210);
  }

  const [feedMode, setFeedMode] = useState<FeedMode>('live_binance');
  const [feedLoading, setFeedLoading] = useState<boolean>(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<FeedSnapshot>(() => demoFeedRef.current!.getSnapshot());
  const [config, setConfig] = useState<EngineConfig>(() => ({
    ...DEFAULT_CONFIG,
    brokerOffsetUsd: Number(safeStorageGet('xau_cd_broker_offset', '0')) || 0,
  }));
  const [timeframe, setTimeframe] = useState<ChartTimeframe>('M15');
  const [selectedMtfDetail, setSelectedMtfDetail] = useState<TrendTimeframe | null>('M5');
  const [chartViewMode, setChartViewMode] = useState<ChartViewMode>('confluence');
  const [isAutoLive, setIsAutoLive] = useState<boolean>(true);
  const [showEma, setShowEma] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showAlerts, setShowAlerts] = useState<boolean>(false);
  const [soundAlertsEnabled, setSoundAlertsEnabled] = useState<boolean>(
    () => safeStorageGet('xau_cd_alert_sound', '1') !== '0'
  );
  const [browserNotifEnabled, setBrowserNotifEnabled] = useState<boolean>(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      return safeStorageGet('xau_cd_push_enabled', '1') !== '0';
    }
    return false;
  });
  const [browserNotifNote, setBrowserNotifNote] = useState<string | null>(null);
  const [vapidPublicKey, setVapidPublicKey] = useState<string>(
    () =>
      safeStorageGet('xau_cd_vapid_pub', '') ||
      'BHead8rsh7z5lR0e2y8tl31n9ws6L8gRdnEydYRSnq68A-P7eOcioCG9EGx_IMZmuKaZS7O9yxKs4PpONfs3Ukk'
  );
  const [pushSubJson, setPushSubJson] = useState<string>(() =>
    safeStorageGet('xau_cd_push_sub', '')
  );
  const [pushSubStatus, setPushSubStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pushSubscribing, setPushSubscribing] = useState<boolean>(false);
  const [alertPriceInput, setAlertPriceInput] = useState<string>('');
  const [alertCondition, setAlertCondition] = useState<'above' | 'below'>('above');
  const [priceAlerts, setPriceAlerts] = useState<PriceAlertRule[]>(() => {
    try {
      const raw = safeStorageGet('xau_cd_price_alerts', '[]');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [alertLog, setAlertLog] = useState<AlertLogItem[]>([]);
  const prevSignalStatusRef = useRef<SignalStatus>('WAIT');
  const [lang, setLang] = useState<UiLang>(() =>
    safeStorageGet('xau_cd_lang', 'bm') === 'en' ? 'en' : 'bm'
  );
  const [activeTab, setActiveTab] = useState<MainTab>('live');
  const [activeTopTab, setActiveTopTab] = useState<TopTabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [monthlyGoalUsd, setMonthlyGoalUsd] = useState<number>(() => {
    const v = Number(safeStorageGet('xau_cd_monthly_goal', '3000'));
    return Number.isFinite(v) && v > 0 ? v : 3000;
  });

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTopSmooth = useCallback(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  }, []);

  const handleSelectSidebarTab = useCallback(
    (id: MainTab) => {
      setActiveTab(id);
      const meta = SIDEBAR_NAV_ITEMS.find((x) => x.id === id);
      if (meta) setActiveTopTab(meta.topGroup);
      setMobileMenuOpen(false);
      scrollToTopSmooth();
    },
    [scrollToTopSmooth]
  );

  const handleSelectTopTab = useCallback(
    (top: TopTabId) => {
      setActiveTopTab(top);
      setActiveTab(top === 'dashboard' ? 'live' : 'history');
      scrollToTopSmooth();
    },
    [scrollToTopSmooth]
  );
  const [selectedNewsId, setSelectedNewsId] = useState<string>('n1');
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);
  const [selectedSignal, setSelectedSignal] = useState<SignalRecord | null>(null);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<{
    prompt: () => Promise<void>;
  } | null>(null);

  // Personal P&L Calendar State (saved locally per device)
  const [pnlEntries, setPnlEntries] = useState<Record<string, PersonalPnlEntry>>(() => {
    try {
      const raw = safeStorageGet('xau_cd_personal_pnl', '{}');
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [pnlCalYear, setPnlCalYear] = useState<number>(() => toMytDate(Date.now()).getUTCFullYear());
  const [pnlCalMonth, setPnlCalMonth] = useState<number>(() => toMytDate(Date.now()).getUTCMonth());
  const [selectedPnlDate, setSelectedPnlDate] = useState<string>(() => {
    const d = toMytDate(Date.now());
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  });
  const [pnlUsdInput, setPnlUsdInput] = useState<string>('');
  const [pnlPipsInput, setPnlPipsInput] = useState<string>('');
  const [pnlTradesInput, setPnlTradesInput] = useState<string>('1');
  const [pnlNoteInput, setPnlNoteInput] = useState<string>('');
  const [lotCapitalInput, setLotCapitalInput] = useState<string>('1000');
  const [lotRiskTier, setLotRiskTier] = useState<RiskTierId>('medium');
  const [lotSlPips, setLotSlPips] = useState<number>(30);
  const [periodFilter, setPeriodFilter] = useState<HistoryPeriodFilter>('Semua');
  const [directionFilter, setDirectionFilter] = useState<'Semua' | SignalDirection>('Semua');

  const handleLangChange = useCallback((next: UiLang) => {
    setLang(next);
    safeStorageSet('xau_cd_lang', next);
  }, []);

  const t = UI_COPY[lang];
  const [signalHistory, setSignalHistory] = useState<SignalRecord[]>(() => createInitialDemoSignals());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Local Password Lock State
  const [passHash, setPassHash] = useState<string>(() => safeStorageGet('xau_cd_passhash', ''));
  const [isLocked, setIsLocked] = useState<boolean>(() => Boolean(safeStorageGet('xau_cd_passhash', '')));
  const [unlockInput, setUnlockInput] = useState<string>('');
  const [unlockError, setUnlockError] = useState<boolean>(false);
  const [newPassInput, setNewPassInput] = useState<string>('');
  const [confirmPassInput, setConfirmPassInput] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const dispatchAlert = useCallback(
    (kind: 'BUY' | 'SELL' | 'PRICE' | 'TEST', title: string, body: string) => {
      const entry: AlertLogItem = {
        id: `ALT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        kind,
        title,
        body,
        timestampMs: Date.now(),
      };
      setAlertLog((prev) => [entry, ...prev].slice(0, 20));
      setToastMsg(`${title} · ${body}`);
      if (soundAlertsEnabled) {
        playAlertChime(kind);
      }
      if (browserNotifEnabled && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const showViaSw = async () => {
          try {
            if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
              const reg = await navigator.serviceWorker.getRegistration();
              if (reg && typeof reg.showNotification === 'function') {
                await reg.showNotification(title, {
                  body,
                  icon: './icon-192.png',
                  badge: './icon-192.png',
                  tag: `xau-${kind.toLowerCase()}`,
                });
                return;
              }
            }
            new Notification(title, { body, icon: './icon-192.png' });
          } catch {
            try {
              new Notification(title, { body });
            } catch {
              // Ignore browser notification errors in restricted contexts
            }
          }
        };
        void showViaSw();
      }
    },
    [soundAlertsEnabled, browserNotifEnabled]
  );


  const handleToggleSoundAlerts = useCallback(() => {
    setSoundAlertsEnabled((prev) => {
      const next = !prev;
      safeStorageSet('xau_cd_alert_sound', next ? '1' : '0');
      if (next) playAlertChime('TEST');
      return next;
    });
  }, []);

  const handleToggleBrowserNotif = useCallback(async () => {
    if (browserNotifEnabled) {
      setBrowserNotifEnabled(false);
      safeStorageSet('xau_cd_push_enabled', '0');
      setBrowserNotifNote(null);
      return;
    }
    try {
      if (typeof Notification === 'undefined') {
        setBrowserNotifNote(
          lang === 'en'
            ? 'Browser push is unavailable here — Sound & In-App Alerts remain active.'
            : 'Notifikasi pelayar tidak disokong di sini — Amaran Bunyi & Dalam Aplikasi kekal aktif.'
        );
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setBrowserNotifEnabled(true);
        safeStorageSet('xau_cd_push_enabled', '1');
        setBrowserNotifNote(null);
        showToast(lang === 'en' ? 'App Push Notifications enabled' : 'Notifikasi Push Aplikasi diaktifkan');
      } else {
        setBrowserNotifEnabled(false);
        setBrowserNotifNote(
          lang === 'en'
            ? 'Browser blocked push permission — Sound & In-App Alerts are still active.'
            : 'Pelayar menyekat kebenaran notifikasi — Amaran Bunyi & Dalam Aplikasi masih aktif.'
        );
      }
    } catch {
      setBrowserNotifEnabled(false);
      setBrowserNotifNote(
        lang === 'en'
          ? 'Browser push blocked in this environment — Sound & In-App Alerts work automatically.'
          : 'Notifikasi pelayar disekat dalam persekitaran ini — Amaran Bunyi & Dalam Aplikasi tetap berfungsi.'
      );
    }
  }, [browserNotifEnabled, lang, showToast]);

  const handleAddPriceAlert = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const target = Number(alertPriceInput);
      if (!Number.isFinite(target) || target <= 0) return;
      const rule: PriceAlertRule = {
        id: `PA-${Date.now()}`,
        targetPrice: roundPrice(target),
        condition: alertCondition,
        note: `${alertCondition === 'above' ? '≥' : '≤'} ${target.toFixed(2)}`,
        triggered: false,
        createdAtMs: Date.now(),
      };
      setPriceAlerts((prev) => {
        const next = [rule, ...prev].slice(0, 15);
        safeStorageSet('xau_cd_price_alerts', JSON.stringify(next));
        return next;
      });
      setAlertPriceInput('');
      showToast(
        lang === 'en'
          ? `Price alert set: XAU/USD ${rule.note}`
          : `Amaran harga ditetapkan: XAU/USD ${rule.note}`
      );
    },
    [alertPriceInput, alertCondition, lang, showToast]
  );

  const handleDeletePriceAlert = useCallback((id: string) => {
    setPriceAlerts((prev) => {
      const next = prev.filter((r) => r.id !== id);
      safeStorageSet('xau_cd_price_alerts', JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleSelectPnlDate = useCallback(
    (dateKey: string) => {
      setSelectedPnlDate(dateKey);
      const existing = pnlEntries[dateKey];
      if (existing) {
        setPnlUsdInput(String(existing.pnlUsd));
        setPnlPipsInput(String(existing.pips));
        setPnlTradesInput(String(existing.trades));
        setPnlNoteInput(existing.note);
      } else {
        setPnlUsdInput('');
        setPnlPipsInput('');
        setPnlTradesInput('1');
        setPnlNoteInput('');
      }
    },
    [pnlEntries]
  );

  const handleSavePnlEntry = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const usd = Number(pnlUsdInput);
      const pips = Number(pnlPipsInput || '0');
      const trades = Math.max(1, Math.round(Number(pnlTradesInput || '1')));
      if (!Number.isFinite(usd)) return;
      const entry: PersonalPnlEntry = {
        dateKey: selectedPnlDate,
        pnlUsd: roundPrice(usd),
        pips: Number.isFinite(pips) ? Math.round(pips * 10) / 10 : 0,
        trades,
        note: pnlNoteInput.trim(),
      };
      setPnlEntries((prev) => {
        const next = { ...prev, [selectedPnlDate]: entry };
        safeStorageSet('xau_cd_personal_pnl', JSON.stringify(next));
        return next;
      });
      showToast(
        lang === 'en'
          ? `Saved P&L for ${selectedPnlDate}: ${usd >= 0 ? '+' : ''}$${usd.toFixed(2)}`
          : `Rekod P&L disimpan (${selectedPnlDate}): ${usd >= 0 ? '+' : ''}$${usd.toFixed(2)}`
      );
    },
    [pnlUsdInput, pnlPipsInput, pnlTradesInput, pnlNoteInput, selectedPnlDate, lang, showToast]
  );

  const handleDeletePnlEntry = useCallback(
    (dateKey: string) => {
      setPnlEntries((prev) => {
        const next = { ...prev };
        delete next[dateKey];
        safeStorageSet('xau_cd_personal_pnl', JSON.stringify(next));
        return next;
      });
      setPnlUsdInput('');
      setPnlPipsInput('');
      setPnlTradesInput('1');
      setPnlNoteInput('');
    },
    []
  );

  const handleImportSignalsToPnl = useCallback(() => {
    const next: Record<string, PersonalPnlEntry> = { ...pnlEntries };
    for (const s of signalHistory) {
      const d = toMytDate(s.timestampMs);
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      const cur = next[key] ?? { dateKey: key, pnlUsd: 0, pips: 0, trades: 0, note: 'Imported from Signal History' };
      const usdDelta = roundPrice(s.pips * 1.0); // 0.10 lot = $1/pip
      next[key] = {
        ...cur,
        pnlUsd: roundPrice(cur.pnlUsd + usdDelta),
        pips: Math.round((cur.pips + s.pips) * 10) / 10,
        trades: cur.trades + 1,
      };
    }
    setPnlEntries(next);
    safeStorageSet('xau_cd_personal_pnl', JSON.stringify(next));
    showToast(
      lang === 'en'
        ? 'Imported signal records into Personal P&L Calendar (0.10 lot basis).'
        : 'Rekod isyarat diimport ke Kalendar P&L (anggaran 0.10 lot).'
    );
  }, [pnlEntries, signalHistory, lang, showToast]);

  const pnlMonthStats = useMemo(() => {
    const prefix = `${pnlCalYear}-${String(pnlCalMonth + 1).padStart(2, '0')}-`;
    let netUsd = 0;
    let netPips = 0;
    let winDays = 0;
    let lossDays = 0;
    let totalTrades = 0;
    for (const entry of Object.values(pnlEntries)) {
      if (!entry.dateKey.startsWith(prefix)) continue;
      netUsd += entry.pnlUsd;
      netPips += entry.pips;
      totalTrades += entry.trades;
      if (entry.pnlUsd > 0) winDays += 1;
      else if (entry.pnlUsd < 0) lossDays += 1;
    }
    return {
      netUsd: roundPrice(netUsd),
      netPips: Math.round(netPips * 10) / 10,
      winDays,
      lossDays,
      totalTrades,
    };
  }, [pnlEntries, pnlCalYear, pnlCalMonth]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const refreshLiveBinance = useCallback(
    async (manual = false) => {
      setFeedLoading(true);
      try {
        const liveSnap = await fetchLiveBinanceSnapshot(config.brokerOffsetUsd);
        setSnapshot(liveSnap);
        setFeedError(null);
        if (manual) {
          showToast(`Data Live Binance PAXGUSDT dikemas kini (${liveSnap.lastPrice.toFixed(2)})`);
        }
      } catch {
        setFeedError('Gagal menghubungi Binance API — menggunakan data DEMO sebagai sandaran.');
        setSnapshot(demoFeedRef.current!.getSnapshot());
        if (manual) {
          showToast('Tidak dapat mencapai Binance API. Paparan beralih ke data DEMO.');
        }
      } finally {
        setFeedLoading(false);
      }
    },
    [config.brokerOffsetUsd, showToast]
  );

  useEffect(() => {
    if (feedMode === 'live_binance') {
      refreshLiveBinance(false);
    } else {
      setFeedError(null);
      setFeedLoading(false);
      setSnapshot(demoFeedRef.current!.getSnapshot());
    }
  }, [feedMode, refreshLiveBinance]);

  useEffect(() => {
    if (!isAutoLive) return;

    if (feedMode === 'live_binance') {
      const tickId = setInterval(async () => {
        const liveP = await fetchLiveBinanceTick(snapshot.basisOffsetUsd);
        if (liveP === null) return;
        setSnapshot((prev) => {
          if (prev.isDemo) return prev;
          const updatedByTf = { ...prev.candlesByTf };
          (['M5', 'M15', 'M30', 'H1', 'H4'] as TrendTimeframe[]).forEach((tf) => {
            const arr = prev.candlesByTf[tf];
            if (arr.length > 0) {
              const last = arr[arr.length - 1];
              const nextLast: Candle = {
                ...last,
                close: liveP,
                high: Math.max(last.high, liveP),
                low: Math.min(last.low, liveP),
              };
              updatedByTf[tf] = [...arr.slice(0, -1), nextLast];
            }
          });
          return {
            ...prev,
            lastPrice: liveP,
            bid: roundPrice(liveP - 0.15),
            ask: roundPrice(liveP + 0.15),
            updatedAtMs: Date.now(),
            candlesByTf: updatedByTf,
          };
        });
      }, 3000);

      const candleRefreshId = setInterval(() => {
        refreshLiveBinance(false);
      }, 30000);

      return () => {
        clearInterval(tickId);
        clearInterval(candleRefreshId);
      };
    }

    const demoId = setInterval(() => {
      if (demoFeedRef.current) {
        setSnapshot(demoFeedRef.current.stepTick());
      }
    }, 1500);
    return () => clearInterval(demoId);
  }, [isAutoLive, feedMode, snapshot.basisOffsetUsd, refreshLiveBinance]);

  // Run Signal Engine
  const mtfTrends = useMemo(() => computeMTFTrends(snapshot.candlesByTf), [snapshot.candlesByTf]);
  const h1Zones = useMemo(
    () => detectH1Zones(snapshot.candlesByTf.H1, snapshot.lastPrice, config, snapshot.candlesByTf.M15),
    [snapshot.candlesByTf.H1, snapshot.candlesByTf.M15, snapshot.lastPrice, config]
  );

  const activeTfCandles = snapshot.candlesByTf[timeframe];
  const chartStructures = useMemo(() => detectMarketStructure(activeTfCandles), [activeTfCandles]);
  const chartBreakouts = useMemo(() => detectBreakoutMarkers(activeTfCandles), [activeTfCandles]);
  const m15Structures = useMemo(
    () => detectMarketStructure(snapshot.candlesByTf.M15),
    [snapshot.candlesByTf.M15]
  );

  const aiState = useMemo(
    () =>
      evaluateM15Confluence(
        snapshot.candlesByTf,
        h1Zones,
        m15Structures,
        mtfTrends,
        config,
        snapshot.updatedAtMs
      ),
    [snapshot.candlesByTf, h1Zones, m15Structures, mtfTrends, config, snapshot.updatedAtMs]
  );

  const tradeLevels = useMemo(
    () => computeTradeLevels(aiState, snapshot.lastPrice, config),
    [aiState, snapshot.lastPrice, config]
  );

  const killzoneInfo = useMemo(() => getKillzoneStatus(snapshot.updatedAtMs), [snapshot.updatedAtMs]);

  const entryMarkers = useMemo<ChartEntryMarker[]>(() => {
    const markers: ChartEntryMarker[] = signalHistory.slice(0, 6).map((s) => ({
      id: s.id,
      time: s.timestampMs,
      price: s.entryPrice,
      direction: s.direction,
      label: `${s.direction} ENTRY`,
      score: s.confluenceScore,
    }));

    if (aiState.status !== 'WAIT') {
      const alreadyHas = markers.some((m) => Math.abs(m.time - aiState.m15CloseTime) < 15 * 60 * 1000);
      if (!alreadyHas) {
        markers.unshift({
          id: 'LIVE-ENTRY',
          time: aiState.m15CloseTime,
          price: aiState.m15ClosePrice,
          direction: aiState.status,
          label: `${aiState.status} ENTRY`,
          score: aiState.confluenceScore,
        });
      }
    }
    return markers;
  }, [signalHistory, aiState]);

  const handleStepM15Close = useCallback(() => {
    if (feedMode === 'live_binance') {
      refreshLiveBinance(true);
      return;
    }
    if (!demoFeedRef.current) return;
    const nextSnap = demoFeedRef.current.stepM15CandleClose();
    setSnapshot(nextSnap);

    const nextMtf = computeMTFTrends(nextSnap.candlesByTf);
    const nextZones = detectH1Zones(nextSnap.candlesByTf.H1, nextSnap.lastPrice, config, nextSnap.candlesByTf.M15);
    const nextM15Struct = detectMarketStructure(nextSnap.candlesByTf.M15);
    const nextAi = evaluateM15Confluence(
      nextSnap.candlesByTf,
      nextZones,
      nextM15Struct,
      nextMtf,
      config,
      nextSnap.updatedAtMs
    );

    if (nextAi.status !== 'WAIT') {
      const kz = getKillzoneStatus(nextSnap.updatedAtMs).activeWindow;
      const outcomes: Array<{ outcome: SignalOutcome; pips: number }> = [
        { outcome: 'TP1 Hit', pips: config.tp1Pips },
        { outcome: 'TP2 Hit', pips: config.tp2Pips },
        { outcome: 'TP3 Hit', pips: config.tp3Pips },
        { outcome: 'Breakeven', pips: 0 },
        { outcome: 'Stop Loss', pips: -config.slPips },
      ];
      const idx = nextAi.confluenceScore >= 80 ? 1 : nextAi.confluenceScore >= 70 ? 0 : 3;
      const picked = outcomes[idx];
      const latestStruct = nextM15Struct[nextM15Struct.length - 1];

      const newRec: SignalRecord = {
        id: `SIG-LIVE-${String(signalHistory.length + 1).padStart(3, '0')}`,
        direction: nextAi.status,
        timestampMs: nextSnap.updatedAtMs,
        entryPrice: nextSnap.lastPrice,
        zoneLabel: nextAi.nearestZone?.type ?? (nextAi.status === 'BUY' ? 'RBS' : 'SBR'),
        structureLabel: latestStruct?.type ?? 'BOS',
        confluenceScore: nextAi.confluenceScore,
        outcome: picked.outcome,
        pips: picked.pips,
        session: kz ? (kz.name as SignalRecord['session']) : 'Off-Session',
      };
      setSignalHistory((prev) => [newRec, ...prev]);
      showToast(`Isyarat ${nextAi.status} dijana pada tutup lilin M15 (${nextSnap.lastPrice.toFixed(2)})`);
    } else {
      showToast(`Lilin M15 ditutup @ ${nextSnap.lastPrice.toFixed(2)} — Status: WAIT (Skor ${nextAi.confluenceScore})`);
    }
  }, [feedMode, refreshLiveBinance, config, signalHistory.length, showToast]);

  const handleResetDefaults = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    safeStorageSet('xau_cd_broker_offset', '0');
    if (feedMode === 'demo' && demoFeedRef.current) {
      setSnapshot(demoFeedRef.current.reset());
    }
    setSignalHistory(createInitialDemoSignals());
    showToast('Tetapan lalai telah ditetapkan semula');
  }, [feedMode, showToast]);

  const handleSetPassword = () => {
    if (newPassInput.length < 4) {
      showToast('Kata laluan mestilah sekurang-kurangnya 4 aksara.');
      return;
    }
    if (newPassInput !== confirmPassInput) {
      showToast('Pengesahan kata laluan tidak sepadan.');
      return;
    }
    const hashed = hashPassword(newPassInput);
    setPassHash(hashed);
    safeStorageSet('xau_cd_passhash', hashed);
    setNewPassInput('');
    setConfirmPassInput('');
    showToast('Kata laluan akses disimpan! Gunakan ikon kunci di atas bila-bila masa.');
  };

  const handleRemovePassword = () => {
    setPassHash('');
    setIsLocked(false);
    safeStorageRemove('xau_cd_passhash');
    showToast('Kunci kata laluan telah dibuang.');
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hashPassword(unlockInput) === passHash) {
      setIsLocked(false);
      setUnlockInput('');
      setUnlockError(false);
      showToast('Akses dibuka.');
    } else {
      setUnlockError(true);
    }
  };

  const periodFilteredSignals = useMemo(
    () => filterSignalsByPeriod(signalHistory, periodFilter, snapshot.updatedAtMs),
    [signalHistory, periodFilter, snapshot.updatedAtMs]
  );

  const displayedSignals = useMemo(() => {
    if (directionFilter === 'Semua') return periodFilteredSignals;
    return periodFilteredSignals.filter((s) => s.direction === directionFilter);
  }, [periodFilteredSignals, directionFilter]);

  const perfStats = useMemo(() => computePerformanceStats(displayedSignals), [displayedSignals]);
  const allTimeStats = useMemo(() => computePerformanceStats(signalHistory), [signalHistory]);

  const sessionRanking = useMemo(() => {
    const groups = new Map<string, SignalRecord[]>();
    for (const s of signalHistory) {
      const list = groups.get(s.session) ?? [];
      list.push(s);
      groups.set(s.session, list);
    }
    return Array.from(groups.entries())
      .map(([name, list]) => ({ name, ...computePerformanceStats(list) }))
      .sort((a, b) => b.netPips - a.netPips);
  }, [signalHistory]);

  const zoneRanking = useMemo(() => {
    const groups = new Map<string, SignalRecord[]>();
    for (const s of signalHistory) {
      const key = s.zoneLabel.split(' ')[0] === 'SnR' ? s.zoneLabel.split(' ').slice(0, 2).join(' ') : s.zoneLabel.split(' ')[0];
      const list = groups.get(key) ?? [];
      list.push(s);
      groups.set(key, list);
    }
    return Array.from(groups.entries())
      .map(([name, list]) => ({ name, ...computePerformanceStats(list) }))
      .sort((a, b) => b.netPips - a.netPips);
  }, [signalHistory]);

  const dailyPerfSeries = useMemo(() => {
    const byDay = new Map<
      string,
      { label: string; sortKey: number; wins: number; total: number; netPips: number }
    >();
    const source = periodFilteredSignals.length > 0 ? periodFilteredSignals : signalHistory;
    for (const s of source) {
      const d = toMytDate(s.timestampMs);
      const dd = String(d.getUTCDate()).padStart(2, '0');
      const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
      const key = `${d.getUTCFullYear()}-${mm}-${dd}`;
      const existing = byDay.get(key) ?? {
        label: `${dd}/${mm}`,
        sortKey: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()),
        wins: 0,
        total: 0,
        netPips: 0,
      };
      existing.total += 1;
      if (s.pips > 0) existing.wins += 1;
      existing.netPips = Math.round((existing.netPips + s.pips) * 10) / 10;
      byDay.set(key, existing);
    }
    return Array.from(byDay.values())
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(-8)
      .map((row) => ({
        ...row,
        winRate: row.total > 0 ? Math.round((row.wins / row.total) * 1000) / 10 : 0,
      }));
  }, [periodFilteredSignals, signalHistory]);

  const highImpactUsdNews = useMemo(
    () => [
      {
        id: 'n1',
        tag: 'CPI',
        categoryEn: 'Consumer Inflation',
        categoryBm: 'Inflasi Pengguna',
        title: 'Core CPI m/m',
        prev: '0.3%',
        est: '0.2%',
        act: '—',
        status: 'DONE' as const,
        timeMyt: 'Thu, Dec 10, 9:30 PM MYT',
        preReleaseBias: 'BUY' as const,
        preReleasePct: 57,
        forecastNoteEn: 'The forecast is weaker than last time, which leans dollar-negative and gold-positive.',
        forecastNoteBm: 'Ramalan lebih rendah daripada sebelumnya, yang cenderung melemahkan USD dan menyokong kenaikan emas.',
      },
      {
        id: 'n2',
        tag: 'JOBS',
        categoryEn: 'US Labor Market',
        categoryBm: 'Pasaran Buruh AS',
        title: 'Unemployment Claims',
        prev: '224K',
        est: '220K',
        act: '—',
        status: 'DONE' as const,
        timeMyt: 'Thu, Dec 10, 9:30 PM MYT',
        preReleaseBias: 'SELL' as const,
        preReleasePct: 54,
        forecastNoteEn: 'Lower claims forecast leans slightly dollar-positive and gold-negative before release.',
        forecastNoteBm: 'Ramalan tuntutan pengangguran lebih rendah cenderung menyokong USD dan menekan emas sebelum keluaran.',
      },
      {
        id: 'n3',
        tag: 'PPI',
        categoryEn: 'Producer Inflation',
        categoryBm: 'Inflasi Pengeluar',
        title: 'Core PPI m/m',
        prev: '0.2%',
        est: '0.2%',
        act: '—',
        status: 'UPCOMING' as const,
        timeMyt: 'Fri, Dec 11, 9:30 PM MYT',
        preReleaseBias: 'BUY' as const,
        preReleasePct: 52,
        forecastNoteEn: 'Flat producer inflation forecast keeps focus on the actual surprise versus 0.2%.',
        forecastNoteBm: 'Ramalan inflasi pengeluar mendatar menjadikan kejutan angka sebenar berbanding 0.2% penentu arah.',
      },
      {
        id: 'n4',
        tag: 'FOMC',
        categoryEn: 'Federal Reserve Policy',
        categoryBm: 'Dasar Rizab Persekutuan',
        title: 'FOMC Economic Projections & Rate Decision',
        prev: '4.50%',
        est: '4.25%',
        act: '—',
        status: 'UPCOMING' as const,
        timeMyt: 'Thu, Dec 17, 3:00 AM MYT',
        preReleaseBias: 'BUY' as const,
        preReleasePct: 62,
        forecastNoteEn: 'Expected 25 bps cut leans dollar-negative and gold-positive, watch dot-plot guidance closely.',
        forecastNoteBm: 'Jangkaan pemotongan kadar 25 bps cenderung melemahkan USD dan menyokong emas; perhatikan panduan FOMC.',
      },
    ],
    []
  );

  const selectedNewsItem = useMemo(
    () => highImpactUsdNews.find((n) => n.id === selectedNewsId) ?? highImpactUsdNews[0],
    [highImpactUsdNews, selectedNewsId]
  );
  const activeSignalCount = aiState.status === 'BUY' || aiState.status === 'SELL' ? 1 : 0;

  const handleSubscribeWebPush = useCallback(async () => {
    const pubKey = vapidPublicKey.trim();
    if (!pubKey) {
      setPushSubStatus({
        ok: false,
        msg:
          lang === 'en'
            ? 'Enter your VAPID Public Key first (generated via npx web-push generate-vapid-keys).'
            : 'Masukkan VAPID Public Key anda dahulu (dijana melalui npx web-push generate-vapid-keys).',
      });
      return;
    }
    setPushSubscribing(true);
    setPushSubStatus(null);
    try {
      if (typeof Notification === 'undefined' || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
        setPushSubStatus({
          ok: false,
          msg:
            lang === 'en'
              ? 'Publish to GitHub Pages (HTTPS) and install the app on your phone to register Web Push.'
              : 'Publish ke GitHub Pages (HTTPS) dan pasang aplikasi di telefon untuk mendaftar Web Push.',
        });
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        setPushSubStatus({
          ok: false,
          msg:
            lang === 'en'
              ? 'Notification permission was denied. Please allow notifications in browser/phone settings.'
              : 'Kebenaran notifikasi ditolak. Sila benarkan notifikasi dalam tetapan pelayar/telefon.',
        });
        return;
      }
      setBrowserNotifEnabled(true);
      safeStorageSet('xau_cd_push_enabled', '1');

      let reg = await navigator.serviceWorker.getRegistration('./');
      if (!reg) {
        reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      }
      reg = await navigator.serviceWorker.ready;
      if (!reg || !reg.pushManager) {
        setPushSubStatus({
          ok: false,
          msg:
            lang === 'en'
              ? 'PushManager is unavailable here. On iPhone/iPad, open this app from your Home Screen icon (Share → Add to Home Screen). On PC, open in Chrome/Edge (not an embedded preview).'
              : 'PushManager tidak tersedia di sini. Jika guna iPhone/iPad, buka aplikasi dari ikon Skrin Utama (Share → Add to Home Screen). Jika di PC, buka dalam Chrome/Edge sebenar (bukan panel pratonton).',
        });
        return;
      }

      const padding = '='.repeat((4 - (pubKey.length % 4)) % 4);
      const base64 = (pubKey + padding).replace(/-/g, '+').replace(/_/g, '/');
      const rawData = window.atob(base64);
      const appServerKey = new Uint8Array(rawData.length);
      for (let i = 0; i < rawData.length; i++) appServerKey[i] = rawData.charCodeAt(i);

      let sub = await reg.pushManager.getSubscription();
      if (sub) {
        const existingKey = sub.options?.applicationServerKey
          ? new Uint8Array(sub.options.applicationServerKey)
          : null;
        const keyMatches =
          existingKey &&
          existingKey.length === appServerKey.length &&
          existingKey.every((b, idx) => b === appServerKey[idx]);
        if (!keyMatches) {
          await sub.unsubscribe().catch(() => {});
          sub = null;
        }
      }
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: appServerKey,
        });
      }
      const subText = JSON.stringify(sub.toJSON());
      setPushSubJson(subText);
      safeStorageSet('xau_cd_push_sub', subText);
      setPushSubStatus({
        ok: true,
        msg:
          lang === 'en'
            ? 'Device subscribed! Copy the Push Subscription below into GitHub Secret WEB_PUSH_SUBSCRIPTION.'
            : 'Peranti berjaya didaftarkan! Salin Push Subscription di bawah ke GitHub Secret WEB_PUSH_SUBSCRIPTION.',
      });
      if (soundAlertsEnabled) playAlertChime('TEST');
    } catch (err) {
      const errDetail = err instanceof Error ? `${err.name}: ${err.message}` : String(err || 'Unknown error');
      setPushSubStatus({
        ok: false,
        msg:
          lang === 'en'
            ? `Subscribe failed (${errDetail}). Make sure you opened https://mrsyanoy.github.io/GOLD-APP/ in Chrome/Edge or iPhone Safari Home Screen app (not an embedded IDE browser).`
            : `Gagal mendaftar (${errDetail}). Pastikan anda buka https://mrsyanoy.github.io/GOLD-APP/ dalam pelayar sebenar (Chrome/Edge di PC/Android, atau Safari → Add to Home Screen di iPhone — bukan browser dalaman IDE).`,
      });
    } finally {
      setPushSubscribing(false);
    }
  }, [vapidPublicKey, lang, soundAlertsEnabled]);
  const armedPriceAlertCount = useMemo(
    () => priceAlerts.filter((r) => !r.triggered).length,
    [priceAlerts]
  );

  // Watch live XAU/USD price against armed custom price alerts
  useEffect(() => {
    const price = snapshot.lastPrice;
    if (!Number.isFinite(price) || priceAlerts.length === 0) return;
    const hitIds: string[] = [];
    for (const r of priceAlerts) {
      if (r.triggered) continue;
      const crossed =
        (r.condition === 'above' && price >= r.targetPrice) ||
        (r.condition === 'below' && price <= r.targetPrice);
      if (crossed) {
        hitIds.push(r.id);
        dispatchAlert(
          'PRICE',
          lang === 'en' ? 'XAU/USD Price Alert' : 'Amaran Harga XAU/USD',
          `XAU/USD ${r.condition === 'above' ? '≥' : '≤'} ${r.targetPrice.toFixed(2)} (Spot ${price.toFixed(2)})`
        );
      }
    }
    if (hitIds.length > 0) {
      setPriceAlerts((prev) => {
        const next = prev.map((r) => (hitIds.includes(r.id) ? { ...r, triggered: true } : r));
        safeStorageSet('xau_cd_price_alerts', JSON.stringify(next));
        return next;
      });
    }
  }, [snapshot.lastPrice, priceAlerts, dispatchAlert, lang]);

  // Watch AI Engine status transition WAIT -> BUY/SELL
  useEffect(() => {
    const prev = prevSignalStatusRef.current;
    if (prev !== aiState.status && (aiState.status === 'BUY' || aiState.status === 'SELL')) {
      const isBuySig = aiState.status === 'BUY';
      const z = isBuySig ? aiState.nearestBuyZone : aiState.nearestSellZone;
      const grade = getSignalGrade(aiState.confluenceScore);
      const zRange = z ? `${z.priceLow.toFixed(2)}–${z.priceHigh.toFixed(2)}` : snapshot.lastPrice.toFixed(2);
      const shortSnr = z
        ? `${z.type === 'SBR' ? 'SBR · S→R' : z.type === 'RBS' ? 'RBS · R→S' : `${z.type} ×${z.touches}`} (M15 Reject)`
        : 'M15 Confluence';
      dispatchAlert(
        aiState.status,
        `GOLD ${aiState.status} NOW [${grade}]`,
        `ZONE: ${zRange.replace('–', ' - ')}\nSL: ${(tradeLevels.slPrice ?? snapshot.lastPrice).toFixed(2)}\nTP: ${(tradeLevels.tp2Price ?? snapshot.lastPrice).toFixed(2)}\n${shortSnr}`
      );
    }
    prevSignalStatusRef.current = aiState.status;
  }, [aiState.status, aiState.confluenceScore, aiState.nearestBuyZone, aiState.nearestSellZone, snapshot.lastPrice, tradeLevels, dispatchAlert]);

  const lotCalc = useMemo(() => {
    const capital = Number(lotCapitalInput);
    const tier = RISK_TIERS.find((r) => r.id === lotRiskTier) ?? RISK_TIERS[1];
    const usdPerPipPerLot = Math.max(0.1, config.usdPerPip * 100); // 1.00 XAUUSD lot = 100 oz -> $10/pip when 1 pip = $0.10
    const sl = Math.max(5, lotSlPips);
    if (!Number.isFinite(capital) || capital <= 0) {
      return {
        valid: false,
        capital: 0,
        tier,
        riskUsd: 0,
        recommendedLot: 0,
        usdPerPipActual: 0,
        tp1Usd: 0,
        tp2Usd: 0,
        tp3Usd: 0,
        tierLots: RISK_TIERS.map((r) => ({ ...r, lot: 0, riskUsd: 0 })),
      };
    }
    const calcForPct = (pct: number) => {
      const riskUsd = (capital * pct) / 100;
      const rawLot = riskUsd / (sl * usdPerPipPerLot);
      const lot = Math.floor(rawLot * 100) / 100;
      return { riskUsd, lot };
    };
    const active = calcForPct(tier.pct);
    const usdPerPipActual = active.lot * usdPerPipPerLot;
    return {
      valid: true,
      capital,
      tier,
      riskUsd: active.riskUsd,
      recommendedLot: active.lot,
      usdPerPipActual,
      tp1Usd: usdPerPipActual * tradeLevels.tp1Pips,
      tp2Usd: usdPerPipActual * tradeLevels.tp2Pips,
      tp3Usd: usdPerPipActual * tradeLevels.tp3Pips,
      tierLots: RISK_TIERS.map((r) => ({ ...r, ...calcForPct(r.pct) })),
    };
  }, [lotCapitalInput, lotRiskTier, lotSlPips, config.usdPerPip, tradeLevels.tp1Pips, tradeLevels.tp2Pips, tradeLevels.tp3Pips]);

  const activeMtfReason = useMemo(
    () => (selectedMtfDetail ? mtfTrends.find((t) => t.timeframe === selectedMtfDetail) ?? null : null),
    [mtfTrends, selectedMtfDetail]
  );

  const bullCount = mtfTrends.filter((t) => t.status === 'BULL').length;
  const bearCount = mtfTrends.filter((t) => t.status === 'BEAR').length;
  const mtfSummaryDir = bullCount >= bearCount && bullCount > 0 ? 'BUY' : bearCount > 0 ? 'SELL' : 'WAIT';
  const mtfSummaryCount = Math.max(bullCount, bearCount);

  const dailyDeltaUsd = roundPrice(snapshot.lastPrice - snapshot.dailyOpen);
  const dailyDeltaPct = snapshot.dailyOpen > 0 ? (dailyDeltaUsd / snapshot.dailyOpen) * 100 : 0;
  const isUpDay = dailyDeltaUsd >= 0;

  return (
    <div className="min-h-screen bg-[#05070A] text-white font-sans selection:bg-[#00E676]/30 selection:text-white">
      {/* PASSWORD LOCK OVERLAY */}
      {isLocked && (
        <div className="fixed inset-0 z-50 bg-[#05070A]/95 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0B0F14] border border-[#00E676]/40 rounded-2xl p-6 space-y-4 text-center shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#00E676]/15 border border-[#00E676]/40 flex items-center justify-center">
              <Lock className="w-6 h-6 text-[#00E676]" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-white">XAU Confluence Desk</h2>
              <p className="text-xs text-slate-400 mt-1">
                Masukkan kata laluan akses anda untuk membuka dashboard dagangan.
              </p>
            </div>
            <form onSubmit={handleUnlockSubmit} className="space-y-3 text-left">
              <input
                type="password"
                value={unlockInput}
                onChange={(e) => {
                  setUnlockInput(e.target.value);
                  setUnlockError(false);
                }}
                placeholder="Kata laluan..."
                autoComplete="current-password"
                className="w-full rounded-xl bg-[#05070A] border border-[#243142] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#00E676]"
              />
              {unlockError && (
                <p className="text-xs text-rose-400">Kata laluan tidak tepat. Sila cuba lagi.</p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#00E676] hover:brightness-110 text-[#05070A] font-bold text-sm transition cursor-pointer"
              >
                Buka Kunci
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-16 right-4 z-50 bg-[#0D131B] border border-[#00E676]/50 text-white px-4 py-2.5 rounded-lg shadow-2xl flex items-center gap-2 text-xs font-medium">
          <Zap className="w-4 h-4 text-[#00E676] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTopSmooth}
          aria-label={lang === 'en' ? 'Scroll to top' : 'Skrol ke atas'}
          title={lang === 'en' ? 'Back to top' : 'Kembali ke atas'}
          className="fixed bottom-4 right-4 z-40 px-3 py-2.5 rounded-full bg-[#00E676] text-[#05070A] font-bold text-xs shadow-[0_0_20px_rgba(0,230,118,0.45)] hover:brightness-110 active:scale-95 transition-all inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
          <span className="hidden sm:inline">{lang === 'en' ? 'Top' : 'Atas'}</span>
        </button>
      )}

      {/* TOP HEADER BAR */}
      <header className="sticky top-0 z-30 bg-[#05070A]/95 backdrop-blur-md border-b border-[#18202B]">
        <div className="max-w-[1520px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup sidebar' : 'Buka sidebar'}
              className="lg:hidden p-2 rounded-lg bg-[#0E141C] border border-[#1E293B] text-white hover:border-[#00E676]/60 hover:text-[#00E676] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="w-9 h-9 rounded-lg bg-[#00E676]/15 border border-[#00E676]/40 flex items-center justify-center shrink-0">
              <Crosshair className="w-5 h-5 text-[#00E676]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm sm:text-base font-bold tracking-tight text-white">
                  XAU Confluence Desk
                </h1>
                {snapshot.isDemo ? (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 inline-flex items-center gap-1">
                    <WifiOff className="w-3 h-3" /> DEMO
                  </span>
                ) : (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/40 inline-flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> LIVE · BINANCE
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-[#00E676]" />
                <span className="font-mono">{formatMytFull(snapshot.updatedAtMs)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 bg-[#0B0F14] border border-[#1B2430] rounded-lg px-3.5 py-1.5">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                <span>XAU/USD Spot</span>
                {feedLoading && <span className="text-[#00E676]">· {t.connecting}</span>}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg sm:text-xl font-bold font-mono tracking-tight text-white">
                  {snapshot.lastPrice.toFixed(2)}
                </span>
                <span
                  className={`text-xs font-mono font-semibold inline-flex items-center ${
                    isUpDay ? 'text-[#00E676]' : 'text-rose-400'
                  }`}
                >
                  {isUpDay ? (
                    <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                  )}
                  {isUpDay ? '+' : ''}
                  {dailyDeltaUsd.toFixed(2)} ({isUpDay ? '+' : ''}
                  {dailyDeltaPct.toFixed(2)}%)
                </span>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-3 border-l border-[#1B2430] pl-3 text-[11px] font-mono">
              <div>
                <div className="text-slate-500 text-[10px]">BID</div>
                <div className="text-slate-200">{snapshot.bid.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px]">ASK</div>
                <div className="text-slate-200">{snapshot.ask.toFixed(2)}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* BM | EN Language Switcher */}
            <div className="inline-flex p-0.5 rounded-lg bg-[#0B0F14] border border-[#1E293B]" aria-label="Language switcher">
              <button
                type="button"
                onClick={() => handleLangChange('bm')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === 'bm'
                    ? 'bg-[#00E676] text-[#05070A]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                BM
              </button>
              <button
                type="button"
                onClick={() => handleLangChange('en')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#00E676] text-[#05070A]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            {/* Alerts Button */}
            <button
              type="button"
              onClick={() => setShowAlerts(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                soundAlertsEnabled || armedPriceAlertCount > 0
                  ? 'bg-[#00E676]/12 border-[#00E676]/45 text-[#00E676] hover:bg-[#00E676]/20'
                  : 'bg-[#0E141C] border-[#1E293B] text-slate-300 hover:text-white'
              }`}
              title={lang === 'en' ? 'Alerts & Notifications' : 'Amaran & Notifikasi'}
            >
              {soundAlertsEnabled ? (
                <BellRing className="w-3.5 h-3.5" />
              ) : (
                <Bell className="w-3.5 h-3.5" />
              )}
              <span>{lang === 'en' ? 'Alerts' : 'Amaran'}</span>
              {armedPriceAlertCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-[#00E676] text-[#05070A] font-mono text-[10px] font-black">
                  {armedPriceAlertCount}
                </span>
              )}
            </button>

            {/* Active Signal Counter */}
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border ${
                activeSignalCount > 0
                  ? 'bg-[#00E676]/15 border-[#00E676]/50 text-[#00E676]'
                  : 'bg-[#0B0F14] border-[#1E293B] text-slate-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  activeSignalCount > 0 ? 'bg-[#00E676] animate-pulse' : 'bg-slate-500'
                }`}
              />
              {activeSignalCount} {t.activeBadge}
            </span>

            <div className="inline-flex p-0.5 rounded-lg bg-[#0B0F14] border border-[#1E293B]">
              <button
                type="button"
                onClick={() => setFeedMode('live_binance')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                  feedMode === 'live_binance'
                    ? 'bg-[#00E676] text-[#05070A]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Live
              </button>
              <button
                type="button"
                onClick={() => setFeedMode('demo')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                  feedMode === 'demo'
                    ? 'bg-amber-400 text-[#05070A]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                DEMO
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsAutoLive((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                isAutoLive
                  ? 'bg-[#00E676]/15 border-[#00E676]/50 text-[#00E676]'
                  : 'bg-[#0E141C] border-[#1E293B] text-slate-200 hover:border-slate-500'
              }`}
              title={isAutoLive ? t.autoLabel : t.pausedLabel}
            >
              {isAutoLive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isAutoLive ? t.autoLabel : t.pausedLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleStepM15Close}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-[#0E141C] border border-[#1E293B] text-slate-200 hover:border-[#00E676]/60 hover:text-[#00E676] transition-colors cursor-pointer"
              title={feedMode === 'live_binance' ? t.refreshLive : t.closeM15}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${feedLoading ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">
                {feedMode === 'live_binance' ? t.refreshLive : t.closeM15}
              </span>
            </button>

            {passHash && (
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                title="Lock Dashboard"
                className="p-1.5 rounded-lg bg-[#0E141C] border border-[#00E676]/40 text-[#00E676] hover:bg-[#00E676]/15 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (deferredInstallPrompt) {
                  deferredInstallPrompt.prompt().catch(() => setShowInstallModal(true));
                } else {
                  setShowInstallModal(true);
                }
              }}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-[#0E141C] border border-[#1E293B] text-slate-200 hover:border-[#00E676]/60 hover:text-[#00E676] transition-colors cursor-pointer"
              title={lang === 'en' ? 'Install app on your phone' : 'Pasang aplikasi di telefon'}
            >
              <Smartphone className="w-3.5 h-3.5 text-[#00E676]" />
              <span className="hidden lg:inline">{lang === 'en' ? 'Install App' : 'Pasang App'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 bg-[#0E141C] border border-[#1E293B] text-slate-200 hover:border-[#00E676]/60 hover:text-white transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#00E676]" />
              <span>{t.settings}</span>
            </button>
          </div>
        </div>
      </header>

      {/* TOP SUB-BAR: TWO PRIMARY TABS (Dashboard & Rekod) */}
      <div className="bg-[#070B0F] border-b border-[#16202A] px-3 sm:px-5 py-2">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#0B0F14] border border-[#1B2430] gap-1">
            <button
              type="button"
              onClick={() => handleSelectTopTab('dashboard')}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTopTab === 'dashboard'
                  ? 'bg-[#00E676] text-[#05070A] shadow-[0_0_14px_rgba(0,230,118,0.28)]'
                  : 'text-slate-300 hover:text-white hover:bg-[#121821]'
              }`}
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => handleSelectTopTab('rekod')}
              className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTopTab === 'rekod'
                  ? 'bg-[#00E676] text-[#05070A] shadow-[0_0_14px_rgba(0,230,118,0.28)]'
                  : 'text-slate-300 hover:text-white hover:bg-[#121821]'
              }`}
            >
              Rekod
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
            <span>{isAutoLive ? t.monitoringActive : t.monitoringPaused}</span>
          </div>
        </div>
      </div>

      {/* BODY SHELL: 9-ITEM LEFT SIDEBAR + MAIN CONTENT */}
      <div className="flex flex-1 min-h-[calc(100vh-7rem)] relative max-w-[1600px] w-full mx-auto">
        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-black/70 backdrop-blur-xs lg:hidden"
            aria-hidden="true"
          />
        )}

        {/* LEFT SIDEBAR: 9 ORDERED ITEMS */}
        <aside
          aria-label="Navigasi sisi"
          className={`fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-[#080C11] border-r border-[#16202A] flex flex-col justify-between transition-all duration-200 shrink-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } ${sidebarCollapsed ? 'w-60 lg:w-[68px]' : 'w-60'}`}
        >
          <div className="p-2.5 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {SIDEBAR_NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const IconComp =
                  item.id === 'live'
                    ? Radio
                    : item.id === 'performance'
                      ? BarChart3
                      : item.id === 'history'
                        ? History
                        : item.id === 'news'
                          ? Newspaper
                          : item.id === 'news-ai'
                            ? Sparkles
                            : item.id === 'lot'
                              ? Calculator
                              : item.id === 'pnl'
                                ? Calendar
                                : item.id === 'install'
                                  ? Smartphone
                                  : Trophy;
                const label = lang === 'en' ? item.labelEn : item.labelBm;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectSidebarTab(item.id)}
                      title={label}
                      className={`w-full group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#00E676]/15 text-white border border-[#00E676]/45 shadow-[0_0_16px_rgba(0,230,118,0.12)]'
                          : 'text-slate-300 hover:text-white hover:bg-[#101720] border border-transparent'
                      } ${sidebarCollapsed ? 'lg:justify-center lg:px-0' : ''}`}
                    >
                      {isActive && (
                        <span
                          className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#00E676]"
                          aria-hidden="true"
                        />
                      )}
                      <IconComp
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#00E676]' : 'text-slate-400 group-hover:text-[#00E676]'
                        }`}
                      />
                      <span className={`truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                        {label}
                      </span>
                      {!sidebarCollapsed && item.id === 'live' && activeSignalCount > 0 && (
                        <span className="ml-auto px-1.5 py-0.5 rounded bg-[#00E676] text-[#05070A] font-mono text-[10px] font-black">
                          {activeSignalCount}
                        </span>
                      )}
                      {!sidebarCollapsed && item.id === 'history' && (
                        <span className="ml-auto px-1.5 py-0.5 rounded bg-[#141C26] text-slate-300 font-mono text-[10px] font-bold">
                          {signalHistory.length}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="hidden lg:flex p-2.5 border-t border-[#16202A]">
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? 'Kembangkan sidebar' : 'Kecilkan sidebar'}
              className="w-full flex items-center justify-center p-2 rounded-lg bg-[#0D131A] border border-[#1B2632] text-slate-400 hover:text-[#00E676] hover:border-[#00E676]/50 transition-colors cursor-pointer"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 min-w-0 px-3 sm:px-5 py-4 space-y-4">
          {feedError && (
            <div className="bg-amber-500/10 border border-amber-500/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
              <span>{feedError}</span>
              <button
                type="button"
                onClick={() => refreshLiveBinance(true)}
                className="px-2.5 py-1 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-100 font-semibold cursor-pointer"
              >
                {t.reconnect}
              </button>
            </div>
          )}

        {activeTab === 'live' && (
          <>
            {/* TOP PANEL: LIVE SIGNAL (ATAS SEKALI) */}
            <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="inline-flex items-center gap-2">
                    <Radio className="w-4 h-4 text-[#00E676]" />
                    <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                      {t.liveSignalTitle}
                    </h2>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black uppercase tracking-wider bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/40">
                    {t.scalpingBadge}
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#070B10] border border-[#1D2836] text-[11px] font-mono">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isAutoLive ? 'bg-[#00E676] animate-pulse' : 'bg-amber-400'
                    }`}
                  />
                  <span className={isAutoLive ? 'text-[#00E676]' : 'text-amber-300'}>
                    {isAutoLive ? t.monitoringActive : t.monitoringPaused}
                  </span>
                </div>
              </div>

              {aiState.status === 'BUY' || aiState.status === 'SELL' ? (
                <div
                  className={`rounded-xl p-3.5 sm:p-4 border flex flex-wrap items-center justify-between gap-3 ${
                    aiState.status === 'BUY'
                      ? 'bg-blue-600/15 border-blue-500/50'
                      : 'bg-red-600/15 border-red-500/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm border ${
                        aiState.status === 'BUY'
                          ? 'bg-blue-600/30 border-blue-400 text-blue-100'
                          : 'bg-red-600/30 border-red-400 text-red-100'
                      }`}
                    >
                      {aiState.status}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-base font-black text-white">
                          XAUUSD · {aiState.status} @ {snapshot.lastPrice.toFixed(2)}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40">
                          {getSignalGrade(aiState.confluenceScore)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">{t.activeSetupDetected} · {aiState.biasSummary}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <div className="bg-[#080B0F] border border-[#1E293B] rounded-lg px-3 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400">{t.scoreLabel}</div>
                      <div className="font-bold text-[#00E676]">{aiState.confluenceScore}/100</div>
                    </div>
                    <div className="bg-[#080B0F] border border-[#1E293B] rounded-lg px-3 py-1.5 text-center">
                      <div className="text-[10px] text-slate-400">{t.nearestZoneLabel}</div>
                      <div className="font-bold text-white">{aiState.distanceToNearestZonePips.toFixed(1)} pip</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSignal({
                          id: `LIVE-${Math.floor(aiState.m15CloseTime / 60000) % 9000 + 1000}`,
                          direction: aiState.status as SignalDirection,
                          timestampMs: aiState.m15CloseTime || Date.now(),
                          entryPrice: snapshot.lastPrice,
                          zoneLabel: aiState.nearestZone?.type ?? (aiState.status === 'BUY' ? 'SnR Support' : 'SnR Resistance'),
                          structureLabel: aiState.status === 'BUY' ? 'BOS' : 'CHoCH',
                          confluenceScore: aiState.confluenceScore,
                          outcome: 'TP1',
                          pips: 0,
                          session: killzoneInfo.activeWindow ? killzoneInfo.activeWindow.name : 'Off-Session',
                        })
                      }
                      className="px-3 py-2 rounded-lg bg-[#00E676] text-[#05070A] font-bold text-xs hover:brightness-110 cursor-pointer"
                    >
                      {lang === 'en' ? 'Details' : 'Butiran'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl p-4 sm:p-5 bg-[#080B0F] border border-[#18202B] flex flex-col items-center text-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#00E676]/10 border border-[#00E676]/30 flex items-center justify-center">
                    <Wifi className="w-5 h-5 text-[#00E676]" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-white">
                      {lang === 'en' ? 'Waiting for price to reach a zone' : 'Menunggu harga mencapai zon aktif'}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      {lang === 'en'
                        ? 'The engine checks support & resistance zones continuously. A signal triggers on M15 close the moment a setup forms.'
                        : 'Enjin menyemak zon sokongan & rintangan secara berterusan. Isyarat dijana pada penutupan M15 sebaik sahaja setup terbentuk.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] pt-0.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${
                        killzoneInfo.activeWindow
                          ? 'bg-[#00E676]/10 border-[#00E676]/40 text-[#00E676]'
                          : 'bg-amber-500/10 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          killzoneInfo.activeWindow ? 'bg-[#00E676] animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      {killzoneInfo.activeWindow
                        ? lang === 'en'
                          ? `${killzoneInfo.activeWindow.name} Killzone Active (${killzoneInfo.activeWindow.label})`
                          : `Killzone ${killzoneInfo.activeWindow.name} Aktif (${killzoneInfo.activeWindow.label})`
                        : lang === 'en'
                          ? 'Outside trading hours · Asia opens 08:00 MYT'
                          : 'Luar waktu dagangan · Asia dibuka 08:00 MYT'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#0D131B] border border-[#1E293B] text-slate-300">
                      {t.scoreLabel}: <strong className="text-[#00E676]">{aiState.confluenceScore}</strong>/{config.confluenceThreshold}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#0D131B] border border-[#1E293B] text-slate-300">
                      {t.nearestZoneLabel}: <strong className="text-white">{aiState.distanceToNearestZonePips.toFixed(1)} pip</strong>
                    </span>
                  </div>
                </div>
              )}

              {/* ZONES BEING WATCHED (Nearest Active H1 SnR / RBS / SBR Zones) */}
              <div className="rounded-xl bg-[#080B0F] border border-[#18202B] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    {lang === 'en' ? 'ZONES BEING WATCHED' : 'ZON DIPANTAU'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#111923] border border-[#223042] text-[10px] font-mono font-bold text-[#00E676]">
                    SNR
                  </span>
                </div>
                <div className="divide-y divide-[#151E29]">
                  {h1Zones
                    .filter((z) => z.active)
                    .map((z) => ({
                      zone: z,
                      distPips: Math.abs(snapshot.lastPrice - z.midpoint) / config.usdPerPip,
                    }))
                    .sort((a, b) => a.distPips - b.distPips)
                    .slice(0, 4)
                    .map(({ zone, distPips }, idx) => {
                      const isBuyZone = zone.side === 'BUY';
                      const zoneTypeText =
                        zone.type === 'SBR'
                          ? 'SBR · S→R'
                          : zone.type === 'RBS'
                            ? 'RBS · R→S'
                            : `${zone.type} ×${zone.touches}`;
                      return (
                        <div
                          key={zone.id}
                          className="py-2 first:pt-0.5 last:pb-0.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider shrink-0 border ${
                                isBuyZone
                                  ? 'bg-blue-600/20 border-blue-500/45 text-blue-300'
                                  : 'bg-red-600/20 border-red-500/45 text-red-300'
                              }`}
                            >
                              {zone.side}
                            </span>
                            <span className="text-xs font-medium text-slate-300 truncate">
                              {zoneTypeText}
                            </span>
                            {idx === 0 && (
                              <span className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold uppercase bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/35 shrink-0">
                                {lang === 'en' ? 'NEAR' : 'DEKAT'}
                              </span>
                            )}
                          </div>
                          <div className="text-right font-mono shrink-0">
                            <div
                              className={`text-xs font-bold ${
                                isBuyZone ? 'text-blue-400' : 'text-rose-400'
                              }`}
                            >
                              {zone.priceLow.toFixed(2)} - {zone.priceHigh.toFixed(2)}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {distPips.toFixed(1)} {lang === 'en' ? 'pips away' : 'pip lagi'}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Compact 4-Card KPI Strip (Win Rate, Total Signals, Net Pips, Risk / Target) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    Win Rate
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono text-[#00E676] mt-0.5">
                    {allTimeStats.winRate.toFixed(1)}%
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{t.winRateSub}</div>
                </div>

                <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    Total Signals
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono text-white mt-0.5">
                    {allTimeStats.totalSignals}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className="text-[10.5px] text-[#00E676] hover:underline mt-0.5 cursor-pointer"
                  >
                    {t.viewHistoryCta} →
                  </button>
                </div>

                <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    Net Pips
                  </div>
                  <div
                    className={`text-xl sm:text-2xl font-black font-mono mt-0.5 ${
                      allTimeStats.netPips >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                    }`}
                  >
                    {allTimeStats.netPips >= 0 ? '+' : ''}
                    {allTimeStats.netPips.toFixed(1)}
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{t.netPipsSub}</div>
                </div>

                <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                  <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                    {t.riskTargetTitle}
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono text-rose-400 mt-0.5">
                    {tradeLevels.slPips} <span className="text-slate-500">/</span>{' '}
                    <span className="text-[#00E676]">{tradeLevels.tp3Pips}</span>
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5">{t.riskTargetSub}</div>
                </div>
              </div>
            </section>

        {/* INTERACTIVE MTF TREND STRIP + SELARI GUIDANCE + PER-TF TECHNICAL REASONS */}
        <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#00E676]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                {t.mtfBarTitle}
              </span>
              <span className="text-[10.5px] text-slate-500 hidden sm:inline">
                {t.mtfBarHint}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
              <div className="grid grid-cols-5 gap-1.5 flex-1 sm:flex-none">
                {mtfTrends.map((tr) => {
                  const isBull = tr.status === 'BULL';
                  const isBear = tr.status === 'BEAR';
                  const isSelected = selectedMtfDetail === tr.timeframe;
                  return (
                    <button
                      key={tr.timeframe}
                      type="button"
                      onClick={() =>
                        setSelectedMtfDetail((prev) => (prev === tr.timeframe ? null : tr.timeframe))
                      }
                      className={`flex items-center justify-center sm:justify-between gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                        isSelected
                          ? 'ring-1 ring-[#00E676] bg-[#101922] border-[#00E676]/70'
                          : isBull
                            ? 'bg-[#00E676]/10 border-[#00E676]/35 hover:border-[#00E676]'
                            : isBear
                              ? 'bg-rose-500/10 border-rose-500/35 hover:border-rose-400'
                              : 'bg-amber-500/10 border-amber-500/35 hover:border-amber-400'
                      }`}
                    >
                      <span className="font-bold text-white">{tr.timeframe}</span>
                      <span
                        className={`inline-flex items-center gap-0.5 font-bold text-[11px] ${
                          isBull ? 'text-[#00E676]' : isBear ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      >
                        {isBull && <TrendingUp className="w-3 h-3 hidden sm:inline" />}
                        {isBear && <TrendingDown className="w-3 h-3 hidden sm:inline" />}
                        {tr.timeframe === 'M15' && <Zap className="w-3 h-3 text-amber-300" />}{tr.status}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Overall MTF Ratio Badge (e.g. MTF SELL 3/5) */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#080B0F] border border-[#1E293B] text-[11px] font-mono">
                <span className="text-slate-400">MTF</span>
                <span
                  className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                    mtfSummaryDir === 'BUY'
                      ? 'bg-blue-600/30 text-blue-300'
                      : mtfSummaryDir === 'SELL'
                        ? 'bg-red-600/30 text-red-300'
                        : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {mtfSummaryDir}
                </span>
                <span className="text-slate-200 font-bold">{mtfSummaryCount}/5</span>
              </div>
            </div>
          </div>

          {/* SELARI Alignment Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#080B0F] border border-[#151D27] rounded-lg px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  aiState.alignmentBadge === 'SELARI'
                    ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {aiState.alignmentBadge}
              </span>
              <span className="text-slate-200">{aiState.alignmentHeadline}</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <span>
                S <strong className="text-blue-300">{mtfTrends[1]?.nearestS?.toFixed(2) ?? '--'}</strong>
              </span>
              <span>·</span>
              <span>
                R <strong className="text-red-300">{mtfTrends[1]?.nearestR?.toFixed(2) ?? '--'}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedMtfDetail((prev) => (prev ? null : timeframe))}
                className="ml-1 inline-flex items-center gap-0.5 text-[#00E676] hover:underline cursor-pointer font-sans"
              >
                {selectedMtfDetail ? (
                  <>
                    {t.closeDetail} <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    {t.showDetail} <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Per-Timeframe Technical Reasons Drawer (M5/M15/M30/H1/H4 Score, HH/HL, EMA20/50, ATR, MACD, RSI, ADX) */}
          {activeMtfReason && (
            <div className="bg-[#070A0F] border border-[#1D2836] rounded-lg px-3.5 py-2.5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-slate-300 border-b border-[#141D28] pb-2">
                <span className="font-bold text-white">{activeMtfReason.timeframe}</span>
                <span>
                  {t.scoreWord}{' '}
                  <strong
                    className={
                      activeMtfReason.tfScore > 0
                        ? 'text-[#00E676]'
                        : activeMtfReason.tfScore < 0
                          ? 'text-rose-400'
                          : 'text-amber-300'
                    }
                  >
                    {activeMtfReason.tfScore > 0
                      ? `+${activeMtfReason.tfScore}`
                      : activeMtfReason.tfScore}
                  </strong>
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-white font-semibold">{activeMtfReason.structureLabel}</span>
                <span className="text-slate-500">·</span>
                <span>
                  EMA20 <strong className="text-sky-300">{activeMtfReason.ema20.toFixed(2)}</strong> / EMA50{' '}
                  <strong className="text-slate-200">{activeMtfReason.ema50.toFixed(2)}</strong>
                </span>
                <span className="text-slate-500">·</span>
                <span>
                  ATR <strong className="text-white">{activeMtfReason.atr14.toFixed(2)}</strong>
                </span>
                <span className="text-slate-500">·</span>
                <span>
                  S <strong className="text-blue-300">{activeMtfReason.nearestS.toFixed(2)}</strong> · R{' '}
                  <strong className="text-red-300">{activeMtfReason.nearestR.toFixed(2)}</strong>
                </span>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-[11.5px] text-slate-300">
                {activeMtfReason.reasons.map((r) => (
                  <li key={r} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* PRIMARY DESKTOP CHART-FIRST GRID */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT / MAIN COLUMN: Interactive Chart + Active H1 Zones */}
          <div className="lg:col-span-8 space-y-4">
            <InteractiveCandlestickChart
              candles={activeTfCandles}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              chartViewMode={chartViewMode}
              onChartViewModeChange={setChartViewMode}
              zones={h1Zones}
              nearestBuyZone={aiState.nearestBuyZone}
              nearestSellZone={aiState.nearestSellZone}
              distanceToBuyZonePips={aiState.distanceToBuyZonePips}
              distanceToSellZonePips={aiState.distanceToSellZonePips}
              structures={chartStructures}
              breakouts={chartBreakouts}
              entryMarkers={entryMarkers}
              currentPrice={snapshot.lastPrice}
              activeKillzone={killzoneInfo.activeWindow}
              updatedAtMs={snapshot.updatedAtMs}
              showEma={showEma}
              onToggleEma={() => setShowEma((v) => !v)}
              lang={lang}
            />

            {/* Confirmed H1 Zones List (Clean Rows matching reference) */}
            <div className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                    {t.activeZonesTitle}
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {t.widthLabel}: <strong className="text-white">{config.zoneWidthPips} pip</strong> · USD{' '}
                  <strong className="text-white">{config.usdPerPip.toFixed(2)}</strong>/pip ($
                  {(config.zoneWidthPips * config.usdPerPip).toFixed(2)})
                </span>
              </div>

              <div className="divide-y divide-[#151D27] border border-[#18202B] rounded-lg overflow-hidden">
                {h1Zones.map((z) => {
                  const isBuy = z.side === 'BUY';
                  const distUsd =
                    snapshot.lastPrice < z.priceLow
                      ? z.priceLow - snapshot.lastPrice
                      : snapshot.lastPrice > z.priceHigh
                        ? snapshot.lastPrice - z.priceHigh
                        : 0;
                  const distPips = Math.round((distUsd / config.usdPerPip) * 10) / 10;

                  return (
                    <div
                      key={z.id}
                      className="px-3 py-2.5 bg-[#080B0F] hover:bg-[#0F151E] flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`text-[10.5px] font-bold px-2 py-0.5 rounded uppercase shrink-0 ${
                            isBuy
                              ? 'bg-blue-600/25 text-blue-300 border border-blue-500/40'
                              : 'bg-red-600/25 text-red-300 border border-red-500/40'
                          }`}
                        >
                          {z.side}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {formatZoneBadgeLabel(z)}
                          </div>
                          <div className="text-[10.5px] text-slate-500">
                            {z.source} · {z.touches} {t.touchesWord}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`font-mono text-xs font-bold ${
                            isBuy ? 'text-blue-300' : 'text-red-300'
                          }`}
                        >
                          {z.priceLow.toFixed(2)} – {z.priceHigh.toFixed(2)}
                        </div>
                        <div className="text-[10.5px] font-mono text-slate-400">
                          {distPips === 0 ? t.inZone : `${distPips.toFixed(1)} ${t.pipsAway}`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR: AI Engine + Separate SL/TP Trade Levels + MYT Killzones */}
          <div className="lg:col-span-4 space-y-4">
            {/* PANEL 1: AI ENGINE */}
            <div className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                    AI Engine
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Pengesahan M15 Close</span>
              </div>

              <div className="grid grid-cols-2 gap-3 items-stretch">
                <div
                  className={`rounded-lg p-3 border flex flex-col justify-center items-center ${
                    aiState.status === 'BUY'
                      ? 'bg-blue-600/20 border-blue-500/60 text-blue-300'
                      : aiState.status === 'SELL'
                        ? 'bg-red-600/20 border-red-500/60 text-red-300'
                        : 'bg-slate-800/40 border-slate-600/50 text-slate-200'
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-widest text-slate-400 mb-0.5">
                    Status Isyarat
                  </span>
                  <span className="text-2xl font-black tracking-wide">{aiState.status}</span>
                </div>

                <div className="rounded-lg p-3 bg-[#080B0F] border border-[#1B2430] flex flex-col justify-center">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">
                      {t.confluenceScore}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Ambang {aiState.threshold}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span
                      className={`text-2xl font-black font-mono ${
                        aiState.confluenceScore >= aiState.threshold
                          ? 'text-[#00E676]'
                          : 'text-amber-300'
                      }`}
                    >
                      {aiState.confluenceScore}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">/ 100</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#151D27] rounded-full mt-2 overflow-hidden relative">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${aiState.confluenceScore}%`,
                        backgroundColor:
                          aiState.confluenceScore >= aiState.threshold ? '#00E676' : '#F59E0B',
                      }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white"
                      style={{ left: `${aiState.threshold}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#080B0F] border border-[#151D27] rounded-lg px-3 py-2">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Ambang Konfluens (Lalai 60)</span>
                  <span className="font-mono font-bold text-[#00E676]">
                    {config.confluenceThreshold}
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={90}
                  step={5}
                  value={config.confluenceThreshold}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, confluenceThreshold: Number(e.target.value) }))
                  }
                  className="w-full accent-[#00E676] cursor-pointer h-1.5"
                />
              </div>

              <div className="text-xs text-slate-300 leading-relaxed bg-[#080B0F] border border-[#151D27] rounded-lg p-3">
                {aiState.biasSummary}
              </div>

              <div className="flex items-center justify-between bg-[#080B0F] border border-[#1B2430] rounded-lg px-3 py-2.5 text-xs">
                <span className="text-slate-400">{t.nearestActiveZone}</span>
                <div className="text-right">
                  <div className="font-mono font-bold text-white">
                    {aiState.distanceToNearestZonePips === 0
                      ? '0.0 pip (Dalam Zon)'
                      : `${aiState.distanceToNearestZonePips.toFixed(1)} pip`}
                  </div>
                  {aiState.nearestZone && (
                    <div
                      className={`text-[10px] font-semibold ${
                        aiState.nearestZone.side === 'BUY' ? 'text-blue-400' : 'text-red-400'
                      }`}
                    >
                      {formatZoneBadgeLabel(aiState.nearestZone)} ·{' '}
                      {aiState.nearestZone.priceLow.toFixed(2)}–
                      {aiState.nearestZone.priceHigh.toFixed(2)}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                {aiState.factors.map((f) => (
                  <div
                    key={f.label}
                    className="flex items-center justify-between text-[11px] py-1 border-b border-[#141B24] last:border-0"
                  >
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          f.passed ? 'text-[#00E676]' : 'text-slate-600'
                        }`}
                      />
                      <div>
                        <div className="text-slate-200 font-medium">{f.label}</div>
                        <div className="text-[10px] text-slate-500">{f.detail}</div>
                      </div>
                    </div>
                    <span className="font-mono text-slate-300 shrink-0 ml-2">
                      {f.points}/{f.maxPoints}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* PANEL 2: TRADE LEVELS (Strictly Separate from Confluence Score) */}
            <div className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                    Tahap Dagangan (SL &amp; TP)
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    tradeLevels.direction === 'BUY'
                      ? 'bg-blue-600/25 text-blue-300 border border-blue-500/40'
                      : 'bg-red-600/25 text-red-300 border border-red-500/40'
                  }`}
                >
                  {tradeLevels.isPreview
                    ? `${t.previewWord} ${tradeLevels.direction}`
                    : `${t.activeWord} ${tradeLevels.direction}`}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs bg-[#080B0F] border border-[#151D27] rounded-lg px-3 py-2">
                <span className="text-slate-400">{t.entryRef}</span>
                <span className="font-mono font-bold text-white">
                  {tradeLevels.entryPrice.toFixed(2)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg p-2.5 bg-rose-950/30 border border-rose-500/40">
                  <div className="flex items-center justify-between text-[10px] text-rose-300 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" /> SL
                    </span>
                    <span className="font-mono">-{tradeLevels.slPips} pip</span>
                  </div>
                  <div className="font-mono text-sm font-bold text-white mt-1">
                    {tradeLevels.slPrice.toFixed(2)}
                  </div>
                </div>

                <div className="rounded-lg p-2.5 bg-[#00E676]/10 border border-[#00E676]/35">
                  <div className="flex items-center justify-between text-[10px] text-[#00E676] font-semibold">
                    <span>TP1</span>
                    <span className="font-mono">+{tradeLevels.tp1Pips} pip</span>
                  </div>
                  <div className="font-mono text-sm font-bold text-white mt-1">
                    {tradeLevels.tp1Price.toFixed(2)}
                  </div>
                </div>

                <div className="rounded-lg p-2.5 bg-[#00E676]/10 border border-[#00E676]/35">
                  <div className="flex items-center justify-between text-[10px] text-[#00E676] font-semibold">
                    <span>TP2</span>
                    <span className="font-mono">+{tradeLevels.tp2Pips} pip</span>
                  </div>
                  <div className="font-mono text-sm font-bold text-white mt-1">
                    {tradeLevels.tp2Price.toFixed(2)}
                  </div>
                </div>

                <div className="rounded-lg p-2.5 bg-[#00E676]/15 border border-[#00E676]/50">
                  <div className="flex items-center justify-between text-[10px] text-[#00E676] font-semibold">
                    <span>TP3</span>
                    <span className="font-mono">+{tradeLevels.tp3Pips} pip</span>
                  </div>
                  <div className="font-mono text-sm font-bold text-white mt-1">
                    {tradeLevels.tp3Price.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center justify-between pt-0.5">
                <span>{t.riskTargetFooter}</span>
                <span>USD {config.usdPerPip.toFixed(2)}/pip</span>
              </div>
            </div>

            {/* PANEL 3: FIXED MYT KILLZONES */}
            <div className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                    {t.killzoneTitle}
                  </h2>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    killzoneInfo.activeWindow
                      ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                  }`}
                >
                  {killzoneInfo.activeWindow ? `${killzoneInfo.activeWindow.name} ${t.activeSuffix}` : 'CLOSED'}
                </span>
              </div>

              <div className="space-y-2">
                {killzoneInfo.windows.map((kz) => (
                  <div
                    key={kz.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs ${
                      kz.isActive
                        ? 'bg-[#00E676]/12 border-[#00E676]/50 text-white'
                        : 'bg-[#080B0F] border-[#151D27] text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          kz.isActive ? 'bg-[#00E676] animate-pulse' : 'bg-slate-600'
                        }`}
                      />
                      <span className="font-semibold">{kz.name}</span>
                    </div>
                    <span className="font-mono text-[11px]">{kz.label}</span>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <div className="relative h-2 bg-[#141B24] rounded-full overflow-hidden">
                  {killzoneInfo.windows.map((kz) => (
                    <div
                      key={kz.id}
                      className={`absolute top-0 bottom-0 ${
                        kz.isActive ? 'bg-[#00E676]' : 'bg-[#00E676]/30'
                      }`}
                      style={{
                        left: `${(kz.startHour / 24) * 100}%`,
                        width: `${((kz.endHour - kz.startHour) / 24) * 100}%`,
                      }}
                    />
                  ))}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_6px_#fff]"
                    style={{ left: `${(killzoneInfo.mytHourDecimal / 24) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                  <span>00:00</span>
                  <span>08:00</span>
                  <span>15:00</span>
                  <span>21:00</span>
                  <span>24:00</span>
                </div>
              </div>
            </div>
          </div>
        </section>
          </>
        )}

        {/* TAB 2: PERFORMANCE METRICS & CARD-ROW SIGNAL HISTORY */}
        {activeTab === 'history' && (
        <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#00E676]" />
              <h2 className="text-sm sm:text-base font-bold text-white">
                {t.perfHistoryTitle}
              </h2>
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                {t.perfHistorySub}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center bg-[#080B0F] border border-[#1B2430] rounded-lg p-1 gap-1">
                {(['Hari', 'Minggu', 'Bulan', 'Semua'] as HistoryPeriodFilter[]).map((p) => {
                  const active = periodFilter === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriodFilter(p)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#00E676] text-[#05070A]'
                          : 'text-slate-300 hover:text-white hover:bg-[#141C26]'
                      }`}
                    >
                      {t.periodLabels[p]}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center bg-[#080B0F] border border-[#1B2430] rounded-lg p-1 gap-1">
                <Filter className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5" />
                {(['Semua', 'BUY', 'SELL'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setDirectionFilter(dir)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      directionFilter === dir
                        ? dir === 'BUY'
                          ? 'bg-blue-600 text-white'
                          : dir === 'SELL'
                            ? 'bg-red-600 text-white'
                            : 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {dir === 'Semua' ? t.dirAllLabel : dir}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* KPI Summary Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="bg-[#080B0F] border border-[#1B2430] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Win Rate</div>
              <div className="text-xl font-black font-mono text-[#00E676] mt-0.5">
                {perfStats.winRate.toFixed(1)}%
              </div>
            </div>

            <div className="bg-[#080B0F] border border-[#1B2430] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Total Signals</div>
              <div className="text-xl font-black font-mono text-white mt-0.5">
                {perfStats.totalSignals}
              </div>
            </div>

            <div className="bg-[#080B0F] border border-[#1B2430] rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Net Pips</div>
              <div
                className={`text-xl font-black font-mono mt-0.5 ${
                  perfStats.netPips >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                }`}
              >
                {perfStats.netPips >= 0 ? '+' : ''}
                {perfStats.netPips.toFixed(1)}
              </div>
            </div>

            <div className="bg-[#080B0F] border border-[#00E676]/25 rounded-lg p-3">
              <div className="text-[11px] text-slate-400">TP Hit</div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-xl font-black font-mono text-[#00E676]">
                  {perfStats.tpHitCount}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  ({perfStats.tpHitPct.toFixed(0)}%)
                </span>
              </div>
            </div>

            <div className="bg-[#080B0F] border border-amber-500/25 rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Breakeven</div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-xl font-black font-mono text-amber-300">
                  {perfStats.breakevenCount}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  ({perfStats.breakevenPct.toFixed(0)}%)
                </span>
              </div>
            </div>

            <div className="bg-[#080B0F] border border-rose-500/25 rounded-lg p-3">
              <div className="text-[11px] text-slate-400">Stop Loss</div>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-xl font-black font-mono text-rose-400">
                  {perfStats.stopLossCount}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  ({perfStats.stopLossPct.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Card-Row Signal History (Clean mobile & desktop list with A+/A/B grade badges) */}
          <div className="space-y-2">
            {displayedSignals.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 bg-[#080B0F] border border-[#18202B] rounded-lg">
                {t.noSignalsFound}
              </div>
            ) : (
              displayedSignals.map((sig) => {
                const isBuy = sig.direction === 'BUY';
                const isWin = sig.pips > 0;
                const isLoss = sig.pips < 0;
                const grade = getSignalGrade(sig.confluenceScore);

                return (
                  <button
                    key={sig.id}
                    type="button"
                    onClick={() => setSelectedSignal(sig)}
                    className="w-full text-left bg-[#080B0F] hover:bg-[#0E141D] border border-[#18202B] hover:border-[#00E676]/45 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    {/* Left: BUY/SELL Square Badge + Details */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-lg flex items-center justify-center font-black text-xs shrink-0 border ${
                          isBuy
                            ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                            : 'bg-red-600/20 border-red-500/50 text-red-300'
                        }`}
                      >
                        {sig.direction}
                      </div>

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-white">XAUUSD</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#141C26] text-slate-300 font-mono text-[10px]">
                            M15
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                              grade === 'A+'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                                : grade === 'A'
                                  ? 'bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/35'
                                  : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {grade}
                          </span>
                          <span className="font-mono text-xs text-slate-200 font-semibold">
                            @ {sig.entryPrice.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                          <span className="font-mono">{formatMytShort(sig.timestampMs)} MYT</span>
                          <span>·</span>
                          <span className="text-slate-300">
                            {sig.zoneLabel} ({sig.structureLabel})
                          </span>
                          <span className="hidden sm:inline">·</span>
                          <span className="hidden sm:inline">{sig.session}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Outcome Pill + Pips */}
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          isWin
                            ? 'bg-[#00E676]/15 text-[#00E676]'
                            : isLoss
                              ? 'bg-rose-500/15 text-rose-400'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {isWin ? `WIN · ${sig.outcome}` : isLoss ? 'LOSS' : 'BE'}
                      </span>
                      <div
                        className={`font-mono text-xs sm:text-sm font-bold mt-0.5 ${
                          isWin ? 'text-[#00E676]' : isLoss ? 'text-rose-400' : 'text-amber-300'
                        }`}
                      >
                        {sig.pips > 0 ? `+${sig.pips.toFixed(1)}` : sig.pips.toFixed(1)} pip
                      </div>
                      <div className="text-[10px] text-slate-500 group-hover:text-[#00E676] transition-colors mt-0.5">
                        {lang === 'en' ? 'View details ›' : 'Lihat butiran ›'}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
        )}

        {/* TAB 3: SMART LOT MANAGER */}
        {activeTab === 'lot' && (
          <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#18202B] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    SMART LOT MANAGER
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                  {lang === 'en' ? (
                    <>
                      Calculate the exact lot size to use based on your account capital and risk tolerance.
                      Formula uses a strict <strong className="text-white">{lotSlPips}-pip Stop Loss</strong>{' '}
                      (XAU/USD standard: 1.00 lot = ${(config.usdPerPip * 100).toFixed(2)}/pip).
                    </>
                  ) : (
                    <>
                      Kira saiz lot tepat mengikut modal akaun dan tahap risiko anda. Formula menggunakan{' '}
                      <strong className="text-white">Stop Loss {lotSlPips} pip</strong> (standard XAU/USD:
                      1.00 lot = ${(config.usdPerPip * 100).toFixed(2)}/pip).
                    </>
                  )}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#080B0F] border border-[#1B2430]">
                {[30, 60].map((slVal) => (
                  <button
                    key={slVal}
                    type="button"
                    onClick={() => setLotSlPips(slVal)}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-colors cursor-pointer ${
                      lotSlPips === slVal
                        ? 'bg-[#00E676] text-[#05070A]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    SL {slVal} pip
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Calculator Card */}
              <div className="lg:col-span-6 bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 sm:p-5 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="smart-lot-capital"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    {lang === 'en' ? 'ACCOUNT CAPITAL ($)' : 'MODAL AKAUN ($)'}
                  </label>
                  <input
                    id="smart-lot-capital"
                    type="number"
                    min="0"
                    step="10"
                    value={lotCapitalInput}
                    onChange={(e) => setLotCapitalInput(e.target.value)}
                    placeholder="1000"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-white font-mono text-base"
                  />
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {[100, 300, 500, 1000, 5000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setLotCapitalInput(String(amt))}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors cursor-pointer ${
                          Number(lotCapitalInput) === amt
                            ? 'bg-[#00E676]/15 border-[#00E676]/60 text-[#00E676] font-bold'
                            : 'bg-[#0D131B] border-[#1E293B] text-slate-400 hover:text-white'
                        }`}
                      >
                        ${amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="smart-lot-risk"
                    className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    {lang === 'en' ? 'RISK LEVEL' : 'TAHAP RISIKO'}
                  </label>
                  <select
                    id="smart-lot-risk"
                    value={lotRiskTier}
                    onChange={(e) => setLotRiskTier(e.target.value as RiskTierId)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-white text-sm font-medium cursor-pointer"
                  >
                    {RISK_TIERS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {lang === 'en' ? r.labelEn : r.labelBm}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Recommended Lot Size Display Box */}
                <div className="rounded-xl p-5 bg-[#05070A] border border-[#00E676]/40 text-center space-y-1.5 shadow-[0_0_24px_rgba(0,230,118,0.08)]">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-[#00E676]">
                    {lang === 'en' ? 'RECOMMENDED LOT SIZE' : 'SAIZ LOT DISYORKAN'}
                  </div>
                  <div className="text-4xl sm:text-5xl font-black font-mono text-white tracking-tight">
                    {lotCalc.recommendedLot.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-400">
                    {!lotCalc.valid
                      ? lang === 'en'
                        ? 'Enter capital to calculate.'
                        : 'Masukkan modal untuk mengira.'
                      : lotCalc.recommendedLot < 0.01
                        ? lang === 'en'
                          ? `Capital too small for ${lotSlPips}-pip SL at ${lotCalc.tier.pct}% risk (min 0.01 lot).`
                          : `Modal terlalu kecil untuk SL ${lotSlPips} pip pada risiko ${lotCalc.tier.pct}% (min 0.01 lot).`
                        : lang === 'en'
                          ? `Max risk $${lotCalc.riskUsd.toFixed(2)} (${lotCalc.tier.pct}%) · $${lotCalc.usdPerPipActual.toFixed(2)}/pip`
                          : `Risiko maks $${lotCalc.riskUsd.toFixed(2)} (${lotCalc.tier.pct}%) · $${lotCalc.usdPerPipActual.toFixed(2)}/pip`}
                  </div>
                </div>
              </div>

              {/* Right Breakdown & Tier Comparison */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {lang === 'en' ? 'Risk Tier Comparison' : 'Perbandingan Tahap Risiko'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {lotCalc.tierLots.map((item) => {
                      const selected = item.id === lotRiskTier;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLotRiskTier(item.id)}
                          className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#00E676]/12 border-[#00E676]/60'
                              : 'bg-[#05070A] border-[#1B2430] hover:border-slate-600'
                          }`}
                        >
                          <div className="text-[11px] font-bold text-slate-300">
                            {lang === 'en' ? item.shortEn : item.shortBm}
                          </div>
                          <div className="text-2xl font-black font-mono text-white mt-1">
                            {item.lot.toFixed(2)}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {lang === 'en' ? 'Risk' : 'Risiko'}: ${item.riskUsd.toFixed(2)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {lang === 'en'
                      ? 'Projected Payout at Recommended Lot'
                      : 'Unjuran Pulangan pada Lot Disyorkan'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono">
                    <div className="rounded-lg p-3 bg-rose-500/10 border border-rose-500/35">
                      <div className="text-[10px] text-rose-300 font-bold">SL (-{lotSlPips}p)</div>
                      <div className="text-sm font-black text-white mt-1">
                        -${(lotCalc.usdPerPipActual * lotSlPips).toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-lg p-3 bg-[#00E676]/10 border border-[#00E676]/30">
                      <div className="text-[10px] text-[#00E676] font-bold">
                        TP1 (+{tradeLevels.tp1Pips}p)
                      </div>
                      <div className="text-sm font-black text-white mt-1">
                        +${lotCalc.tp1Usd.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-lg p-3 bg-[#00E676]/12 border border-[#00E676]/40">
                      <div className="text-[10px] text-[#00E676] font-bold">
                        TP2 (+{tradeLevels.tp2Pips}p)
                      </div>
                      <div className="text-sm font-black text-white mt-1">
                        +${lotCalc.tp2Usd.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-lg p-3 bg-[#00E676]/15 border border-[#00E676]/55">
                      <div className="text-[10px] text-[#00E676] font-bold">
                        TP3 (+{tradeLevels.tp3Pips}p)
                      </div>
                      <div className="text-sm font-black text-white mt-1">
                        +${lotCalc.tp3Usd.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 2: PERFORMANCE (OVERALL PERFORMANCE) */}
        {activeTab === 'performance' && (
          <div className="space-y-4">
            <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-6 space-y-5">
              {/* Header + Period Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    {lang === 'en' ? 'OVERALL PERFORMANCE' : 'PRESTASI KESELURUHAN'}
                  </h2>
                </div>

                <div className="inline-flex items-center bg-[#080B0F] border border-[#1B2430] rounded-full p-1 gap-1">
                  {(['Hari', 'Minggu', 'Bulan', 'Semua'] as HistoryPeriodFilter[]).map((pKey) => {
                    const active = periodFilter === pKey;
                    return (
                      <button
                        key={pKey}
                        type="button"
                        onClick={() => setPeriodFilter(pKey)}
                        className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#00E676] text-[#05070A]'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {t.periodLabels[pKey]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Donut Win Rate Ring + TP Hits / Break-Even / Stop Loss Breakdown */}
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#080B0F] border border-[#18202B] rounded-xl p-4 sm:p-5">
                {(() => {
                  const r = 46;
                  const circ = 2 * Math.PI * r;
                  const pct = Math.max(0, Math.min(100, perfStats.winRate));
                  const dashOffset = circ * (1 - pct / 100);
                  return (
                    <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 112 112">
                        <circle
                          cx="56"
                          cy="56"
                          r={r}
                          fill="none"
                          stroke="#18202B"
                          strokeWidth="10"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r={r}
                          fill="none"
                          stroke="#00E676"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={circ}
                          strokeDashoffset={dashOffset}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-black font-mono text-white">
                          {perfStats.winRate.toFixed(0)}%
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          WIN RATE
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex-1 w-full space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-[#141C26] pb-2">
                    <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00E676]" />
                      TP Hits
                    </span>
                    <span className="font-mono font-bold text-[#00E676]">
                      {perfStats.tpHitCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#141C26] pb-2">
                    <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      Break-Even
                    </span>
                    <span className="font-mono font-bold text-amber-300">
                      {perfStats.breakevenCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#141C26] pb-2">
                    <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      Stop Loss
                    </span>
                    <span className="font-mono font-bold text-rose-400">
                      {perfStats.stopLossCount}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono pt-0.5">
                    {perfStats.totalSignals}{' '}
                    {lang === 'en' ? 'signals recorded' : 'isyarat direkodkan'}
                  </div>
                </div>
              </div>

              {/* Combined WIN RATE % Line + PIPS / DAY Bar Chart */}
              <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-4 space-y-3">
                {(() => {
                  const W = 720;
                  const H = 220;
                  const padL = 42;
                  const padR = 18;
                  const padT = 18;
                  const padB = 28;
                  const plotW = W - padL - padR;
                  const plotH = H - padT - padB;
                  const pts = dailyPerfSeries;
                  const maxAbsPips = Math.max(40, ...pts.map((d) => Math.abs(d.netPips)));
                  const stepX = pts.length > 0 ? plotW / pts.length : plotW;

                  const linePoints = pts
                    .map((d, i) => {
                      const cx = padL + i * stepX + stepX * 0.5;
                      const cy = padT + (1 - Math.min(100, Math.max(0, d.winRate)) / 100) * plotH;
                      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
                    })
                    .join(' ');

                  const areaPath =
                    pts.length > 0
                      ? `M ${(padL + stepX * 0.5).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
                        pts
                          .map((d, i) => {
                            const cx = padL + i * stepX + stepX * 0.5;
                            const cy = padT + (1 - Math.min(100, Math.max(0, d.winRate)) / 100) * plotH;
                            return `L ${cx.toFixed(1)},${cy.toFixed(1)}`;
                          })
                          .join(' ') +
                        ` L ${(padL + (pts.length - 1) * stepX + stepX * 0.5).toFixed(1)},${(padT + plotH).toFixed(1)} Z`
                      : '';

                  return (
                    <div className="w-full overflow-x-auto">
                      <svg
                        viewBox={`0 0 ${W} ${H}`}
                        className="w-full min-w-[460px] h-56 select-none"
                      >
                        <defs>
                          <linearGradient id="wrAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00E676" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#00E676" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {[0, 25, 50, 75, 100].map((pctTick) => {
                          const y = padT + (1 - pctTick / 100) * plotH;
                          return (
                            <g key={pctTick}>
                              <line
                                x1={padL}
                                y1={y}
                                x2={W - padR}
                                y2={y}
                                stroke="rgba(148,163,184,0.12)"
                                strokeDasharray="3 3"
                              />
                              <text
                                x={padL - 8}
                                y={y + 3}
                                textAnchor="end"
                                fill="#64748B"
                                fontSize="10"
                                fontFamily="monospace"
                              >
                                {pctTick}%
                              </text>
                            </g>
                          );
                        })}

                        {/* PIPS / DAY Bars */}
                        {pts.map((d, i) => {
                          const cx = padL + i * stepX + stepX * 0.5;
                          const barW = Math.min(28, stepX * 0.34);
                          const ratio = Math.min(1, Math.abs(d.netPips) / maxAbsPips);
                          const barH = Math.max(8, ratio * plotH * 0.85);
                          const barY = padT + plotH - barH;
                          const isPos = d.netPips >= 0;
                          return (
                            <g key={d.label}>
                              <rect
                                x={cx - barW / 2}
                                y={barY}
                                width={barW}
                                height={barH}
                                rx="4"
                                fill={isPos ? 'rgba(0, 230, 118, 0.28)' : 'rgba(244, 63, 94, 0.3)'}
                                stroke={isPos ? '#00E676' : '#F43F5E'}
                                strokeWidth="1"
                              >
                                <title>{`${d.label}: Win Rate ${d.winRate}% · ${d.netPips >= 0 ? '+' : ''}${d.netPips} pips (${d.total} signals)`}</title>
                              </rect>
                              <text
                                x={cx}
                                y={H - 8}
                                textAnchor="middle"
                                fill="#94A3B8"
                                fontSize="10"
                                fontFamily="monospace"
                              >
                                {d.label}
                              </text>
                            </g>
                          );
                        })}

                        {/* WIN RATE % Area & Line */}
                        {areaPath && <path d={areaPath} fill="url(#wrAreaGrad)" />}
                        {pts.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#00E676"
                            strokeWidth="2.4"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={linePoints}
                          />
                        )}
                        {pts.map((d, i) => {
                          const cx = padL + i * stepX + stepX * 0.5;
                          const cy = padT + (1 - Math.min(100, Math.max(0, d.winRate)) / 100) * plotH;
                          return (
                            <circle
                              key={`dot-${d.label}`}
                              cx={cx}
                              cy={cy}
                              r="4"
                              fill="#05070A"
                              stroke="#00E676"
                              strokeWidth="2.2"
                            >
                              <title>{`${d.label}: Win Rate ${d.winRate}% · ${d.netPips >= 0 ? '+' : ''}${d.netPips} pips`}</title>
                            </circle>
                          );
                        })}
                      </svg>
                    </div>
                  );
                })()}

                <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-0.5 bg-[#00E676] inline-block" />
                    WIN RATE %
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#00E676]/30 border border-[#00E676] inline-block" />
                    PIPS / DAY
                  </span>
                </div>
              </div>

              {/* 3 Bottom Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 text-center">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    TOTAL SIGNALS
                  </div>
                  <div className="text-2xl font-black font-mono text-white mt-1">
                    {perfStats.totalSignals}
                  </div>
                </div>
                <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 text-center">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    WIN RATE
                  </div>
                  <div className="text-2xl font-black font-mono text-[#00E676] mt-1">
                    {perfStats.winRate.toFixed(1)}%
                  </div>
                </div>
                <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 text-center">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    NET PIPS
                  </div>
                  <div
                    className={`text-2xl font-black font-mono mt-1 ${
                      perfStats.netPips >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                    }`}
                  >
                    {perfStats.netPips >= 0 ? '+' : ''}
                    {perfStats.netPips.toFixed(1)}
                  </div>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* SECTION 4: NEWS (HIGH-IMPACT USD NEWS · MYT) */}
        {activeTab === 'news' && (
            <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#00E676]" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                    HIGH-IMPACT USD NEWS · MYT
                  </h3>
                </div>
                <span className="text-[10.5px] font-mono text-slate-500">
                  {lang === 'en' ? 'Reference Macro Schedule' : 'Jadual Makro Rujukan'}
                </span>
              </div>

              <div className="divide-y divide-[#151D27] border border-[#18202B] rounded-xl overflow-hidden">
                {highImpactUsdNews.map((item) => {
                  const active = item.id === selectedNewsItem.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedNewsId(item.id)}
                      className={`w-full text-left px-3.5 py-3 flex flex-wrap items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#101824] border-l-2 border-l-[#00E676]'
                          : 'bg-[#080B0F] hover:bg-[#0F151E]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-600/20 text-red-400 border border-red-500/40 shrink-0 mt-0.5">
                          HIGH
                        </span>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-white">{item.title}</div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            Prev: <span className="text-slate-200">{item.prev}</span> · Est:{' '}
                            <span className="text-[#00E676]">{item.est}</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">{item.timeMyt}</span>
                    </button>
                  );
                })}
              </div>
            </section>

        )}

        {/* SECTION 5: NEWS AI (NEWS OUTLOOK SCENARIOS) */}
        {activeTab === 'news-ai' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 bg-[#0B0F14] border border-[#1B2430] rounded-xl p-2">
                {highImpactUsdNews.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedNewsId(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-colors cursor-pointer ${
                      selectedNewsItem.id === item.id
                        ? 'bg-[#00E676] text-[#05070A]'
                        : 'bg-[#080B0F] text-slate-300 hover:text-white border border-[#1B2430]'
                    }`}
                  >
                    {item.tag} · {item.title}
                  </button>
                ))}
              </div>
            {/* NEWS OUTLOOK CARD (Dynamic Scenarios from Nearest H1 SELL/BUY Zones + H1 EMA50) */}
            {(() => {
              const sellRange = aiState.nearestSellZone
                ? `${aiState.nearestSellZone.priceLow.toFixed(2)}–${aiState.nearestSellZone.priceHigh.toFixed(2)}`
                : `${(snapshot.lastPrice + 10).toFixed(2)}–${(snapshot.lastPrice + 13).toFixed(2)}`;
              const buyRange = aiState.nearestBuyZone
                ? `${aiState.nearestBuyZone.priceLow.toFixed(2)}–${aiState.nearestBuyZone.priceHigh.toFixed(2)}`
                : `${(snapshot.lastPrice - 13).toFixed(2)}–${(snapshot.lastPrice - 10).toFixed(2)}`;
              const h1TrendObj = mtfTrends.find((x) => x.timeframe === 'H1');
              const aboveH1Ema50 = h1TrendObj ? snapshot.lastPrice >= h1TrendObj.ema50 : false;
              const isBuyOutlook = selectedNewsItem.preReleaseBias === 'BUY';

              return (
                <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#00E676]" />
                    <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                      {lang === 'en' ? 'NEWS OUTLOOK' : 'TINJAUAN BERITA (NEWS OUTLOOK)'}
                    </h3>
                  </div>

                  <div
                    className={`rounded-xl bg-[#080B0F] border border-[#1B2430] border-l-4 ${
                      isBuyOutlook ? 'border-l-blue-500' : 'border-l-red-500'
                    } p-4 space-y-4`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1.5 rounded-lg bg-[#121926] border border-[#243142] text-xs font-black font-mono text-white">
                          {selectedNewsItem.tag}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-white">
                            {lang === 'en' ? selectedNewsItem.categoryEn : selectedNewsItem.categoryBm}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {selectedNewsItem.timeMyt}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase font-mono border ${
                          selectedNewsItem.status === 'DONE'
                            ? 'bg-slate-800/80 text-slate-300 border-slate-700'
                            : 'bg-[#00E676]/15 text-[#00E676] border-[#00E676]/40'
                        }`}
                      >
                        {selectedNewsItem.status}
                      </span>
                    </div>

                    {/* Prev / Est / Act Table Row */}
                    <div className="grid grid-cols-12 items-center gap-2 text-xs border-y border-[#151D27] py-2.5">
                      <div className="col-span-6 text-slate-200 font-medium">
                        {selectedNewsItem.title}
                      </div>
                      <div className="col-span-2 text-right font-mono">
                        <div className="text-[9.5px] text-slate-500">PREV</div>
                        <div className="text-slate-200 font-semibold">{selectedNewsItem.prev}</div>
                      </div>
                      <div className="col-span-2 text-right font-mono">
                        <div className="text-[9.5px] text-slate-500">EST</div>
                        <div className="text-[#00E676] font-semibold">{selectedNewsItem.est}</div>
                      </div>
                      <div className="col-span-2 text-right font-mono">
                        <div className="text-[9.5px] text-slate-500">ACT</div>
                        <div className="text-slate-400 font-semibold">{selectedNewsItem.act}</div>
                      </div>
                    </div>

                    {/* Pre-release Bias Bar */}
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-black font-mono border shrink-0 ${
                          isBuyOutlook
                            ? 'bg-blue-600/20 border-blue-500/50 text-blue-300'
                            : 'bg-red-600/20 border-red-500/50 text-red-300'
                        }`}
                      >
                        {isBuyOutlook ? '▲ XAUUSD BUY' : '▼ XAUUSD SELL'}
                      </span>
                      <div className="flex-1 min-w-[140px] h-2 rounded-full bg-[#141C26] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isBuyOutlook ? 'bg-blue-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${selectedNewsItem.preReleasePct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {selectedNewsItem.preReleasePct}%{' '}
                        {lang === 'en' ? 'before release' : 'sebelum keluaran'}
                      </span>
                    </div>

                    {/* Actionable Scenarios wired to Live Nearest SELL & BUY Zones */}
                    <div className="space-y-2.5">
                      <div className="rounded-lg bg-[#05070A] border border-red-500/25 px-3.5 py-2.5 space-y-1">
                        <div className="text-xs font-bold">
                          <span className="text-red-400">Actual &gt; Forecast</span>{' '}
                          <span className="text-slate-400 font-normal">
                            {lang === 'en' ? 'USD up, gold down' : 'USD naik, emas turun'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-200 font-mono">
                          {lang === 'en'
                            ? `Sell a retest of ${sellRange}, or a break below ${buyRange}`
                            : `Jual (SELL) pada retest ${sellRange}, atau pecahan di bawah ${buyRange}`}
                        </div>
                      </div>

                      <div className="rounded-lg bg-[#05070A] border border-blue-500/25 px-3.5 py-2.5 space-y-1">
                        <div className="text-xs font-bold">
                          <span className="text-blue-400">Actual &lt; Forecast</span>{' '}
                          <span className="text-slate-400 font-normal">
                            {lang === 'en' ? 'USD down, gold up' : 'USD turun, emas naik'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-200 font-mono">
                          {lang === 'en'
                            ? `Buy a retest of ${buyRange}, or a break above ${sellRange}`
                            : `Beli (BUY) pada retest ${buyRange}, atau pecahan di atas ${sellRange}`}
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Gold Trend Context */}
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lang === 'en' ? selectedNewsItem.forecastNoteEn : selectedNewsItem.forecastNoteBm}{' '}
                      {lang === 'en'
                        ? `Gold is currently trading ${aboveH1Ema50 ? 'above' : 'below'} the H1 50 EMA (${h1TrendObj?.ema50?.toFixed(2) ?? '--'}) and is ${dailyDeltaPct >= 0 ? 'up' : 'down'} ${Math.abs(dailyDeltaPct).toFixed(2)}% on the day. Wait for the first 5-minute candle after the release to close before entering.`
                        : `Emas kini didagangkan ${aboveH1Ema50 ? 'di atas' : 'di bawah'} H1 EMA50 (${h1TrendObj?.ema50?.toFixed(2) ?? '--'}) dan ${dailyDeltaPct >= 0 ? 'naik' : 'turun'} ${Math.abs(dailyDeltaPct).toFixed(2)}% hari ini. Tunggu penutupan lilin M5 pertama selepas keluaran berita sebelum masuk posisi.`}
                    </p>
                  </div>

                  <p className="text-center text-[11px] text-slate-500">
                    {lang === 'en'
                      ? 'Based on market forecasts and the live gold trend. Not financial advice.'
                      : 'Berdasarkan ramalan pasaran dan trend emas semasa. Bukan nasihat kewangan.'}
                  </p>
                </section>
              );
            })()}
          </div>
        )}

        {/* TAB 5: PERSONAL P&L CALENDAR */}
        {activeTab === 'pnl' && (
          <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#18202B] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#00E676]" />
                  <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    {lang === 'en' ? 'PERSONAL P&L CALENDAR' : 'KALENDAR P&L PERIBADI'}
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {lang === 'en'
                    ? 'Click any day on the calendar to log your daily XAU/USD profit or loss (saved on your device).'
                    : 'Klik mana-mana tarikh pada kalendar untuk merekod untung/rugi harian XAU/USD anda (disimpan dalam peranti).'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleImportSignalsToPnl}
                  className="px-3 py-1.5 rounded-lg bg-[#121821] hover:bg-[#1B2430] border border-[#243142] text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  {lang === 'en' ? 'Sync from Signal History' : 'Isi daripada Sejarah Isyarat'}
                </button>
                <div className="inline-flex items-center bg-[#080B0F] border border-[#1B2430] rounded-lg p-1 gap-1 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      if (pnlCalMonth === 0) {
                        setPnlCalMonth(11);
                        setPnlCalYear((y) => y - 1);
                      } else {
                        setPnlCalMonth((m) => m - 1);
                      }
                    }}
                    className="px-2 py-1 rounded hover:bg-[#141C26] text-slate-300 cursor-pointer"
                  >
                    ‹
                  </button>
                  <span className="px-2 font-bold text-white min-w-[110px] text-center">
                    {new Date(Date.UTC(pnlCalYear, pnlCalMonth, 1)).toLocaleString(
                      lang === 'en' ? 'en-US' : 'ms-MY',
                      { month: 'short', year: 'numeric', timeZone: 'UTC' }
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (pnlCalMonth === 11) {
                        setPnlCalMonth(0);
                        setPnlCalYear((y) => y + 1);
                      } else {
                        setPnlCalMonth((m) => m + 1);
                      }
                    }}
                    className="px-2 py-1 rounded hover:bg-[#141C26] text-slate-300 cursor-pointer"
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>

            {/* Monthly KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                  {lang === 'en' ? 'Monthly Net P&L' : 'P&L Bersih Bulanan'}
                </div>
                <div
                  className={`text-xl font-black font-mono mt-0.5 ${
                    pnlMonthStats.netUsd >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                  }`}
                >
                  {pnlMonthStats.netUsd >= 0 ? '+' : '-'}${Math.abs(pnlMonthStats.netUsd).toFixed(2)}
                </div>
              </div>
              <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                  {lang === 'en' ? 'Monthly Pips' : 'Pip Bulanan'}
                </div>
                <div
                  className={`text-xl font-black font-mono mt-0.5 ${
                    pnlMonthStats.netPips >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                  }`}
                >
                  {pnlMonthStats.netPips >= 0 ? '+' : ''}
                  {pnlMonthStats.netPips.toFixed(1)}
                </div>
              </div>
              <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                  {lang === 'en' ? 'Win / Loss Days' : 'Hari Untung / Rugi'}
                </div>
                <div className="text-xl font-black font-mono mt-0.5">
                  <span className="text-[#00E676]">{pnlMonthStats.winDays}W</span>{' '}
                  <span className="text-slate-600">/</span>{' '}
                  <span className="text-rose-400">{pnlMonthStats.lossDays}L</span>
                </div>
              </div>
              <div className="bg-[#080B0F] border border-[#18202B] rounded-xl p-3">
                <div className="text-[10.5px] uppercase tracking-wider text-slate-400 font-semibold">
                  {lang === 'en' ? 'Trades Logged' : 'Jumlah Dagangan'}
                </div>
                <div className="text-xl font-black font-mono text-white mt-0.5">
                  {pnlMonthStats.totalTrades}
                </div>
              </div>
            </div>

            {/* Monthly Goal Progress Bar */}
            <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-3.5 sm:p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-300">
                  {lang === 'en' ? 'MONTHLY GOAL' : 'SASARAN BULANAN'}
                </span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-slate-400">{lang === 'en' ? 'Target ($):' : 'Sasaran ($):'}</span>
                  <input
                    type="number"
                    min="10"
                    step="50"
                    value={monthlyGoalUsd}
                    onChange={(e) => {
                      const val = Math.max(10, Number(e.target.value) || 0);
                      setMonthlyGoalUsd(val);
                      safeStorageSet('xau_cd_monthly_goal', String(val));
                    }}
                    className="w-24 px-2 py-1 rounded bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-right text-white font-mono text-xs"
                  />
                </div>
              </div>
              <div className="h-2 rounded-full bg-[#141C26] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#00E676] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(0, (pnlMonthStats.netUsd / Math.max(1, monthlyGoalUsd)) * 100))}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={pnlMonthStats.netUsd >= 0 ? 'text-[#00E676] font-bold' : 'text-rose-400 font-bold'}>
                  ${pnlMonthStats.netUsd.toFixed(2)}
                </span>
                <span className="text-slate-400">
                  {Math.min(100, Math.max(0, (pnlMonthStats.netUsd / Math.max(1, monthlyGoalUsd)) * 100)).toFixed(1)}% · ${monthlyGoalUsd.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Calendar Grid */}
              <div className="lg:col-span-8 bg-[#080B0F] border border-[#1B2430] rounded-xl p-3 sm:p-4">
                <div className="grid grid-cols-7 gap-1.5 mb-2 text-center text-[10.5px] font-bold uppercase text-slate-500">
                  {(lang === 'en'
                    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                    : ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab']
                  ).map((dLabel) => (
                    <div key={dLabel}>{dLabel}</div>
                  ))}
                </div>
                {(() => {
                  const firstDay = new Date(Date.UTC(pnlCalYear, pnlCalMonth, 1)).getUTCDay();
                  const daysInMonth = new Date(Date.UTC(pnlCalYear, pnlCalMonth + 1, 0)).getUTCDate();
                  const cells: Array<number | null> = [];
                  for (let i = 0; i < firstDay; i++) cells.push(null);
                  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
                  return (
                    <div className="grid grid-cols-7 gap-1.5">
                      {cells.map((dayNum, idx) => {
                        if (dayNum === null) {
                          return <div key={`empty-${idx}`} className="h-16 sm:h-20 rounded-lg bg-[#05070A]/40" />;
                        }
                        const key = `${pnlCalYear}-${String(pnlCalMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                        const rec = pnlEntries[key];
                        const isSel = selectedPnlDate === key;
                        const isProfit = rec && rec.pnlUsd > 0;
                        const isLoss = rec && rec.pnlUsd < 0;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleSelectPnlDate(key)}
                            className={`h-16 sm:h-20 p-1.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                              isSel
                                ? 'ring-1 ring-[#00E676] border-[#00E676] bg-[#0F1B17]'
                                : isProfit
                                  ? 'bg-[#00E676]/12 border-[#00E676]/40 hover:border-[#00E676]'
                                  : isLoss
                                    ? 'bg-rose-500/12 border-rose-500/40 hover:border-rose-400'
                                    : 'bg-[#05070A] border-[#18202B] hover:border-slate-600'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10.5px] font-mono">
                              <span className={isSel ? 'text-[#00E676] font-bold' : 'text-slate-400'}>
                                {dayNum}
                              </span>
                              {rec && (
                                <span className="text-[9px] text-slate-400 hidden sm:inline">
                                  {rec.trades}t
                                </span>
                              )}
                            </div>
                            {rec ? (
                              <div className="font-mono leading-tight">
                                <div
                                  className={`text-[10.5px] sm:text-xs font-black truncate ${
                                    isProfit ? 'text-[#00E676]' : isLoss ? 'text-rose-400' : 'text-amber-300'
                                  }`}
                                >
                                  {rec.pnlUsd >= 0 ? '+' : '-'}${Math.abs(rec.pnlUsd).toFixed(0)}
                                </div>
                                <div className="text-[9px] text-slate-400 hidden sm:block truncate">
                                  {rec.pips >= 0 ? '+' : ''}
                                  {rec.pips}p
                                </div>
                              </div>
                            ) : (
                              <span className="text-[9px] text-slate-700">—</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Right Daily Entry Editor */}
              <div className="lg:col-span-4 bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-white">
                      {lang === 'en' ? 'Log Daily P&L' : 'Rekod P&L Harian'}
                    </div>
                    <div className="text-[11px] font-mono text-[#00E676]">{selectedPnlDate} (MYT)</div>
                  </div>
                  {pnlEntries[selectedPnlDate] && (
                    <button
                      type="button"
                      onClick={() => handleDeletePnlEntry(selectedPnlDate)}
                      className="p-1.5 rounded-md bg-rose-950/50 border border-rose-500/40 text-rose-300 hover:bg-rose-900/50 cursor-pointer"
                      title={lang === 'en' ? 'Delete entry' : 'Padam rekod'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePnlEntry} className="space-y-3">
                  <div>
                    <label className="block text-[10.5px] font-bold uppercase text-slate-400 mb-1">
                      {lang === 'en' ? 'Net Profit / Loss ($)' : 'Untung / Rugi Bersih ($)'}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={pnlUsdInput}
                      onChange={(e) => setPnlUsdInput(e.target.value)}
                      placeholder="e.g. 45.00 or -25.00"
                      className="w-full px-3 py-2 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-sm font-mono text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10.5px] font-bold uppercase text-slate-400 mb-1">
                        {lang === 'en' ? 'Net Pips' : 'Pip Bersih'}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={pnlPipsInput}
                        onChange={(e) => setPnlPipsInput(e.target.value)}
                        placeholder="e.g. 60"
                        className="w-full px-3 py-2 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-bold uppercase text-slate-400 mb-1">
                        {lang === 'en' ? 'Trades' : 'Bil. Trade'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={pnlTradesInput}
                        onChange={(e) => setPnlTradesInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-xs font-mono text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-bold uppercase text-slate-400 mb-1">
                      {lang === 'en' ? 'Session / Note' : 'Sesi / Catatan'}
                    </label>
                    <input
                      type="text"
                      value={pnlNoteInput}
                      onChange={(e) => setPnlNoteInput(e.target.value)}
                      placeholder={lang === 'en' ? 'e.g. London SBR retest TP2' : 'cth: London retest SBR TP2'}
                      className="w-full px-3 py-2 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#00E676] text-[#05070A] font-bold text-xs hover:brightness-110 cursor-pointer"
                  >
                    {lang === 'en' ? 'Save Daily P&L' : 'Simpan P&L Harian'}
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 8: INSTALL APP (PWA PHONE SETUP) */}
        {activeTab === 'install' && (
          <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#18202B] pb-4">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#00E676]" />
                <div>
                  <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    {lang === 'en' ? 'INSTALL APP ON YOUR PHONE' : 'PASANG APLIKASI DI TELEFON'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {lang === 'en'
                      ? 'Add XAU Confluence Desk to your home screen for full-screen native app access.'
                      : 'Tambah XAU Confluence Desk ke skrin utama telefon untuk paparan skrin penuh seperti aplikasi.'}
                  </p>
                </div>
              </div>
              {deferredInstallPrompt && (
                <button
                  type="button"
                  onClick={() => deferredInstallPrompt.prompt().catch(() => {})}
                  className="px-4 py-2 rounded-lg bg-[#00E676] text-[#05070A] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Install Now' : 'Pasang Sekarang'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-2.5">
                <div className="text-sm font-bold text-[#00E676]">Android (Chrome / Brave)</div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                  <li>{lang === 'en' ? 'Open your published GitHub Pages URL.' : 'Buka pautan GitHub Pages anda.'}</li>
                  <li>{lang === 'en' ? 'Tap the ⋮ browser menu at top-right.' : 'Tekan menu pelayar ⋮ di penjuru kanan atas.'}</li>
                  <li>{lang === 'en' ? 'Tap "Add to Home screen" or "Install app".' : 'Pilih "Add to Home screen" atau "Install app".'}</li>
                  <li>{lang === 'en' ? 'Confirm Install — the green XAU Desk icon appears on your phone.' : 'Sahkan pemasangan — ikon hijau XAU Desk akan muncul di telefon anda.'}</li>
                </ol>
              </div>

              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-2.5">
                <div className="text-sm font-bold text-blue-300">iPhone / iPad (Safari)</div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                  <li>{lang === 'en' ? 'Open your published URL in Safari.' : 'Buka pautan laman web anda dalam Safari.'}</li>
                  <li>{lang === 'en' ? 'Tap the Share button at the bottom bar.' : 'Tekan butang Share di bahagian bawah skrin.'}</li>
                  <li>{lang === 'en' ? 'Scroll down and tap "Add to Home Screen".' : 'Tatal ke bawah dan tekan "Add to Home Screen".'}</li>
                  <li>{lang === 'en' ? 'Tap "Add" — opens full screen without address bar.' : 'Tekan "Add" — terbuka skrin penuh tanpa bar alamat.'}</li>
                </ol>
              </div>
            </div>

            <div className="rounded-xl bg-[#00E676]/10 border border-[#00E676]/35 px-4 py-3 text-xs text-[#00E676]">
              {lang === 'en'
                ? 'Once installed, open Alerts in the top bar and turn on App Push Notifications to receive signals directly on your phone.'
                : 'Selepas dipasang, buka butang Amaran di bar atas dan aktifkan Notifikasi Push Aplikasi untuk menerima isyarat terus ke telefon anda.'}
            </div>
          </section>
        )}

        {/* SECTION 9: LEADERBOARD (SESSION & ZONE PERFORMANCE RANKING) */}
        {activeTab === 'leaderboard' && (
          <section className="bg-[#0B0F14] border border-[#1B2430] rounded-xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#18202B] pb-4">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-[#00E676]" />
                <div>
                  <h2 className="text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    {lang === 'en' ? 'SESSION & SETUP LEADERBOARD' : 'KEDUDUKAN SESI & SETUP TERBAIK'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {lang === 'en'
                      ? 'Ranked strictly from your recorded signal history by Killzone session and H1 zone type.'
                      : 'Disusun terus daripada rekod sejarah isyarat aplikasi mengikut sesi Killzone dan jenis zon H1.'}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {allTimeStats.totalSignals} {lang === 'en' ? 'signals analyzed' : 'isyarat dianalisis'}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Killzone Session Ranking */}
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  {lang === 'en' ? 'Top Killzone Sessions' : 'Sesi Killzone Paling Menguntungkan'}
                </h3>
                <div className="space-y-2">
                  {sessionRanking.map((row, idx) => (
                    <div
                      key={row.name}
                      className="px-3.5 py-2.5 rounded-lg bg-[#05070A] border border-[#18202B] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-black ${
                            idx === 0
                              ? 'bg-[#00E676] text-[#05070A]'
                              : 'bg-[#141C26] text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-white">{row.name}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {row.totalSignals} signals · WR {row.winRate.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                      <div
                        className={`font-mono text-sm font-black ${
                          row.netPips >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                        }`}
                      >
                        {row.netPips >= 0 ? '+' : ''}
                        {row.netPips.toFixed(1)} pip
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Zone Type Ranking */}
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  {lang === 'en' ? 'Top H1 Zone Types' : 'Jenis Zon H1 Paling Berkesan'}
                </h3>
                <div className="space-y-2">
                  {zoneRanking.map((row, idx) => (
                    <div
                      key={row.name}
                      className="px-3.5 py-2.5 rounded-lg bg-[#05070A] border border-[#18202B] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-black ${
                            idx === 0
                              ? 'bg-[#00E676] text-[#05070A]'
                              : 'bg-[#141C26] text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-white">{row.name}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {row.totalSignals} signals · WR {row.winRate.toFixed(1)}%
                          </div>
                        </div>
                      </div>
                      <div
                        className={`font-mono text-sm font-black ${
                          row.netPips >= 0 ? 'text-[#00E676]' : 'text-rose-400'
                        }`}
                      >
                        {row.netPips >= 0 ? '+' : ''}
                        {row.netPips.toFixed(1)} pip
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* FOOTER */}
        <footer className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pb-4 pt-1">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-[#00E676]" />
            <span>
              {t.priceSource}: <strong className="text-slate-300">{snapshot.providerName}</strong>
              {!snapshot.isDemo && (
                <span className="ml-1.5 font-mono text-slate-400">
                  ({t.calibration}: {snapshot.basisOffsetUsd >= 0 ? '+' : ''}
                  {snapshot.basisOffsetUsd.toFixed(2)} USD)
                </span>
              )}
            </span>
          </div>
          <span>{t.footerTimeNote}</span>
        </footer>
        </main>
      </div>

      {/* INSTALL APP ON PHONE (PWA) MODAL */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B0F14] border border-[#243142] rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-[#1B2430] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-[#00E676]" />
                <h3 className="text-sm font-bold text-white">
                  {lang === 'en' ? 'Install App on Your Phone' : 'Pasang Aplikasi di Telefon'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#141C26] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs text-slate-300">
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-3.5 space-y-1">
                <div className="font-bold text-[#00E676]">Android (Chrome / Brave)</div>
                <p>
                  {lang === 'en'
                    ? 'Open your published GitHub Pages URL → tap the ⋮ menu → tap "Add to Home screen" or "Install app".'
                    : 'Buka pautan GitHub Pages anda → tekan menu ⋮ → pilih "Add to Home screen" atau "Install app".'}
                </p>
              </div>
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-3.5 space-y-1">
                <div className="font-bold text-blue-300">iPhone / iPad (Safari)</div>
                <p>
                  {lang === 'en'
                    ? 'Open your published URL in Safari → tap the Share button → tap "Add to Home Screen".'
                    : 'Buka pautan anda dalam Safari → tekan butang Share → pilih "Add to Home Screen".'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="w-full py-2 rounded-lg bg-[#00E676] text-[#05070A] font-bold text-xs hover:brightness-110 cursor-pointer"
              >
                {lang === 'en' ? 'Got it' : 'Faham'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALERTS & NOTIFICATIONS MODAL */}
      {showAlerts && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B0F14] border border-[#243142] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl my-auto">
            <div className="px-4 py-3 border-b border-[#1B2430] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-[#00E676]" />
                <h3 className="text-sm font-bold text-white">
                  {lang === 'en' ? 'Alerts & Notifications' : 'Amaran & Notifikasi'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAlerts(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#141C26] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Channel 1: Sound Chime */}
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {soundAlertsEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#00E676] shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-bold text-white">
                      {lang === 'en' ? 'Sound Chime Alerts' : 'Amaran Bunyi (Chime)'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {lang === 'en'
                        ? 'Plays instant tone on BUY/SELL signals & price hits'
                        : 'Bunyi automatik apabila isyarat BUY/SELL atau harga tercapai'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      dispatchAlert(
                        'TEST',
                        lang === 'en' ? 'Test Alert · XAU Confluence Desk' : 'Ujian Amaran · XAU Confluence Desk',
                        `XAU/USD Spot ${snapshot.lastPrice.toFixed(2)}`
                      )
                    }
                    className="px-2.5 py-1 rounded-md bg-[#121821] hover:bg-[#1B2430] border border-[#243142] text-[11px] font-semibold text-slate-200 cursor-pointer"
                  >
                    {lang === 'en' ? 'Test' : 'Uji'}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleSoundAlerts}
                    className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                      soundAlertsEnabled
                        ? 'bg-[#00E676] text-[#05070A]'
                        : 'bg-[#141C26] text-slate-400 border border-[#243142]'
                    }`}
                  >
                    {soundAlertsEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Channel 2: Native App & Phone PWA Push Notifications */}
              <div className="bg-[#080B0F] border border-[#00E676]/40 rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Bell className="w-4 h-4 text-[#00E676] shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-white">
                        {lang === 'en'
                          ? 'App Push Notifications (Phone & Desktop)'
                          : 'Notifikasi Push Aplikasi (Telefon & PC)'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {lang === 'en'
                          ? 'Native alerts directly from this installed website/app — no Telegram or third-party apps'
                          : 'Amaran terus daripada aplikasi website ini sendiri — tanpa Telegram atau aplikasi luar'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const sz = aiState.nearestSellZone;
                        const entry = sz ? sz.priceLow : snapshot.lastPrice;
                        const sl = entry + config.slPips * config.usdPerPip;
                        const tp1 = entry - config.tp1Pips * config.usdPerPip;
                        const tp3 = entry - config.tp3Pips * config.usdPerPip;
                        const zRange = sz
                          ? `${sz.priceLow.toFixed(2)}–${sz.priceHigh.toFixed(2)}`
                          : `${entry.toFixed(2)}–${(entry + 3).toFixed(2)}`;
                        const zType = sz ? (sz.type === 'SBR' ? 'SBR · S→R' : `${sz.type} ×${sz.touches}`) : 'SBR · S→R';
                        const tp2 = entry - config.tp2Pips * config.usdPerPip;
                        dispatchAlert(
                          'SELL',
                          `GOLD SELL NOW [A+]`,
                          `ZONE: ${zRange.replace('–', ' - ')}\nSL: ${sl.toFixed(2)}\nTP: ${tp2.toFixed(2)}\n${zType} (M15 Reject)`
                        );
                      }}
                      className="px-2.5 py-1 rounded-md bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/45 text-[11px] font-bold text-rose-300 cursor-pointer"
                    >
                      {lang === 'en' ? 'Test SELL' : 'Uji SELL'}
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleBrowserNotif}
                      className={`px-3 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        browserNotifEnabled
                          ? 'bg-[#00E676] text-[#05070A]'
                          : 'bg-[#141C26] text-slate-200 border border-[#243142] hover:border-[#00E676]/50'
                      }`}
                    >
                      {browserNotifEnabled ? 'ON' : lang === 'en' ? 'Enable Push' : 'Aktifkan Push'}
                    </button>
                  </div>
                </div>
                {typeof navigator !== 'undefined' &&
                  /iPhone|iPad|iPod/i.test(navigator.userAgent) &&
                  !(navigator as Navigator & { standalone?: boolean }).standalone && (
                    <p className="text-[11px] text-[#00E676] bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg px-2.5 py-1.5">
                      {lang === 'en'
                        ? 'iPhone / iPad detected: Tap Share → Add to Home Screen first, then open this app from your Home Screen to enable iOS Web Push.'
                        : 'iPhone / iPad dikesan: Tekan Share → Add to Home Screen dahulu, kemudian buka aplikasi ini dari skrin utama untuk aktifkan iOS Web Push.'}
                    </p>
                  )}
                {browserNotifNote && (
                  <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
                    {browserNotifNote}
                  </p>
                )}
              </div>

              {/* Channel 2B: 24/7 Lock-Screen Background Web Push (Native VAPID · No Telegram / No ntfy) */}
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#00E676]" />
                    <div className="text-xs font-bold text-white">
                      {lang === 'en'
                        ? '24/7 Lock-Screen Push (Native Web Push · VAPID)'
                        : 'Push Latar Belakang 24/7 (Web Push Asli · VAPID)'}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#00E676]/15 text-[#00E676]">
                    {pushSubJson
                      ? lang === 'en'
                        ? 'SUBSCRIBED'
                        : 'BERDAFTAR'
                      : 'PWA'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {lang === 'en'
                    ? 'Receives M15 signals directly on your phone & PC even when the screen is locked — powered by your own GitHub Actions + Service Worker (no Telegram, no ntfy).'
                    : 'Terima isyarat M15 terus di telefon & PC walaupun skrin dikunci — dijana oleh GitHub Actions + Service Worker anda sendiri (tanpa Telegram, tanpa ntfy).'}
                </p>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={vapidPublicKey}
                    onChange={(e) => {
                      setVapidPublicKey(e.target.value);
                      safeStorageSet('xau_cd_vapid_pub', e.target.value);
                    }}
                    placeholder={
                      lang === 'en'
                        ? 'Paste VAPID Public Key (from npx web-push generate-vapid-keys)'
                        : 'Tampal VAPID Public Key (daripada npx web-push generate-vapid-keys)'
                    }
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    disabled={pushSubscribing || !vapidPublicKey.trim()}
                    onClick={handleSubscribeWebPush}
                    className="px-3 py-1.5 rounded-lg bg-[#00E676] text-[#05070A] text-xs font-bold hover:brightness-110 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    {pushSubscribing
                      ? lang === 'en'
                        ? 'Subscribing...'
                        : 'Mendaftar...'
                      : lang === 'en'
                        ? 'Subscribe Device'
                        : 'Daftar Peranti'}
                  </button>
                </div>

                {pushSubStatus && (
                  <p
                    className={`text-[11px] rounded-lg px-2.5 py-1.5 border ${
                      pushSubStatus.ok
                        ? 'bg-[#00E676]/10 border-[#00E676]/40 text-[#00E676]'
                        : 'bg-amber-500/10 border-amber-500/35 text-amber-300'
                    }`}
                  >
                    {pushSubStatus.msg}
                  </p>
                )}

                {pushSubJson && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10.5px] text-slate-400">
                      <span>WEB_PUSH_SUBSCRIPTION (GitHub Secret):</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof navigator !== 'undefined' && navigator.clipboard) {
                            navigator.clipboard.writeText(pushSubJson).catch(() => {});
                          }
                          showToast(lang === 'en' ? 'Push subscription copied!' : 'Push subscription disalin!');
                        }}
                        className="text-[#00E676] font-bold hover:underline cursor-pointer"
                      >
                        {lang === 'en' ? 'Copy JSON' : 'Salin JSON'}
                      </button>
                    </div>
                    <textarea
                      readOnly
                      rows={2}
                      value={pushSubJson}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#05070A] border border-[#1E293B] text-[10px] font-mono text-slate-300 focus:outline-none"
                    />
                  </div>
                )}

                <div className="text-[10.5px] text-slate-400 bg-[#05070A] border border-[#18202B] rounded-lg px-2.5 py-2 space-y-0.5">
                  <div>
                    1. {lang === 'en' ? 'Install this app on your phone (Add to Home Screen) & enable Push above.' : 'Pasang aplikasi ini di telefon (Add to Home Screen) & aktifkan Push di atas.'}
                  </div>
                  <div>
                    2. {lang === 'en' ? 'Run npx web-push generate-vapid-keys once, paste Public Key here & tap Subscribe Device.' : 'Jalankan npx web-push generate-vapid-keys sekali, tampal Public Key di sini & tekan Daftar Peranti.'}
                  </div>
                  <div>
                    3. {lang === 'en' ? 'Save VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY & WEB_PUSH_SUBSCRIPTION in GitHub Secrets for 24/7 lock-screen alerts.' : 'Simpan VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY & WEB_PUSH_SUBSCRIPTION di GitHub Secrets untuk amaran 24/7 walaupun skrin dikunci.'}
                  </div>
                </div>
              </div>

              {/* Custom XAU/USD Price Alerts */}
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white">
                    {lang === 'en' ? 'Custom XAU/USD Price Alerts' : 'Amaran Harga XAU/USD Tersuai'}
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    Spot: <strong className="text-[#00E676]">{snapshot.lastPrice.toFixed(2)}</strong>
                  </span>
                </div>

                {/* Quick-fill from Nearest BUY / SELL Zone */}
                <div className="flex flex-wrap gap-1.5">
                  {aiState.nearestSellZone && (
                    <button
                      type="button"
                      onClick={() => {
                        setAlertCondition('above');
                        setAlertPriceInput(aiState.nearestSellZone!.priceLow.toFixed(2));
                      }}
                      className="px-2 py-1 rounded-md text-[10.5px] font-mono bg-red-600/15 border border-red-500/40 text-red-300 hover:bg-red-600/25 cursor-pointer"
                    >
                      + SELL Zone ({aiState.nearestSellZone.priceLow.toFixed(2)})
                    </button>
                  )}
                  {aiState.nearestBuyZone && (
                    <button
                      type="button"
                      onClick={() => {
                        setAlertCondition('below');
                        setAlertPriceInput(aiState.nearestBuyZone!.priceHigh.toFixed(2));
                      }}
                      className="px-2 py-1 rounded-md text-[10.5px] font-mono bg-blue-600/15 border border-blue-500/40 text-blue-300 hover:bg-blue-600/25 cursor-pointer"
                    >
                      + BUY Zone ({aiState.nearestBuyZone.priceHigh.toFixed(2)})
                    </button>
                  )}
                </div>

                <form onSubmit={handleAddPriceAlert} className="flex flex-wrap sm:flex-nowrap gap-2">
                  <select
                    value={alertCondition}
                    onChange={(e) => setAlertCondition(e.target.value as 'above' | 'below')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#05070A] border border-[#243142] text-xs text-white font-semibold cursor-pointer"
                  >
                    <option value="above">{lang === 'en' ? 'Price ≥ (Above)' : 'Harga ≥ (Atas)'}</option>
                    <option value="below">{lang === 'en' ? 'Price ≤ (Below)' : 'Harga ≤ (Bawah)'}</option>
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    value={alertPriceInput}
                    onChange={(e) => setAlertPriceInput(e.target.value)}
                    placeholder={snapshot.lastPrice.toFixed(2)}
                    className="flex-1 min-w-[110px] px-3 py-1.5 rounded-lg bg-[#05070A] border border-[#243142] focus:border-[#00E676] focus:outline-none text-xs text-white font-mono"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#00E676] text-[#05070A] font-bold text-xs hover:brightness-110 cursor-pointer"
                  >
                    {lang === 'en' ? 'Add' : 'Tambah'}
                  </button>
                </form>

                {priceAlerts.length > 0 && (
                  <div className="divide-y divide-[#151D27] border border-[#18202B] rounded-lg overflow-hidden">
                    {priceAlerts.map((r) => (
                      <div
                        key={r.id}
                        className="px-3 py-2 bg-[#05070A] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 font-mono">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              r.triggered
                                ? 'bg-slate-800 text-slate-400'
                                : r.condition === 'above'
                                  ? 'bg-red-600/20 text-red-300'
                                  : 'bg-blue-600/20 text-blue-300'
                            }`}
                          >
                            {r.triggered
                              ? lang === 'en'
                                ? 'HIT'
                                : 'TERCAPAI'
                              : r.condition === 'above'
                                ? '≥'
                                : '≤'}
                          </span>
                          <span className={r.triggered ? 'line-through text-slate-500' : 'text-white font-bold'}>
                            {r.targetPrice.toFixed(2)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePriceAlert(r.id)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Alert Log */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {lang === 'en' ? 'Recent Alert Log' : 'Log Amaran Terkini'}
                  </span>
                  {alertLog.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAlertLog([])}
                      className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                    >
                      {lang === 'en' ? 'Clear' : 'Padam'}
                    </button>
                  )}
                </div>
                {alertLog.length === 0 ? (
                  <div className="text-center py-3 text-[11px] text-slate-500 bg-[#080B0F] border border-[#18202B] rounded-lg">
                    {lang === 'en' ? 'No alerts triggered yet.' : 'Belum ada amaran tercetus.'}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {alertLog.map((item) => (
                      <div
                        key={item.id}
                        className="px-3 py-2 rounded-lg bg-[#080B0F] border border-[#18202B] flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{item.title}</div>
                          <div className="text-[11px] text-slate-400 truncate">{item.body}</div>
                        </div>
                        <span className="font-mono text-[10px] text-slate-500 shrink-0">
                          {formatMytShort(item.timestampMs)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS & PASSWORD LOCK MODAL */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0B0F14] border border-[#243142] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl my-auto">
            <div className="px-4 py-3 border-b border-[#1B2430] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#00E676]" />
                <h3 className="text-sm font-bold text-white">{t.settingsModalTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#1B2430] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              <div className="bg-[#080B0F] border border-[#1B2430] rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-[#00E676]" />
                    Sumber Data Harga
                  </span>
                  <span className="text-[10px] font-mono text-[#00E676]">Tanpa API Key</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedMode('live_binance')}
                    className={`py-2 px-3 rounded-lg font-semibold border transition-colors cursor-pointer ${
                      feedMode === 'live_binance'
                        ? 'bg-[#00E676]/15 border-[#00E676] text-[#00E676]'
                        : 'bg-[#0B0F14] border-[#1E293B] text-slate-400 hover:text-white'
                    }`}
                  >
                    Live Binance PAXG + Gold-API
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedMode('demo')}
                    className={`py-2 px-3 rounded-lg font-semibold border transition-colors cursor-pointer ${
                      feedMode === 'demo'
                        ? 'bg-amber-500/15 border-amber-400 text-amber-300'
                        : 'bg-[#0B0F14] border-[#1E293B] text-slate-400 hover:text-white'
                    }`}
                  >
                    Mod DEMO (Simulasi)
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <label className="text-slate-400">Pelarasan Offset Broker / Pepperstone (USD)</label>
                  <input
                    type="number"
                    step="0.10"
                    value={config.brokerOffsetUsd}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      const clean = Number.isFinite(val) ? val : 0;
                      setConfig((prev) => ({ ...prev, brokerOffsetUsd: clean }));
                      safeStorageSet('xau_cd_broker_offset', clean.toFixed(2));
                    }}
                    className="w-24 rounded-md bg-[#05070A] border border-[#243142] px-2.5 py-1 text-right font-mono text-white focus:outline-none focus:border-[#00E676]"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-slate-300 font-medium">Lebar Zon H1 (pip)</label>
                  <span className="font-mono font-bold text-[#00E676]">
                    {config.zoneWidthPips} pip (${(config.zoneWidthPips * config.usdPerPip).toFixed(2)})
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  step={5}
                  value={config.zoneWidthPips}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, zoneWidthPips: Number(e.target.value) }))
                  }
                  className="w-full accent-[#00E676] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-0.5">
                  <span>10 pip</span>
                  <span>Lalai: 30 pip</span>
                  <span>80 pip</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-slate-300 font-medium">Nilai Setiap Pip (USD / pip)</label>
                  <span className="font-mono font-bold text-[#00E676]">
                    USD {config.usdPerPip.toFixed(2)}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {[0.01, 0.05, 0.1, 0.25, 0.5, 1.0].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, usdPerPip: val }))}
                      className={`py-1.5 rounded-md font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                        config.usdPerPip === val
                          ? 'bg-[#00E676] text-[#05070A] border-[#00E676]'
                          : 'bg-[#080B0F] text-slate-300 border-[#1E293B] hover:border-slate-500'
                      }`}
                    >
                      {val.toFixed(2)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="text-slate-300 font-medium">Ambang {t.confluenceScore}</label>
                  <span className="font-mono font-bold text-[#00E676]">
                    {config.confluenceThreshold} / 100
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={90}
                  step={5}
                  value={config.confluenceThreshold}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, confluenceThreshold: Number(e.target.value) }))
                  }
                  className="w-full accent-[#00E676] cursor-pointer"
                />
              </div>

              <div className="bg-[#080B0F] border border-[#00E676]/30 rounded-lg p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#00E676]" />
                    Kunci Kata Laluan (Login Akses)
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      passHash ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {passHash ? 'Aktif' : 'Belum Ditetapkan'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Tetapkan kata laluan sendiri untuk mengunci dashboard pada pelayar ini (disimpan secara tempatan).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="password"
                    value={newPassInput}
                    onChange={(e) => setNewPassInput(e.target.value)}
                    placeholder="Kata laluan baru (min 4)"
                    className="rounded-lg bg-[#05070A] border border-[#243142] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#00E676]"
                  />
                  <input
                    type="password"
                    value={confirmPassInput}
                    onChange={(e) => setConfirmPassInput(e.target.value)}
                    placeholder="Sahkan kata laluan"
                    className="rounded-lg bg-[#05070A] border border-[#243142] px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#00E676]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSetPassword}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-[#00E676] text-[#05070A] font-bold text-xs hover:brightness-110 cursor-pointer"
                  >
                    Simpan Kata Laluan
                  </button>
                  {passHash && (
                    <button
                      type="button"
                      onClick={handleRemovePassword}
                      className="py-1.5 px-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-300 font-semibold text-xs hover:bg-rose-900/50 cursor-pointer"
                    >
                      Buang
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#1B2430] flex items-center justify-between gap-2 bg-[#080B0F]">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white border border-[#1E293B] hover:bg-[#141C26] cursor-pointer"
              >
                Set Semula Lalai
              </button>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#00E676] text-[#05070A] hover:brightness-110 cursor-pointer"
              >
                Simpan &amp; Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIGNAL DETAILS MODAL (Klik mana-mana isyarat dalam Signal History atau Live Signal) */}
      {selectedSignal && (() => {
        const sig = selectedSignal;
        const isBuy = sig.direction === 'BUY';
        const isLivePreview = sig.id.startsWith('LIVE-');
        const isWin = !isLivePreview && sig.pips > 0;
        const isLoss = !isLivePreview && sig.pips < 0;
        const numericDigits = sig.id.replace(/\D/g, '');
        const displayNum = numericDigits
          ? numericDigits.slice(-4)
          : String(1000 + (Math.abs(Math.round(sig.entryPrice * 100)) % 8999));

        const halfZone = (config.zoneWidthPips * config.usdPerPip) / 2;
        const zoneLow = sig.entryPrice - halfZone;
        const zoneHigh = sig.entryPrice + halfZone;
        const slPrice = isBuy
          ? sig.entryPrice - config.slPips * config.usdPerPip
          : sig.entryPrice + config.slPips * config.usdPerPip;
        const tp1Price = isBuy
          ? sig.entryPrice + config.tp1Pips * config.usdPerPip
          : sig.entryPrice - config.tp1Pips * config.usdPerPip;
        const tp2Price = isBuy
          ? sig.entryPrice + config.tp2Pips * config.usdPerPip
          : sig.entryPrice - config.tp2Pips * config.usdPerPip;
        const tp3Price = isBuy
          ? sig.entryPrice + config.tp3Pips * config.usdPerPip
          : sig.entryPrice - config.tp3Pips * config.usdPerPip;

        const strategyName =
          sig.zoneLabel === 'RBS'
            ? 'SnR Klasik · RBS (R→S)'
            : sig.zoneLabel === 'SBR'
              ? 'SnR Klasik · SBR (S→R)'
              : 'SnR Klasik';

        const riskLevel =
          sig.confluenceScore >= 75
            ? { label: lang === 'en' ? 'Low Risk' : 'Risiko Rendah', cls: 'text-[#00E676]' }
            : sig.confluenceScore >= 60
              ? { label: lang === 'en' ? 'Medium Risk' : 'Risiko Sederhana', cls: 'text-amber-300' }
              : { label: lang === 'en' ? 'High Risk' : 'Risiko Tinggi', cls: 'text-rose-400' };

        const statusInfo = isLivePreview
          ? { label: lang === 'en' ? 'Active Live Setup' : 'Setup Aktif Semasa', cls: 'text-[#00E676]' }
          : isWin
            ? {
                label: `${lang === 'en' ? 'Win' : 'Menang'} (+${sig.pips.toFixed(1)} pips)`,
                cls: 'text-[#00E676]',
              }
            : isLoss
              ? {
                  label: `${lang === 'en' ? 'Loss' : 'Rugi'} (${sig.pips.toFixed(1)} pips)`,
                  cls: 'text-rose-400',
                }
              : {
                  label: `Break-Even (${sig.pips.toFixed(1)} pips)`,
                  cls: 'text-amber-300',
                };

        const issuedMyt = (() => {
          const d = toMytDate(sig.timestampMs);
          const yyyy = d.getUTCFullYear();
          const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
          const dd = String(d.getUTCDate()).padStart(2, '0');
          const hh = String(d.getUTCHours()).padStart(2, '0');
          const mi = String(d.getUTCMinutes()).padStart(2, '0');
          const ss = String(d.getUTCSeconds()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss} MYT`;
        })();

        const zoneTag =
          sig.zoneLabel === 'RBS'
            ? '[RBS]'
            : sig.zoneLabel === 'SBR'
              ? '[SBR]'
              : '[SNR]';
        const zoneArrow =
          sig.zoneLabel === 'RBS'
            ? 'RBS · R→S'
            : sig.zoneLabel === 'SBR'
              ? 'SBR · S→R'
              : sig.zoneLabel;

        return (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedSignal(null)}
          >
            <div
              className="w-full max-w-md bg-[#0B0F14] border border-[#1E2B3A] rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 pt-5 pb-4 space-y-4">
                <div className="relative flex items-center justify-center">
                  <h3 className="text-lg sm:text-xl font-black tracking-wide text-white font-mono">
                    {lang === 'en' ? 'SIGNAL DETAILS' : 'BUTIRAN ISYARAT'} #{displayNum}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedSignal(null)}
                    aria-label="Close signal details"
                    className="absolute right-0 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141C26] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Top Meta Lines */}
                <div className="space-y-1.5 text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-400 font-medium">
                      {lang === 'en' ? 'Asset / Direction:' : 'Aset / Arah:'}
                    </span>
                    <span className={`font-black ${isBuy ? 'text-[#00E676]' : 'text-rose-400'}`}>
                      XAUUSD {sig.direction}
                    </span>
                    <span className="text-slate-400 text-xs">(M15 Scalping)</span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-400 font-medium">
                      {lang === 'en' ? 'Strategy:' : 'Strategi:'}
                    </span>
                    <span className="font-bold text-[#00E676]">{strategyName}</span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-400 font-medium">
                      {lang === 'en' ? 'Risk Level:' : 'Tahap Risiko:'}
                    </span>
                    <span className={`font-bold ${riskLevel.cls}`}>{riskLevel.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-slate-400 font-medium">Status:</span>
                    <span className={`font-bold ${statusInfo.cls}`}>{statusInfo.label}</span>
                  </div>
                </div>

                {/* WHY THIS SIGNAL? Callout Box */}
                <div className="rounded-xl bg-[#070B10] border border-[#1A2431] border-l-2 border-l-[#00E676] p-3.5 space-y-1.5">
                  <div className="text-[10.5px] font-black uppercase tracking-wider text-[#00E676]">
                    {lang === 'en' ? 'WHY THIS SIGNAL?' : 'KENAPA ISYARAT INI?'}
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-mono">
                    {zoneTag}{' '}
                    {lang === 'en'
                      ? `Candle M15 reject ${zoneArrow} ${zoneLow.toFixed(2)}–${zoneHigh.toFixed(2)}`
                      : `Lilin M15 tolak ${zoneArrow} ${zoneLow.toFixed(2)}–${zoneHigh.toFixed(2)}`}
                  </p>
                  <div className="text-[11px] text-slate-400 font-mono space-y-0.5">
                    <div>
                      • {lang === 'en' ? 'Zone' : 'Zon'} {zoneLow.toFixed(2)} - {zoneHigh.toFixed(2)}
                    </div>
                    <div>
                      • {lang === 'en' ? 'Structure' : 'Struktur'}: {sig.structureLabel} ·{' '}
                      {lang === 'en' ? 'Score' : 'Skor'} {sig.confluenceScore}/100 · {sig.session}
                    </div>
                  </div>
                </div>

                {/* Exact Entry / SL / TP Levels */}
                <div className="space-y-1.5 text-xs sm:text-sm font-mono pt-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-sans">
                      {lang === 'en' ? 'Entry Price:' : 'Harga Entry:'}
                    </span>
                    <span className="font-bold text-[#00E676]">{sig.entryPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-sans">
                      {lang === 'en' ? 'Entry Zone:' : 'Zon Entry:'}
                    </span>
                    <span className="font-bold text-white">
                      {zoneLow.toFixed(2)} - {zoneHigh.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-sans">Stop Loss:</span>
                    <span className="font-bold text-rose-400">
                      {slPrice.toFixed(2)}{' '}
                      <span className="text-[10px] text-rose-400/75">(-{config.slPips}p)</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-sans">TP 1:</span>
                    <span className="font-bold text-[#00E676]">
                      {tp1Price.toFixed(2)}{' '}
                      <span className="text-[10px] text-[#00E676]/75">(+{config.tp1Pips}p)</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-sans">TP 2:</span>
                    <span className="font-bold text-[#00E676]">
                      {tp2Price.toFixed(2)}{' '}
                      <span className="text-[10px] text-[#00E676]/75">(+{config.tp2Pips}p)</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-sans">TP 3:</span>
                    <span className="font-bold text-[#00E676]">
                      {tp3Price.toFixed(2)}{' '}
                      <span className="text-[10px] text-[#00E676]/75">(+{config.tp3Pips}p)</span>
                    </span>
                  </div>
                </div>

                {/* Issued Footer */}
                <div className="pt-2 border-t border-[#18202B] text-[11px] font-mono text-slate-500">
                  {lang === 'en' ? 'Issued:' : 'Dikeluarkan:'} {issuedMyt}
                </div>

                {/* Centered Close Button */}
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedSignal(null)}
                    className="px-8 py-2 rounded-xl bg-[#00E676] text-[#05070A] font-black text-xs sm:text-sm hover:brightness-110 transition-all cursor-pointer"
                  >
                    {lang === 'en' ? 'Close' : 'Tutup'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
