/**
 * HaluinAja — Wallet store (Saldo Halu)
 *
 * Tracks the parody wallet balance and transaction history in localStorage
 * under `haluinaja:wallet:v1`. Money never goes negative — `spend` returns
 * `false` (and records nothing) when the balance is insufficient.
 *
 * Transaction shape:
 * ```js
 * {
 *   id: string,            // unique tx id
 *   type: 'topup'|'spend'|'refund',
 *   amount: number,        // IDR integer (magnitude of the movement)
 *   balanceAfter: number,  // balance after this tx applied
 *   description: string,
 *   orderId: string|null,  // related order id (for spend/refund)
 *   createdAt: number,     // epoch ms
 * }
 * ```
 *
 * @module src/store/wallet
 */

/** localStorage key. */
import { readCommercePart, writeCommercePart } from './commerce.js';

const KEY = 'haluinaja:wallet:v1';

/** Empty seed state. */
const EMPTY_STATE = { balance: 0, transactions: [] };

/**
 * Predefined top-up denominations, from Rp100.000 up to Rp10 triliun —
 * escalating ~10× per step, befitting a halu shop where money is no object.
 *
 * @type {number[]}
 */
export const TOPUP_AMOUNTS = [
  100_000,            // Rp100rb
  500_000,            // Rp500rb
  1_000_000,          // Rp1jt
  5_000_000,          // Rp5jt
  10_000_000,         // Rp10jt
  50_000_000,         // Rp50jt
  100_000_000,        // Rp100jt
  1_000_000_000,      // Rp1M
  10_000_000_000,     // Rp10M
  100_000_000_000,    // Rp100M
  1_000_000_000_000,  // Rp1T
  10_000_000_000_000, // Rp10T
];

/**
 * Read & parse persisted wallet state with defensive defaults.
 * @returns {{balance:number, transactions:Array}}
 */
export function readWalletState(strict = false, commerce) {
  try {
    const wallet = readCommercePart('wallet', KEY, commerce);
    if (wallet === null) return clone(EMPTY_STATE);
    const balance = Number(wallet.balance);
    if (!Number.isSafeInteger(balance) || balance < 0 || !Array.isArray(wallet.transactions) ||
        (strict && wallet.transactions.some(tx => !isValidTx(tx)))) throw new Error('Invalid wallet storage');
    return { ...wallet, balance, transactions: wallet.transactions.filter(isValidTx).map(normalizeTx) };
  } catch (error) {
    if (strict) throw error;
    return clone(EMPTY_STATE);
  }
}

/**
 * Persist wallet state and notify listeners.
 * @param {{balance:number, transactions:Array}} state
 */
function writeState(state) {
  try { writeCommercePart('wallet', KEY, state); } catch { return false; }
  notifyWallet(state.balance);
  return true;
}

export function notifyWallet(balance) {
  window.dispatchEvent(new CustomEvent('haluinaja:wallet:change', { detail: { balance } }));
}

/** Clone helper. */
function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Structural check for a persisted transaction. */
function isValidTx(tx) {
  return (
    tx &&
    typeof tx === 'object' &&
    typeof tx.id === 'string' &&
    typeof tx.type === 'string' &&
    Number.isFinite(Number(tx.amount))
  );
}

/** Coerce a raw tx into a well-formed object. */
function normalizeTx(tx) {
  const amount = Math.trunc(Number(tx.amount));
  return {
    ...tx,
    id: tx.id,
    type: tx.type,
    amount: Number.isFinite(amount) ? amount : 0,
    balanceAfter: Number.isFinite(Number(tx.balanceAfter)) ? Math.trunc(tx.balanceAfter) : 0,
    description: typeof tx.description === 'string' ? tx.description : '',
    orderId: typeof tx.orderId === 'string' ? tx.orderId : null,
    createdAt: Number.isFinite(Number(tx.createdAt)) ? Number(tx.createdAt) : Date.now(),
  };
}

/** Generate a reasonably-unique transaction id. */
function makeTxId() {
  try {
    return crypto.randomUUID();
  } catch {
    return `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

/**
 * Get the current wallet balance in IDR.
 * @returns {number}
 */
export function getBalance() {
  return readWalletState().balance;
}

/**
 * Top up the wallet. Records a `topup` transaction.
 *
 * @param {number} amount       - IDR integer to add (must be > 0).
 * @param {string} [description]- Optional description.
 * @returns {number} The new balance, or current balance if amount invalid.
 */
export function topUp(amount, description) {
  const amt = Math.trunc(Number(amount));
  if (!Number.isSafeInteger(amt) || amt <= 0) return getBalance();
  let state;
  try { state = readWalletState(true); } catch { return getBalance(); }
  if (!Number.isSafeInteger(state.balance + amt)) return state.balance;
  state.balance += amt;
  state.transactions.push({
    id: makeTxId(),
    type: 'topup',
    amount: amt,
    balanceAfter: state.balance,
    description: description || `Isi dompet Rp${amt.toLocaleString('id-ID')}`,
    orderId: null,
    createdAt: Date.now(),
  });
  return writeState(state) ? state.balance : state.balance - amt;
}

/** Alias preserving the prior module's camelCase. */
export const topup = topUp;

/**
 * Spend from the wallet. Fails (returns false) when the balance is
 * insufficient — the wallet never goes negative and nothing is recorded
 * on failure.
 *
 * @param {number} amount       - IDR integer to deduct (must be > 0).
 * @param {string} [orderId]    - Related order id.
 * @param {string} [description]- Optional description.
 * @returns {boolean} `true` if the spend succeeded.
 */
export function spend(amount, orderId, description) {
  const amt = Math.trunc(Number(amount));
  let state;
  try { state = readWalletState(true); } catch { return false; }
  return addDebit(state, amt, orderId, description) && writeState(state);
}

/** Stage a debit without writing or emitting an event. */
export function addDebit(state, amt, orderId, description) {
  if (!Number.isSafeInteger(amt) || amt <= 0 || state.balance < amt) return false;
  state.balance -= amt;
  state.transactions.push({
    id: makeTxId(),
    type: 'spend',
    amount: amt,
    balanceAfter: state.balance,
    description: description || 'Pembayaran pesanan',
    orderId: typeof orderId === 'string' ? orderId : null,
    createdAt: Date.now(),
  });
  return true;
}

/**
 * Refund a prior spend back into the wallet. Records a `refund` transaction.
 *
 * @param {number} amount       - IDR integer to refund (must be > 0).
 * @param {string} [orderId]    - Related order id.
 * @param {string} [description]- Optional description.
 * @returns {number} The new balance, or current balance if amount invalid.
 */
export function refund(amount, orderId, description) {
  const amt = Math.trunc(Number(amount));
  if (!Number.isSafeInteger(amt) || amt <= 0) return getBalance();
  let state;
  try { state = readWalletState(true); } catch { return getBalance(); }
  if (!Number.isSafeInteger(state.balance + amt)) return state.balance;
  state.balance += amt;
  state.transactions.push({
    id: makeTxId(),
    type: 'refund',
    amount: amt,
    balanceAfter: state.balance,
    description: description || 'Pengembalian dana',
    orderId: typeof orderId === 'string' ? orderId : null,
    createdAt: Date.now(),
  });
  return writeState(state) ? state.balance : state.balance - amt;
}

/**
 * Get the transaction history, newest first.
 * @returns {Object[]}
 */
export function getTransactions() {
  return readWalletState().transactions.slice().sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Get total amount "saved" — the sum of all spend transactions,
 * representing money that was "saved" by not actually buying anything.
 * @returns {number}
 */
export function getTotalSaved() {
  const txs = readWalletState().transactions;
  return txs.filter(t => t.type === 'spend').reduce((sum, t) => sum + t.amount, 0);
}

/** Wipe wallet data (used by "Hapus data belanja"). */
export function resetWallet() {
  writeState(clone(EMPTY_STATE));
}

export default {
  TOPUP_AMOUNTS,
  getBalance,
  topUp,
  topup,
  spend,
  refund,
  getTotalSaved,
  getTransactions,
  resetWallet,
};
