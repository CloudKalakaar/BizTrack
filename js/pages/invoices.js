/**
 * Invoices Management & PDF Generation
 * Filter, view, download, print, and WhatsApp share invoices
 */

let invListState = {
  invoices: [],
  activeFilter: 'all',
  selectedInvoice: null
};

Router.register('/invoices', async (container) => {
  invListState.invoices = await DB.getAll('invoices');
  invListState.invoices.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  container.innerHTML = `
    <div style="padding-bottom:80px;">
      ${UI.pageHeader('inv_title_invoices')}

      <!-- Status Filter Tabs -->
      <div style="display:flex; gap:8px; margin-bottom:16px;">
        <button 
          class="btn-secondary filter-tab ${invListState.activeFilter === 'all' ? 'active' : ''}" 
          onclick="filterInvoices('all', this)"
          style="flex:1; padding:8px; font-size:var(--text-xs);"
        >
          ${t('inv_all')}
        </button>
        <button 
          class="btn-secondary filter-tab ${invListState.activeFilter === 'paid' ? 'active' : ''}" 
          onclick="filterInvoices('paid', this)"
          style="flex:1; padding:8px; font-size:var(--text-xs);"
        >
          ${t('inv_paid')}
        </button>
        <button 
          class="btn-secondary filter-tab ${invListState.activeFilter === 'pending' ? 'active' : ''}" 
          onclick="filterInvoices('pending', this)"
          style="flex:1; padding:8px; font-size:var(--text-xs);"
        >
          ${t('inv_pending')}
        </button>
      </div>

      <!-- Invoices List -->
      <div id="invoicesContainer">
        ${renderInvoicesList()}
      </div>

      <!-- Invoice Detail & Print Modal -->
      ${UI.bottomSheet('invoiceDetailModal', t('inv_title_invoices'), `
        <div id="invoiceDetailContent">
          <!-- dynamic invoice preview -->
        </div>
      `)}

    </div>
  `;
});

function renderInvoicesList() {
  const filtered = invListState.invoices.filter(inv => {
    if (invListState.activeFilter === 'all') return true;
    return inv.status === invListState.activeFilter;
  });

  if (filtered.length === 0) {
    return UI.emptyState(UI.icon('receipt', 44), 'inv_no_invoices');
  }

  return filtered.map(inv => `
    <div class="card" style="margin-bottom:12px; padding:16px; cursor:pointer;" onclick="viewInvoiceDetails('${inv.id}')">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
        <div>
          <div style="font-weight:700; font-family:var(--font-mono); font-size:var(--text-base); color:var(--text-primary);">
            ${inv.invoiceNumber}
          </div>
          <div style="font-size:var(--text-sm); font-weight:600; margin-top:2px;">
            ${inv.customerName || 'Customer'}
          </div>
          <div style="font-size:var(--text-xs); color:var(--text-tertiary);">
            ${UI.formatDate(inv.createdAt)} • ${UI.formatTime(inv.createdAt)}
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:800; font-family:var(--font-mono); font-size:var(--text-lg); color:var(--accent-primary);">
            ${UI.currency(inv.total)}
          </div>
          <span class="badge ${inv.status === 'paid' ? 'badge-success' : 'badge-warning'}">
            ${inv.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; padding-top:10px; border-top:1px solid var(--border-color); margin-top:10px;">
        <span style="font-size:var(--text-xs); color:var(--text-tertiary);">
          ${inv.items?.length || 0} items • Mode: ${inv.paymentMethod?.toUpperCase() || 'CASH'}
        </span>
        <div style="display:flex; gap:8px;" onclick="event.stopPropagation()">
          <button class="btn-secondary" style="padding:4px 10px; font-size:var(--text-xs);" onclick="viewInvoiceDetails('${inv.id}')">
            <span style="display:inline-flex; align-items:center; gap:6px;">${UI.icon('print', 14)} <span>${t('inv_print')}</span></span>
          </button>
          <button class="btn-primary" style="padding:4px 10px; font-size:var(--text-xs);" onclick="shareInvoiceWhatsApp('${inv.id}')">
            <span style="display:inline-flex; align-items:center; gap:6px;">${UI.icon('whatsapp', 14)} <span>WhatsApp</span></span>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterInvoices(filter, btn) {
  invListState.activeFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(b => {
    b.style.background = 'transparent';
    b.style.color = 'var(--text-primary)';
  });
  btn.style.background = 'var(--accent-info)';
  btn.style.color = '#fff';

  const container = document.getElementById('invoicesContainer');
  if (container) container.innerHTML = renderInvoicesList();
}

async function viewInvoiceDetails(invId) {
  const inv = invListState.invoices.find(i => i.id === invId);
  if (!inv) return;
  invListState.selectedInvoice = inv;
  const settings = await DB.getShopSettings();

  const content = document.getElementById('invoiceDetailContent');
  if (!content) return;

  content.innerHTML = `
    <!-- Printable Invoice Card -->
    <div id="printableInvoiceCard" style="background:#FFFFFF; color:#111111; border-radius:12px; padding:20px; font-family:sans-serif; margin-bottom:20px; box-shadow:0 4px 20px rgba(0,0,0,0.4);">
      
      <!-- Shop Header -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #EEEEEE; padding-bottom:12px; margin-bottom:12px;">
        <div style="display:flex; gap:12px; align-items:center;">
          ${settings.logo ? `<img src="${settings.logo}" style="width:52px; height:52px; object-fit:cover; border-radius:8px;" />` : ''}
          <div>
            <h2 style="font-size:18px; font-weight:800; margin:0; color:#111;">${settings.shopName}</h2>
            <div style="font-size:11px; color:#555; margin-top:2px; max-width:260px;">${settings.address}</div>
            <div style="font-size:11px; color:#555;">Ph: ${settings.phone}${settings.gstNumber ? ` • GSTIN: ${settings.gstNumber}` : ''}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:13px; font-weight:800; color:#444;">${t('inv_tax_invoice')}</div>
          <div style="font-size:13px; font-weight:700; font-family:monospace; color:#000;">${inv.invoiceNumber}</div>
          <div style="font-size:11px; color:#666;">Date: ${UI.formatDate(inv.createdAt)}</div>
        </div>
      </div>

      <!-- Bill To -->
      <div style="margin-bottom:12px; padding:8px 10px; background:#F8F8F8; border-radius:6px; font-size:12px;">
        <strong>${t('inv_bill_to')}:</strong> ${inv.customerName || 'Customer'}
        ${inv.customerPhone ? ` • Ph: ${inv.customerPhone}` : ''}
      </div>

      <!-- Items Table -->
      <table style="width:100%; border-collapse:collapse; font-size:12px; margin-bottom:12px;">
        <thead>
          <tr style="border-bottom:1.5px solid #DDD; text-align:left; color:#444;">
            <th style="padding:6px 0;">Item</th>
            <th style="text-align:center; padding:6px 0;">Qty</th>
            <th style="text-align:right; padding:6px 0;">Rate</th>
            <th style="text-align:right; padding:6px 0;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${(inv.items || []).map(item => `
            <tr style="border-bottom:1px solid #EEE;">
              <td style="padding:6px 0; font-weight:600;">${item.name}</td>
              <td style="text-align:center; padding:6px 0;">${item.qty} ${item.unit || ''}</td>
              <td style="text-align:right; padding:6px 0;">${UI.currency(item.price)}</td>
              <td style="text-align:right; padding:6px 0; font-weight:600;">${UI.currency(item.price * item.qty)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <!-- Totals Breakdown -->
      <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; font-size:12px; border-top:1px solid #DDD; padding-top:8px;">
        <div style="display:flex; justify-content:space-between; width:180px;">
          <span>Subtotal:</span>
          <span>${UI.currency(inv.subtotal)}</span>
        </div>
        ${inv.discount ? `
          <div style="display:flex; justify-content:space-between; width:180px; color:#C00;">
            <span>Discount:</span>
            <span>-${UI.currency(inv.discount)}</span>
          </div>
        ` : ''}
        ${inv.taxAmount ? `
          <div style="display:flex; justify-content:space-between; width:180px;">
            <span>GST (${inv.taxRate}%):</span>
            <span>+${UI.currency(inv.taxAmount)}</span>
          </div>
        ` : ''}
        <div style="display:flex; justify-content:space-between; width:180px; font-size:15px; font-weight:800; border-top:1.5px solid #111; padding-top:6px; margin-top:2px;">
          <span>Grand Total:</span>
          <span>${UI.currency(inv.total)}</span>
        </div>
      </div>

      <!-- Footer -->
      <div style="text-align:center; font-size:11px; color:#777; margin-top:16px; border-top:1px dashed #DDD; padding-top:8px;">
        ${t('inv_thank_you')}
      </div>
    </div>

    <!-- Actions -->
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
      <button class="btn-primary" onclick="triggerBrowserPrint('${inv.id}')" style="height:48px; display:flex; align-items:center; justify-content:center; gap:8px;">
        ${UI.icon('print', 18)}
        <span>${t('inv_print')} / PDF</span>
      </button>
      <button class="btn-secondary" onclick="shareInvoiceWhatsApp('${inv.id}')" style="height:48px; display:flex; align-items:center; justify-content:center; gap:8px;">
        ${UI.icon('whatsapp', 18)}
        <span>${t('inv_share_whatsapp')}</span>
      </button>
    </div>
  `;

  UI.openSheet('invoiceDetailModal');
}

async function triggerBrowserPrint(invId) {
  const inv = invListState.invoices.find(i => i.id === invId);
  if (!inv) return;
  const settings = await DB.getShopSettings();

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    Toast.show('Please allow popups to print/download PDF');
    return;
  }

  const itemsHtml = (inv.items || []).map(item => `
    <tr>
      <td style="padding:8px 4px; border-bottom:1px solid #ddd;">${item.name}</td>
      <td style="padding:8px 4px; text-align:center; border-bottom:1px solid #ddd;">${item.qty} ${item.unit || ''}</td>
      <td style="padding:8px 4px; text-align:right; border-bottom:1px solid #ddd;">${UI.currency(item.price)}</td>
      <td style="padding:8px 4px; text-align:right; border-bottom:1px solid #ddd; font-weight:bold;">${UI.currency(item.price * item.qty)}</td>
    </tr>
  `).join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Invoice - ${inv.invoiceNumber}</title>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 20px; color: #111; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #333; padding-bottom: 12px; margin-bottom: 16px; }
          .logo { max-width: 60px; max-height: 60px; object-fit: cover; border-radius: 8px; margin-right: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
          th { border-bottom: 2px solid #333; text-align: left; padding: 6px 4px; font-size: 13px; }
          .totals { margin-top: 16px; float: right; width: 220px; }
          .totals-row { display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 13px; }
          .grand-total { font-size: 16px; font-weight: bold; border-top: 2px solid #111; padding-top: 6px; margin-top: 6px; }
          @media print {
            body { margin: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display:flex; align-items:center;">
            ${settings.logo ? `<img class="logo" src="${settings.logo}" />` : ''}
            <div>
              <h1 style="margin:0; font-size:20px;">${settings.shopName}</h1>
              <div style="font-size:12px; color:#555;">${settings.address}</div>
              <div style="font-size:12px; color:#555;">Phone: ${settings.phone} ${settings.gstNumber ? ' | GSTIN: ' + settings.gstNumber : ''}</div>
            </div>
          </div>
          <div style="text-align:right;">
            <h2 style="margin:0; font-size:16px;">TAX INVOICE</h2>
            <div style="font-size:14px; font-weight:bold; font-family:monospace;">${inv.invoiceNumber}</div>
            <div style="font-size:12px; color:#555;">Date: ${UI.formatDate(inv.createdAt)}</div>
          </div>
        </div>

        <div style="background:#f4f4f4; padding:8px 12px; border-radius:6px; font-size:13px; margin-bottom:16px;">
          <strong>Billed To:</strong> ${inv.customerName || 'Customer'} ${inv.customerPhone ? ' | ' + inv.customerPhone : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>Item Description</th>
              <th style="text-align:center;">Qty</th>
              <th style="text-align:right;">Rate</th>
              <th style="text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="totals">
          <div class="totals-row">
            <span>Subtotal:</span>
            <span>${UI.currency(inv.subtotal)}</span>
          </div>
          ${inv.discount ? `
            <div class="totals-row" style="color:#c00;">
              <span>Discount:</span>
              <span>-${UI.currency(inv.discount)}</span>
            </div>
          ` : ''}
          ${inv.taxAmount ? `
            <div class="totals-row">
              <span>GST (${inv.taxRate}%):</span>
              <span>+${UI.currency(inv.taxAmount)}</span>
            </div>
          ` : ''}
          <div class="totals-row grand-total">
            <span>Grand Total:</span>
            <span>${UI.currency(inv.total)}</span>
          </div>
        </div>

        <div style="clear:both; padding-top:40px; text-align:center; font-size:12px; color:#666;">
          ${t('inv_thank_you')}
        </div>

        <div style="text-align:center; margin-top:20px;">
          <button onclick="window.print()" style="padding:10px 20px; font-size:14px; background:#000; color:#fff; border:none; border-radius:6px; cursor:pointer;">
            Print / Save as PDF
          </button>
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
}

async function shareInvoiceWhatsApp(invId) {
  const inv = invListState.invoices.find(i => i.id === invId);
  if (!inv) return;
  const settings = await DB.getShopSettings();

  const lines = [
    `🧾 *${settings.shopName}*`,
    `Invoice: *${inv.invoiceNumber}*`,
    `Date: ${UI.formatDate(inv.createdAt)}`,
    `Customer: ${inv.customerName || 'Customer'}`,
    `--------------------------`,
    ...(inv.items || []).map(item => `• ${item.name} x${item.qty} = ${UI.currency(item.price * item.qty)}`),
    `--------------------------`,
    `Total: *${UI.currency(inv.total)}* (${inv.paymentMethod?.toUpperCase() || 'PAID'})`,
    `\nThank you for shopping with us!`
  ];

  const text = encodeURIComponent(lines.join('\n'));
  const phone = inv.customerPhone ? inv.customerPhone.replace(/[^0-9]/g, '') : '';
  const url = phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
  window.open(url, '_blank');
}
