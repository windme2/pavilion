"use client";

import { useSyncExternalStore } from "react";
import { getProperty, type Property } from "./data";
import { addDemoMonths } from "./demo-clock";
import { usd } from "./utils";

/**
 * Demo-only client store. Everything lives in localStorage so the demo
 * survives reloads without a backend. Swap these actions for API calls later.
 */

export type User = { name: string; email: string };
export type Holding = { propertyId: string; amount: number; since: string };
export type TxnType = "deposit" | "invest" | "sell" | "payout" | "withdraw";
export type Txn = { id: string; type: TxnType; amount: number; date: string; propertyId?: string };
export type RiskLevel = "Moderate" | "Balanced" | "Growth";
export type KycProfile = { verified: boolean; riskLevel: RiskLevel; idLast4: string };
export type SellOrder = { id: string; propertyId: string; principal: number; askPrice: number; date: string };

export type Lang = "en" | "th";
export type State = {
  lang: Lang;
  user: User | null;
  wallet: number;
  saved: string[];
  holdings: Holding[];
  txns: Txn[];
  orders: SellOrder[];
  kyc: KycProfile;
  demoStartedAt: number;
  demoMonths: number;
};

const KEY = "pavilion-demo-v1";
/** New demo accounts start with ฿525,000, which is exactly $15,000 at the fixed ฿35 rate. */
export const STARTING_WALLET = 525_000;
const defaultKyc: KycProfile = { verified: false, riskLevel: "Balanced", idLast4: "" };

const empty: State = {
  lang: "en",
  user: null,
  wallet: 0,
  saved: [],
  holdings: [],
  txns: [],
  orders: [],
  kyc: defaultKyc,
  demoStartedAt: 0,
  demoMonths: 0,
};
type Account = Pick<State, "wallet" | "saved" | "holdings" | "txns" | "orders" | "kyc" | "demoStartedAt" | "demoMonths"> & { user: User };
type StoredState = State & { accounts?: Account[] };

let state: State = empty;
let accounts: Account[] = [];
let loaded = false;
let lastSaved: string | null = null;
const listeners = new Set<() => void>();

function saveAccount({ user, wallet, saved, holdings, txns, orders, kyc, demoStartedAt, demoMonths }: State) {
  if (!user) return;
  accounts = [
    ...accounts.filter((account) => account.user.email !== user.email),
    { user, wallet, saved, holdings, txns, orders, kyc, demoStartedAt, demoMonths },
  ];
}

function restore(raw: string | null) {
  const stored: StoredState = raw ? JSON.parse(raw) : empty;
  const { accounts: storedAccounts = [], ...savedState } = stored;
  const user = savedState.user && { ...savedState.user, email: savedState.user.email.trim().toLowerCase() };
  accounts = storedAccounts.map((acc) => ({
    ...acc,
    orders: acc.orders ?? [],
    kyc: acc.kyc ?? defaultKyc,
  }));
  state = user
    ? { ...empty, ...savedState, orders: savedState.orders ?? [], kyc: savedState.kyc ?? defaultKyc, ...accountClock(savedState), user }
    : { ...empty, lang: savedState.lang ?? empty.lang, saved: savedState.saved ?? empty.saved };
  saveAccount(state);
  lastSaved = raw;
}

function syncStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== lastSaved) restore(raw);
  } catch {
    /* keep the in-memory state if storage is unavailable or corrupt */
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  syncStorage();
  window.addEventListener("storage", (e) => {
    if (e.storageArea !== localStorage || (e.key !== KEY && e.key !== null)) return;
    syncStorage();
    listeners.forEach((l) => l());
  });
}

function set(next: State) {
  state = next;
  saveAccount(next);
  try {
    const raw = JSON.stringify({ ...state, accounts });
    localStorage.setItem(KEY, raw);
    lastSaved = raw;
  } catch {
    /* storage full / disabled: keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore(): State {
  return useSyncExternalStore(
    subscribe,
    () => (load(), state),
    () => empty,
  );
}

function accountClock(account: Partial<Pick<State, "demoStartedAt" | "demoMonths" | "txns">>) {
  if (account.demoStartedAt) {
    return { demoStartedAt: account.demoStartedAt, demoMonths: account.demoMonths ?? 0 };
  }
  const latest = account.txns?.reduce((time, txn) => Math.max(time, Date.parse(txn.date) || 0), 0) ?? 0;
  return { demoStartedAt: latest || Date.now(), demoMonths: 0 };
}

export function demoDate(s: Pick<State, "demoStartedAt" | "demoMonths">, monthsAhead = 0) {
  return addDemoMonths(s.demoStartedAt, s.demoMonths + monthsAhead);
}

/* ---------- actions ---------- */

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;
const iso = (time: number) => new Date(time).toISOString();

export class DemoError extends Error {
  constructor(message: string, readonly thai: string) {
    super(message);
  }
}

function restoreAccount(email: string) {
  const account = accounts.find((item) => item.user.email === email);
  if (!account) return;
  const saved = state.user ? account.saved : [...new Set([...account.saved, ...state.saved])];
  set({ ...account, ...accountClock(account), lang: state.lang, saved });
  return account.user;
}

function startAccount(user: User) {
  const now = Date.now();
  set({
    ...empty,
    lang: state.lang,
    saved: state.user ? [] : state.saved,
    user,
    wallet: STARTING_WALLET,
    demoStartedAt: now,
    txns: [{ id: uid(), type: "deposit", amount: STARTING_WALLET, date: iso(now) }],
  });
  return user;
}

function moveWalletFunds(kind: "deposit" | "withdraw", amount: number, email?: string) {
  syncStorage();
  if (!state.user || (email && state.user.email !== email)) {
    throw new DemoError("Reopen this transaction from your current account.", "กรุณาเปิดรายการใหม่จากบัญชีปัจจุบัน");
  }
  const wallet = state.wallet + (kind === "deposit" ? amount : -amount);
  if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(wallet)) {
    throw new DemoError("Enter a valid amount.", "กรุณาระบุจำนวนเงินที่ถูกต้อง");
  }
  if (wallet < 0) throw new DemoError("Not enough funds in your wallet.", "เงินในกระเป๋าไม่เพียงพอ");
  set({
    ...state,
    wallet,
    txns: [{ id: uid(), type: kind, amount, date: iso(demoDate(state)) }, ...state.txns],
  });
}

export const actions = {
  setLang(lang: Lang) {
    syncStorage();
    set({ ...state, lang });
  },

  signIn(user: User) {
    syncStorage();
    const email = user.email.trim().toLowerCase();
    return restoreAccount(email) ?? startAccount({ ...user, email });
  },

  /** A pre-filled account with a few months of history, for walkthroughs. */
  signInDemo(restart = false) {
    syncStorage();
    if (!restart && restoreAccount("demo@pavilion.app")) return;
    const now = Date.now();
    const monthsAgo = (m: number) => addDemoMonths(now, -m);
    const holdings: Holding[] = [
      { propertyId: "p1", amount: 120_000, since: iso(monthsAgo(9)) },
      { propertyId: "p3", amount: 60_000, since: iso(monthsAgo(6)) },
      { propertyId: "p6", amount: 200_000, since: iso(monthsAgo(4)) },
    ];
    const txns: Txn[] = [{ id: uid(), type: "deposit", amount: 800_000, date: iso(monthsAgo(10)) }];
    for (const h of holdings) {
      txns.push({ id: uid(), type: "invest", amount: h.amount, date: h.since, propertyId: h.propertyId });
    }
    // monthly payouts since each holding started
    let paid = 0;
    for (const h of holdings) {
      const p = getProperty(h.propertyId)!;
      const since = Date.parse(h.since);
      for (let m = 1; addDemoMonths(since, m) <= now; m++) {
        const amount = Math.round(monthlyIncome(h.amount, p));
        paid += amount;
        txns.push({
          id: uid(),
          type: "payout",
          amount,
          propertyId: p.id,
          date: iso(addDemoMonths(since, m)),
        });
      }
    }
    txns.sort((a, b) => b.date.localeCompare(a.date));
    const invested = holdings.reduce((s, h) => s + h.amount, 0);
    set({
      lang: state.lang,
      user: { name: "Demo Investor", email: "demo@pavilion.app" },
      wallet: 800_000 - invested + paid,
      demoStartedAt: now,
      demoMonths: 0,
      saved: state.user ? ["p5", "p7"] : [...new Set(["p5", "p7", ...state.saved])],
      holdings,
      txns,
      orders: [],
      kyc: { verified: true, riskLevel: "Balanced", idLast4: "4821" },
    });
  },

  /** A fresh starter investor persona for live demo walkthroughs. */
  signInStarter(restart = false) {
    const user = { name: "Ploy Starter", email: "ploy@pavilion.app" };
    if (!restart) return actions.signIn(user);
    syncStorage();
    return startAccount(user);
  },

  /** Advance the account clock and settle rent for each current holding together. */
  advanceDemoMonth(email: string, currentDate: number) {
    syncStorage();
    if (state.user?.email !== email || currentDate !== demoDate(state)) return;
    const date = iso(demoDate(state, 1));
    let total = 0;
    const newTxns: Txn[] = [];
    for (const h of state.holdings) {
      const p = getProperty(h.propertyId);
      if (!p) continue;
      const amount = Math.round(monthlyIncome(h.amount, p));
      if (amount <= 0) continue;
      total += amount;
      newTxns.push({ id: uid(), type: "payout", amount, propertyId: p.id, date });
    }
    if (!Number.isSafeInteger(state.wallet + total)) return;
    set({
      ...state,
      demoMonths: state.demoMonths + 1,
      wallet: state.wallet + total,
      txns: [...newTxns, ...state.txns],
    });
    return { total, date };
  },

  signOut() {
    syncStorage();
    set({ ...empty, lang: state.lang });
  },

  reset() {
    syncStorage();
    accounts = [];
    set({ ...empty, lang: state.lang });
  },

  toggleSave(id: string): boolean {
    syncStorage();
    const has = state.saved.includes(id);
    set({ ...state, saved: has ? state.saved.filter((s) => s !== id) : [...state.saved, id] });
    return !has;
  },

  deposit(amount: number, email?: string) {
    moveWalletFunds("deposit", amount, email);
  },

  withdraw(amount: number, email?: string) {
    moveWalletFunds("withdraw", amount, email);
  },

  invest(propertyId: string, amount: number) {
    syncStorage();
    const p = getProperty(propertyId);
    if (!state.user) throw new DemoError("Please sign in first.", "กรุณาเข้าสู่ระบบก่อน");
    if (!p) throw new DemoError("Property not found.", "ไม่พบทรัพย์นี้");
    if (!Number.isSafeInteger(amount) || amount < p.minInvest) {
      throw new DemoError(`Minimum investment is ${usd(p.minInvest)}.`, `ลงทุนขั้นต่ำ ฿${p.minInvest.toLocaleString("en-US")}`);
    }
    if (amount > state.wallet) throw new DemoError("Not enough funds in your wallet.", "เงินในกระเป๋าไม่เพียงพอ");
    if (amount > remaining(p, state)) throw new DemoError("Amount exceeds what's left to fund.", "จำนวนเงินเกินยอดระดมทุนที่เหลือ");
    const date = iso(demoDate(state));
    const existing = state.holdings.find((h) => h.propertyId === propertyId);
    const holdings = existing
      ? state.holdings.map((h) => (h === existing ? { ...h, amount: h.amount + amount } : h))
      : [...state.holdings, { propertyId, amount, since: date }];
    set({
      ...state,
      wallet: state.wallet - amount,
      holdings,
      txns: [{ id: uid(), type: "invest", amount, propertyId, date }, ...state.txns],
    });
  },

  /** Update KYC verification and suitability risk profile. */
  updateKyc(riskLevel: RiskLevel, idLast4 = "4821") {
    syncStorage();
    if (!state.user) return;
    set({
      ...state,
      kyc: { verified: true, riskLevel, idLast4: idLast4.slice(-4) || "4821" },
    });
  },

  /** Place a secondary market limit sell order (reserves shares until matched or cancelled). */
  placeSellOrder(propertyId: string, percentage: number, askPrice: number, email: string) {
    syncStorage();
    const h = state.holdings.find((x) => x.propertyId === propertyId);
    if (state.user?.email !== email || !h || !Number.isInteger(percentage) || percentage < 1 || percentage > 100) return;
    if (!Number.isSafeInteger(askPrice) || askPrice <= 0) return;
    const now = demoDate(state);
    const { principal } = saleQuote(h, now, percentage);
    if (principal <= 0) return;
    const retained = h.amount - principal;
    const holdings = retained
      ? state.holdings.map((holding) => (holding === h ? { ...holding, amount: retained } : holding))
      : state.holdings.filter((holding) => holding !== h);
    const order: SellOrder = { id: uid(), propertyId, principal, askPrice, date: iso(now) };
    set({
      ...state,
      holdings,
      orders: [order, ...state.orders],
    });
    return order;
  },

  /** Simulate a buyer matching an open secondary market order. */
  fillSellOrder(orderId: string, email: string) {
    syncStorage();
    const order = state.orders.find((o) => o.id === orderId);
    if (state.user?.email !== email || !order) return;
    const now = demoDate(state);
    set({
      ...state,
      wallet: state.wallet + order.askPrice,
      orders: state.orders.filter((o) => o.id !== orderId),
      txns: [{ id: uid(), type: "sell", amount: order.askPrice, propertyId: order.propertyId, date: iso(now) }, ...state.txns],
    });
    return order.askPrice;
  },

  /** Cancel an open secondary market order and return the stake to holdings. */
  cancelSellOrder(orderId: string, email: string) {
    syncStorage();
    const order = state.orders.find((o) => o.id === orderId);
    if (state.user?.email !== email || !order) return;
    const existing = state.holdings.find((h) => h.propertyId === order.propertyId);
    const holdings = existing
      ? state.holdings.map((h) => (h === existing ? { ...h, amount: h.amount + order.principal } : h))
      : [...state.holdings, { propertyId: order.propertyId, amount: order.principal, since: order.date }];
    set({
      ...state,
      holdings,
      orders: state.orders.filter((o) => o.id !== orderId),
    });
  },

  /** Sell all or part of a holding at its current estimated value. */
  sell(propertyId: string, percentage: number, email: string) {
    syncStorage();
    const h = state.holdings.find((x) => x.propertyId === propertyId);
    if (state.user?.email !== email || !h || !Number.isInteger(percentage) || percentage < 1 || percentage > 100) return;
    const now = demoDate(state);
    const { principal, proceeds } = saleQuote(h, now, percentage);
    if (principal <= 0) return;
    const retained = h.amount - principal;
    const holdings = retained
      ? state.holdings.map((holding) => holding === h ? { ...h, amount: retained } : holding)
      : state.holdings.filter((holding) => holding !== h);
    set({
      ...state,
      wallet: state.wallet + proceeds,
      holdings,
      txns: [{ id: uid(), type: "sell", amount: proceeds, propertyId, date: iso(now) }, ...state.txns],
    });
    return proceeds;
  },
};

/* ---------- derived ---------- */

/** amount grown by the property's appreciation rate for the time held */
export function holdingValue(h: Holding, now: number) {
  const p = getProperty(h.propertyId);
  if (!p || !now) return h.amount;
  const years = Math.max(0, (now - new Date(h.since).getTime()) / (365 * 864e5));
  return h.amount * (1 + p.appreciation / 100) ** years;
}

export function saleQuote(holding: Holding, now: number, percentage: number) {
  const principal = Math.floor(holding.amount * (percentage / 100));
  const proceeds = Math.round(holdingValue({ ...holding, amount: principal }, now));
  return { principal, proceeds };
}

export function monthlyIncome(amount: number, p: Property) {
  return (amount * p.yield) / 100 / 12;
}

/** Live funding numbers, including what this browser has invested. */
export function live(p: Property, s: State) {
  const mine = s.holdings.find((h) => h.propertyId === p.id)?.amount ?? 0;
  const raised = (p.price * p.funded) / 100 + mine;
  return {
    funded: Math.min(100, (raised / p.price) * 100),
    investors: p.investors + (mine > 0 ? 1 : 0),
    remaining: Math.max(0, p.price - raised),
    mine,
  };
}

function remaining(p: Property, s: State) {
  return live(p, s).remaining;
}

export function portfolioSummary(s: State, now: number) {
  let invested = 0;
  let value = 0;
  let monthly = 0;
  for (const h of s.holdings) {
    const p = getProperty(h.propertyId);
    if (!p) continue;
    invested += h.amount;
    value += holdingValue(h, now);
    monthly += monthlyIncome(h.amount, p);
  }
  const earned = s.txns.filter((t) => t.type === "payout").reduce((a, t) => a + t.amount, 0);
  return { invested, value, monthly, earned, avgYield: invested ? (monthly * 12 * 100) / invested : 0 };
}
