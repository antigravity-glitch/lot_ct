/* ================================================
   LOTTERY TICKET COUNTER — script.js
   ================================================ */

'use strict';

// ── Configuration ────────────────────────────────
const DENOMINATIONS = [
    { id: 'd1',   label: '$1',   value: 1   },
    { id: 'd2',   label: '$2',   value: 2   },
    { id: 'd3',   label: '$3',   value: 3   },
    { id: 'd4',   label: '$4',   value: 4   },
    { id: 'd5',   label: '$5',   value: 5   },
    { id: 'd10',  label: '$10',  value: 10  },
    { id: 'd20',  label: '$20',  value: 20  },
    { id: 'd30',  label: '$30',  value: 30  },
    { id: 'd50',  label: '$50',  value: 50  },
    { id: 'd100', label: '$100', value: 100 },
];

// Result accent colors matching card accents
const RESULT_COLORS = {
    d1:   '#34d399', d2:  '#60a5fa', d3:  '#a78bfa',
    d4:   '#f472b6', d5:  '#fbbf24', d10: '#fb923c',
    d20:  '#38bdf8', d30: '#f87171', d50: '#c084fc',
    d100: '#fde68a',
};

// ── State ─────────────────────────────────────────
// bunchCounts[denomId] = number of bunch rows currently rendered
const bunchCounts = {};

// ── DOM helpers ──────────────────────────────────
const $  = (id) => document.getElementById(id);
const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls)  e.className = cls;
    if (html) e.innerHTML = html;
    return e;
};

// ── Build all lottery cards ───────────────────────
function buildCards() {
    const grid = $('lottery-grid');
    grid.innerHTML = '';

    DENOMINATIONS.forEach((denom) => {
        bunchCounts[denom.id] = 1;

        const card = el('div', `lottery-card card-${denom.id}`);
        card.id = `card-${denom.id}`;

        // Header
        const header = el('div', 'card-header');
        header.innerHTML = `
            <span class="card-badge">${denom.label}</span>
            <span class="card-title">Scratch Card</span>
        `;
        card.appendChild(header);

        // ── Bunch section ──
        const bunchLabel = el('div', 'section-label');
        bunchLabel.innerHTML = `<span class="section-label-icon">🗂</span> Bunch Count`;
        card.appendChild(bunchLabel);

        const bunchList = el('div', 'bunch-list');
        bunchList.id = `bunch-list-${denom.id}`;
        bunchList.appendChild(makeBunchRow(denom.id, 1));
        card.appendChild(bunchList);

        // Add bunch button
        const addBtn = el('button', 'btn-add-bunch');
        addBtn.type = 'button';
        addBtn.id   = `add-bunch-${denom.id}`;
        addBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            Add Another Bunch
        `;
        addBtn.addEventListener('click', () => addBunch(denom.id));
        card.appendChild(addBtn);

        // Divider
        card.appendChild(el('hr', 'card-divider'));

        // ── Loose section ──
        const looseLabel = el('div', 'section-label');
        looseLabel.innerHTML = `<span class="section-label-icon">🎫</span> Loose Count`;
        card.appendChild(looseLabel);

        const looseRow = el('div', 'loose-row');
        const looseWrap = el('div', 'input-wrap loose-count-wrap');
        looseWrap.innerHTML = `<span class="input-mini-label">Quantity (individual tickets)</span>`;
        const looseInput = document.createElement('input');
        looseInput.type        = 'number';
        looseInput.id          = `loose-${denom.id}`;
        looseInput.min         = '0';
        looseInput.placeholder = '0';
        looseInput.addEventListener('input', () => liveSubtotal(denom.id));
        looseWrap.appendChild(looseInput);
        looseRow.appendChild(looseWrap);

        const looseBadge = el('div', 'loose-badge', 'LOOSE');
        looseRow.appendChild(looseBadge);
        card.appendChild(looseRow);

        // Subtotal strip
        const subtotal = el('div', 'card-subtotal');
        subtotal.id = `subtotal-${denom.id}`;
        subtotal.innerHTML = `
            <span>Running total</span>
            <span class="card-subtotal-value" id="subtotal-val-${denom.id}">—</span>
        `;
        card.appendChild(subtotal);

        grid.appendChild(card);
    });
}

// ── Make a single bunch row ───────────────────────
function makeBunchRow(denomId, index) {
    const row = el('div', 'bunch-row');
    row.id = `bunch-row-${denomId}-${index}`;

    // Row label
    const lbl = el('div', 'bunch-label', `Bunch #${index}`);
    row.appendChild(lbl);

    // Start input
    const startWrap = el('div', 'input-wrap');
    startWrap.innerHTML = `<span class="input-mini-label">Serial Start</span>`;
    const startInput = document.createElement('input');
    startInput.type        = 'number';
    startInput.id          = `start-${denomId}-${index}`;
    startInput.min         = '0';
    startInput.placeholder = 'e.g. 000';
    startInput.addEventListener('input', () => liveSubtotal(denomId));
    startWrap.appendChild(startInput);
    row.appendChild(startWrap);

    // End input
    const endWrap = el('div', 'input-wrap');
    endWrap.innerHTML = `<span class="input-mini-label">Serial End</span>`;
    const endInput = document.createElement('input');
    endInput.type        = 'number';
    endInput.id          = `end-${denomId}-${index}`;
    endInput.min         = '0';
    endInput.placeholder = 'e.g. 019';
    endInput.addEventListener('input', () => liveSubtotal(denomId));
    endWrap.appendChild(endInput);
    row.appendChild(endWrap);

    // Remove button (hidden on first row)
    const removeBtn = el('button', 'btn-remove-bunch');
    removeBtn.type      = 'button';
    removeBtn.title     = 'Remove this bunch';
    removeBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    removeBtn.style.visibility = index === 1 ? 'hidden' : 'visible';
    removeBtn.addEventListener('click', () => removeBunch(denomId, index));
    row.appendChild(removeBtn);

    return row;
}

// ── Add a bunch row ───────────────────────────────
function addBunch(denomId) {
    bunchCounts[denomId]++;
    const idx  = bunchCounts[denomId];
    const list = $(`bunch-list-${denomId}`);
    list.appendChild(makeBunchRow(denomId, idx));
    // Reveal remove button on first row now that there are siblings
    const firstRemove = $(`bunch-row-${denomId}-1`)?.querySelector('.btn-remove-bunch');
    if (firstRemove) firstRemove.style.visibility = 'visible';
    liveSubtotal(denomId);
    toast('Bunch row added', 'success');
}

// ── Remove a bunch row ────────────────────────────
function removeBunch(denomId, index) {
    const row = $(`bunch-row-${denomId}-${index}`);
    if (row) {
        row.style.opacity    = '0';
        row.style.transform  = 'translateY(-8px)';
        row.style.transition = 'all 0.2s ease';
        setTimeout(() => {
            row.remove();
            // If only 1 row remains, hide its remove button
            const list = $(`bunch-list-${denomId}`);
            const remaining = list.querySelectorAll('.bunch-row');
            if (remaining.length === 1) {
                const btn = remaining[0].querySelector('.btn-remove-bunch');
                if (btn) btn.style.visibility = 'hidden';
            }
            liveSubtotal(denomId);
        }, 200);
    }
}

// ── Live subtotal per card ────────────────────────
function liveSubtotal(denomId) {
    const { total, valid } = calcDenom(denomId);
    const strip = $(`subtotal-${denomId}`);
    const val   = $(`subtotal-val-${denomId}`);
    if (!strip || !val) return;

    if (total > 0) {
        val.textContent = `${total} ticket${total !== 1 ? 's' : ''}`;
        strip.classList.add('visible');
    } else {
        strip.classList.remove('visible');
    }
}

// ── Calculate total for one denomination ──────────
function calcDenom(denomId) {
    const list   = $(`bunch-list-${denomId}`);
    const rows   = list ? list.querySelectorAll('.bunch-row') : [];
    let bunchTotal = 0;
    let valid      = true;
    let errorRows  = [];

    rows.forEach((row) => {
        const idAttr = row.id; // bunch-row-DENOMID-INDEX
        const parts  = idAttr.split('-');
        const idx    = parts[parts.length - 1];

        const startEl = $(`start-${denomId}-${idx}`);
        const endEl   = $(`end-${denomId}-${idx}`);

        if (!startEl || !endEl) return;

        const startVal = startEl.value.trim();
        const endVal   = endEl.value.trim();

        // Clear previous errors
        startEl.classList.remove('input-error');
        endEl.classList.remove('input-error');

        // Both empty → skip (0 count)
        if (startVal === '' && endVal === '') return;

        // One filled, one not → skip gracefully (treat as 0)
        if (startVal === '' || endVal === '') return;

        const s = parseInt(startVal, 10);
        const e = parseInt(endVal, 10);

        if (isNaN(s) || isNaN(e) || e < s) {
            valid = false;
            if (e < s) {
                startEl.classList.add('input-error');
                endEl.classList.add('input-error');
            }
            return;
        }

        bunchTotal += (e - s + 1);
    });

    const looseEl    = $(`loose-${denomId}`);
    const looseCount = looseEl && looseEl.value !== '' ? parseInt(looseEl.value, 10) : 0;
    const loose      = isNaN(looseCount) || looseCount < 0 ? 0 : looseCount;

    return { total: bunchTotal + loose, bunchTotal, loose, valid };
}

// ── Calculate all and render results ─────────────
function calculateAll() {
    let hasAnyData   = false;
    let grandTotal   = 0;
    let grandValue   = 0;
    let hasError     = false;
    const results    = [];

    DENOMINATIONS.forEach((denom) => {
        const { total, bunchTotal, loose, valid } = calcDenom(denom.id);
        if (!valid) hasError = true;
        if (total > 0) hasAnyData = true;
        grandTotal += total;
        grandValue += total * denom.value;
        results.push({ denom, total, bunchTotal, loose, valid });
    });

    if (!hasAnyData) {
        toast('Please enter at least one count first.', 'error');
        return;
    }

    if (hasError) {
        toast('Some serial numbers look incorrect (end < start). Please check highlighted fields.', 'error');
        // Still show — just warn
    }

    renderResults(results, grandTotal, grandValue);
}

// ── Render results panel ──────────────────────────
function renderResults(results, grandTotal, grandValue) {
    const panel      = $('results-panel');
    const grid       = $('results-grid');
    const footer     = $('results-footer');

    panel.classList.remove('hidden');
    grid.innerHTML  = '';
    footer.innerHTML = '';

    results.forEach((r, i) => {
        if (r.total === 0) return; // skip empty

        const item = el('div', 'result-item');
        item.style.animationDelay = `${i * 0.04}s`;

        const color = RESULT_COLORS[r.denom.id] || '#a78bfa';

        item.innerHTML = `
            <div class="result-denom" style="color:${color}">${r.denom.label} Tickets</div>
            <div class="result-count" style="color:${color}">${r.total}</div>
            <div class="result-value">= $${(r.total * r.denom.value).toFixed(2)} face value</div>
            <div class="result-breakdown">
                🗂 Bunch: ${r.bunchTotal} &nbsp;|&nbsp; 🎫 Loose: ${r.loose}
            </div>
        `;
        grid.appendChild(item);
    });

    // Grand total
    const gtBox = el('div', 'grand-total-box');
    gtBox.innerHTML = `
        <div class="label">🎰 Grand Total Tickets</div>
        <div class="value">${grandTotal.toLocaleString()}</div>
        <div class="sublabel">Face value: $${grandValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
    `;
    footer.appendChild(gtBox);

    // Timestamp
    const now = new Date();
    const ts  = el('div', 'timestamp');
    ts.textContent = `Report generated: ${now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })} at ${now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' })}`;
    footer.appendChild(ts);

    // Scroll to results
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast(`Totals calculated — ${grandTotal.toLocaleString()} tickets found`, 'success');
}

// ── Reset everything ──────────────────────────────
function resetAll() {
    if (!confirm('Reset all entries? This cannot be undone.')) return;
    buildCards();
    $('results-panel').classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast('All fields cleared', 'success');
}

// ── Toast notifications ───────────────────────────
function toast(msg, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = el('div', 'toast-container');
        document.body.appendChild(container);
    }

    const icons = { success: '✅', error: '⚠️', info: 'ℹ️' };
    const t = el('div', `toast ${type}`);
    t.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${msg}`;
    container.appendChild(t);

    setTimeout(() => t.remove(), 3100);
}

// ── Wire up buttons ───────────────────────────────
function init() {
    buildCards();

    $('btn-count').addEventListener('click', calculateAll);
    $('btn-reset').addEventListener('click', resetAll);
}

document.addEventListener('DOMContentLoaded', init);
