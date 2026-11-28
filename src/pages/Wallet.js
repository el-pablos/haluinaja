/**
 * HaluinAja — Wallet Page (/dompet)
 * Saldo Halu balance, top-up button, transaction history.
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { navigate } from '../router.js';
import { getBalance, getTransactions } from '../store/wallet.js';
import { formatIDR, formatDateTime } from '../utils/format.js';
export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  // Balance card
  const balance = getBalance();
  const balCard = document.createElement('div');
  balCard.style.background = 'linear-gradient(135deg, var(--color-banner-1-from), var(--color-banner-1-to))';
  balCard.style.color = '#fff';
  balCard.style.padding = '1.5rem 1rem';
  balCard.style.margin = '0.5rem';
  balCard.style.borderRadius = 'var(--radius-xl)';

  const balLabel = document.createElement('div');
  balLabel.style.fontSize = 'var(--text-sm)';
  balLabel.style.opacity = '0.9';
  balLabel.style.display = 'flex';
  balLabel.style.alignItems = 'center';
  balLabel.style.gap = '0.5rem';
  balLabel.appendChild(icon('wallet', 18));
  balLabel.append('Saldo Halu');
  balCard.appendChild(balLabel);

  const balVal = document.createElement('div');
  balVal.style.fontSize = 'var(--text-3xl)';
  balVal.style.fontWeight = 'var(--fw-black)';
  balVal.style.letterSpacing = '-0.025em';
  balVal.style.marginTop = '0.25rem';
  balVal.textContent = formatIDR(balance);
  balCard.appendChild(balVal);

  const topupBtn = document.createElement('button');
  topupBtn.className = 'btn btn-block';
  topupBtn.style.marginTop = '1rem';
  topupBtn.style.background = 'rgba(255,255,255,0.2)';
  topupBtn.style.color = '#fff';
  topupBtn.style.backdropFilter = 'blur(4px)';
  topupBtn.appendChild(icon('plus', 18));
  const topupLabel = document.createElement('span');
  topupLabel.textContent = 'Isi saldo';
  topupBtn.appendChild(topupLabel);
  topupBtn.addEventListener('click', () => navigate('/dompet/isi'));
  balCard.appendChild(topupBtn);

  content.appendChild(balCard);

  // Info
  const info = document.createElement('div');
  info.className = 'card';
  info.style.fontSize = 'var(--text-sm)';
  info.style.color = 'var(--color-neutral-400)';
  info.style.lineHeight = '1.5';
  const infoIcon = icon('info', 18);
  infoIcon.style.color = 'var(--color-halu-dark)';
  infoIcon.style.verticalAlign = 'middle';
  info.appendChild(infoIcon);
  const infoText = document.createElement('span');
  infoText.textContent = ' Saldo Halu cuma buat halu. Isi saldonya gratis. Gak terhubung ke bank atau dompet digital mana pun. Gak bisa dicairkan.';
  info.appendChild(infoText);
  content.appendChild(info);

  // Transactions
  const txs = getTransactions();
  const txHead = document.createElement('div');
  txHead.className = 'section-header';
  txHead.innerHTML = '<div class="section-title">Riwayat transaksi</div>';
  content.appendChild(txHead);

  if (txs.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = '<div class="icon">🧾</div><div class="title">Belum ada transaksi</div><div class="desc">Isi saldomu atau belanja dulu buat lihat riwayat di sini.</div>';
    content.appendChild(empty);
  } else {
    const list = document.createElement('div');
    txs.forEach(tx => {
      const row = document.createElement('div');
      row.className = 'card';
      row.style.padding = '0.75rem 1rem';
      row.style.margin = '0.25rem 0.5rem';
      row.style.display = 'flex';
      row.style.alignItems = 'center';
      row.style.justifyContent = 'space-between';

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.style.fontWeight = 'var(--fw-medium)';
      title.style.fontSize = 'var(--text-sm)';
      title.textContent = tx.description || (tx.type === 'topup' ? 'Isi saldo' : 'Transaksi');
      left.appendChild(title);
      const date = document.createElement('div');
      date.style.fontSize = 'var(--text-xs)';
      date.style.color = 'var(--color-neutral-400)';
      date.textContent = formatDateTime(tx.createdAt || tx.timestamp || Date.now());
      left.appendChild(date);
      row.appendChild(left);

      const amt = document.createElement('div');
      const isCredit = tx.type === 'topup' || tx.type === 'refund';
      amt.style.fontWeight = 'var(--fw-bold)';
      amt.style.color = isCredit ? 'var(--color-emerald-600)' : 'var(--color-halu-deep)';
      amt.textContent = (isCredit ? '+ ' : '− ') + formatIDR(tx.amount);
      row.appendChild(amt);

      list.appendChild(row);
    });
    content.appendChild(list);
  }

  content.appendChild(createFooter());

  return createShell(content, 'home');
}
