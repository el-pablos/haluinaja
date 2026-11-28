/**
 * HaluinAja — Wallet Top-up Page (/dompet/isi)
 * Current balance, nominal options, custom amount, "Isi sekarang".
 */

import { createShell, createFooter, icon, icons } from '../components/ui.js';
import { navigate } from '../router.js';
import { getBalance, topup } from '../store/wallet.js';
import { formatIDR } from '../utils/format.js';

const OPTIONS = [
  { label: 'Rp100 ribu', amount: 100000 },
  { label: 'Rp1 juta', amount: 1000000 },
  { label: 'Rp10 juta', amount: 10000000 },
  { label: 'Rp100 juta', amount: 100000000 },
  { label: 'Rp1 miliar', amount: 1000000000 },
  { label: 'Rp10 miliar', amount: 10000000000 },
  { label: 'Rp100 miliar', amount: 100000000000 },
  { label: 'Rp1 triliun', amount: 1000000000000 },
  { label: 'Rp10 triliun', amount: 10000000000000 },
];

export function render() {
  const content = document.createElement('div');
  content.className = 'page-enter';

  let selectedAmount = 0;

  // Back link + title
  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.alignItems = 'center';
  head.style.gap = '0.5rem';
  head.style.padding = '0.75rem 1rem';
  const back = document.createElement('button');
  back.className = 'btn btn-ghost';
  back.style.padding = '0.25rem';
  back.appendChild(icon('chevronLeft', 24));
  back.addEventListener('click', () => navigate('/dompet'));
  head.appendChild(back);
  const title = document.createElement('span');
  title.style.fontWeight = 'var(--fw-bold)';
  title.style.fontSize = 'var(--text-lg)';
  title.textContent = 'Isi Saldo Halu';
  head.appendChild(title);
  content.appendChild(head);

  // Current balance
  const balance = getBalance();
  const balCard = document.createElement('div');
  balCard.className = 'card';
  balCard.style.textAlign = 'center';
  const balLabel = document.createElement('div');
  balLabel.style.fontSize = 'var(--text-sm)';
  balLabel.style.color = 'var(--color-neutral-400)';
  balLabel.textContent = 'Saldo sekarang';
  balCard.appendChild(balLabel);
  const balVal = document.createElement('div');
  balVal.style.fontSize = 'var(--text-2xl)';
  balVal.style.fontWeight = 'var(--fw-black)';
  balVal.style.color = 'var(--color-halu-deep)';
  balVal.textContent = formatIDR(balance);
  balCard.appendChild(balVal);
  content.appendChild(balCard);

  // Nominal options
  const optHead = document.createElement('div');
  optHead.className = 'section-header';
  optHead.innerHTML = '<div class="section-title">Pilih nominal</div>';
  content.appendChild(optHead);

  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
  grid.style.gap = '0.5rem';
  grid.style.padding = '0 1rem';

  const optionBtns = [];
  OPTIONS.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'btn btn-secondary btn-block';
    btn.style.flexDirection = 'column';
    btn.style.minHeight = '3rem';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      selectedAmount = opt.amount;
      customInput.value = '';
      optionBtns.forEach(b => b.classList.remove('active-opt'));
      btn.classList.add('active-opt');
      updatePayBtn();
    });
    optionBtns.push(btn);
    grid.appendChild(btn);
  });
  content.appendChild(grid);

  // Custom amount
  const customHead = document.createElement('div');
  customHead.className = 'section-header';
  customHead.innerHTML = '<div class="section-title">Atau masukkin sendiri</div>';
  content.appendChild(customHead);

  const customWrap = document.createElement('div');
  customWrap.style.padding = '0 1rem';
  const customInput = document.createElement('input');
  customInput.type = 'text';
  customInput.inputMode = 'numeric';
  customInput.className = 'form-input';
  customInput.placeholder = 'Masukkin jumlah rupiah (cth: 500000)';
  customInput.addEventListener('input', () => {
    const digits = customInput.value.replace(/\D/g, '');
    selectedAmount = digits ? parseInt(digits, 10) : 0;
    optionBtns.forEach(b => b.classList.remove('active-opt'));
    updatePayBtn();
  });
  customWrap.appendChild(customInput);
  content.appendChild(customWrap);

  // Pay button (sticky)
  const payBar = document.createElement('div');
  payBar.style.padding = '0.75rem 1rem';
  payBar.style.position = 'sticky';
  payBar.style.bottom = '4.5rem';
  payBar.style.background = 'var(--color-surface)';
  payBar.style.borderTop = '1px solid var(--color-halu-line)';

  const payBtn = document.createElement('button');
  payBtn.className = 'btn btn-primary btn-block';
  payBtn.textContent = 'Isi sekarang';
  payBtn.disabled = true;
  payBtn.addEventListener('click', () => {
    if (selectedAmount > 0) {
      topup(selectedAmount, 'Isi saldo');
      navigate('/dompet');
    }
  });
  payBar.appendChild(payBtn);
  content.appendChild(payBar);

  function updatePayBtn() {
    payBtn.disabled = selectedAmount <= 0;
    payBtn.textContent = selectedAmount > 0 ? `Isi ${formatIDR(selectedAmount)}` : 'Isi sekarang';
  }

  // Info
  const info = document.createElement('p');
  info.style.fontSize = 'var(--text-xs)';
  info.style.color = 'var(--color-neutral-400)';
  info.style.textAlign = 'center';
  info.style.padding = '0.5rem 1rem';
  info.textContent = 'Isi saldo gratis. Gak terhubung ke bank atau dompet digital mana pun.';
  content.appendChild(info);

  // style tag for active option
  const st = document.createElement('style');
  st.textContent = '.active-opt{background:var(--color-halu)!important;color:#fff!important;border-color:var(--color-halu)!important}';
  content.appendChild(st);

  return createShell(content, 'wallet');
}
