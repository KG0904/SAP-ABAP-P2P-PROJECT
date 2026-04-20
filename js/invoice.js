/* ============================================
   Invoice Verification Module (MIRO)
   ============================================ */
const InvoiceModule = {
    render(container) {
        const invoices = P2PState.get('invoices');
        const grs = P2PState.get('goodsReceipts');
        const pos = P2PState.get('purchaseOrders').filter(p => p.status === 'Completed' || p.status === 'Partially Received');

        // Get POs that have at least one GR
        const posWithGR = pos.filter(po => grs.some(g => g.poId === po.id));

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">Invoice Verification</div>
                    <div class="section-desc">Verify vendor invoices with 3-way matching (PO ↔ GR ↔ Invoice). SAP T-codes: <span class="tcode-box">MIRO</span> Enter Invoice, <span class="tcode-box">MIR4</span> Display Invoice</div>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="InvoiceModule.switchTab(this,'invCreate')">Enter Invoice</button>
                <button class="tab-btn" onclick="InvoiceModule.switchTab(this,'invList')">Invoice List (${invoices.length})</button>
            </div>

            <div id="invCreate" class="tab-content active">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Enter Vendor Invoice</div>
                    </div>
                    ${posWithGR.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">🧾</div><div class="empty-state-text">No Purchase Orders with Goods Receipt available. Post a GR first.</div></div>'
                : `<form id="invForm" onsubmit="InvoiceModule.createInvoice(event)">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label class="form-label">Select Purchase Order *</label>
                                    <select class="form-select" id="invPO" required onchange="InvoiceModule.loadPODetails()">
                                        <option value="">— Select PO —</option>
                                        ${posWithGR.map(po => `<option value="${po.id}">${po.id} — ${po.material} | Vendor: ${po.vendor}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Invoice Number *</label>
                                    <input type="text" class="form-input" id="invNumber" required placeholder="Vendor's invoice number e.g. VND-INV-2026-0044">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Invoice Date *</label>
                                    <input type="date" class="form-input" id="invDate" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Invoice Quantity *</label>
                                    <input type="number" class="form-input" id="invQuantity" min="1" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Invoice Unit Price (₹) *</label>
                                    <input type="number" class="form-input" id="invPrice" step="0.01" min="0" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Tax Amount (₹)</label>
                                    <input type="number" class="form-input" id="invTax" step="0.01" value="0">
                                </div>
                            </div>
                            <div id="invPODetails" class="mt-20" style="display:none;"></div>
                            <div class="btn-group">
                                <button type="submit" class="btn btn-primary">🧾 Verify & Post Invoice</button>
                            </div>
                        </form>`
            }
                </div>
            </div>

            <div id="invList" class="tab-content">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">All Invoices</div>
                    </div>
                    ${invoices.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">🧾</div><div class="empty-state-text">No invoices entered yet.</div></div>'
                : invoices.map(inv => this.renderInvoiceDetail(inv)).join('')
            }
                </div>
            </div>
        `;
    },

    loadPODetails() {
        const poId = document.getElementById('invPO').value;
        const div = document.getElementById('invPODetails');
        if (!poId) { div.style.display = 'none'; return; }

        const po = P2PState.get('purchaseOrders').find(p => p.id === poId);
        const grs = P2PState.get('goodsReceipts').filter(g => g.poId === poId);
        const totalReceived = grs.reduce((s, g) => s + g.quantity, 0);

        div.style.display = 'block';
        div.innerHTML = `
            <div class="info-box info">
                <strong>3-Way Match Reference</strong><br>
                PO Quantity: <strong>${po.quantity}</strong> | PO Unit Price: <strong>${formatCurrency(po.price)}</strong> | PO Total: <strong>${formatCurrency(po.quantity * po.price)}</strong><br>
                GR Total Received: <strong>${totalReceived}</strong> units
            </div>
        `;
        document.getElementById('invQuantity').value = totalReceived;
        document.getElementById('invPrice').value = po.price;
    },

    createInvoice(e) {
        e.preventDefault();
        const poId = document.getElementById('invPO').value;
        const po = P2PState.get('purchaseOrders').find(p => p.id === poId);
        const grs = P2PState.get('goodsReceipts').filter(g => g.poId === poId);
        const grTotalQty = grs.reduce((s, g) => s + g.quantity, 0);

        const invQty = parseInt(document.getElementById('invQuantity').value);
        const invPrice = parseFloat(document.getElementById('invPrice').value);
        const tax = parseFloat(document.getElementById('invTax').value) || 0;

        // 3-way match
        const qtyMatchPO = invQty === po.quantity;
        const qtyMatchGR = invQty === grTotalQty;
        const priceMatch = invPrice === po.price;
        const isMatched = qtyMatchPO && qtyMatchGR && priceMatch;

        const invoice = {
            id: P2PState.generateId('inv'),
            poId,
            vendor: po.vendor,
            material: po.material,
            invoiceNumber: document.getElementById('invNumber').value,
            invoiceDate: document.getElementById('invDate').value,
            quantity: invQty,
            unitPrice: invPrice,
            tax,
            totalAmount: (invQty * invPrice) + tax,
            poQuantity: po.quantity,
            poPrice: po.price,
            grQuantity: grTotalQty,
            qtyMatchPO, qtyMatchGR, priceMatch,
            isMatched,
            status: isMatched ? 'Verified' : 'Blocked',
            createdAt: new Date().toISOString()
        };

        const invoices = P2PState.get('invoices');
        invoices.push(invoice);
        P2PState.set('invoices', invoices);

        P2PState.addActivity('🧾', `Invoice ${invoice.id} (${invoice.invoiceNumber}) — 3-way match: ${isMatched ? '✅ Matched' : '❌ Mismatch'}`);
        showToast(isMatched
            ? `Invoice ${invoice.id} verified — 3-way match successful!`
            : `Invoice ${invoice.id} blocked — 3-way match failed. Review discrepancies.`, isMatched ? 'success' : 'warning');
        Router.render('invoice');
    },

    renderInvoiceDetail(inv) {
        return `
            <div class="mb-20">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
                    <strong style="font-size:1.05rem;">${inv.id}</strong>
                    <span class="badge ${getBadgeClass(inv.status)}">${inv.status}</span>
                    <span style="color:var(--text-muted);font-size:0.8rem;">Invoice: ${inv.invoiceNumber} | PO: ${inv.poId} | Vendor: ${inv.vendor}</span>
                </div>

                <!-- 3-Way Match -->
                <div class="match-display">
                    <div class="match-column">
                        <div class="match-column-title">PO Quantity</div>
                        <div class="match-value">${inv.poQuantity}</div>
                        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">@ ${formatCurrency(inv.poPrice)}/unit</div>
                    </div>
                    <div class="match-column">
                        <div class="match-column-title">GR Quantity</div>
                        <div class="match-value">${inv.grQuantity}</div>
                        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">Received</div>
                    </div>
                    <div class="match-column">
                        <div class="match-column-title">Invoice Quantity</div>
                        <div class="match-value">${inv.quantity}</div>
                        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">@ ${formatCurrency(inv.unitPrice)}/unit</div>
                    </div>
                </div>
                <div class="match-status ${inv.isMatched ? 'match-ok' : 'match-fail'}">
                    ${inv.isMatched
                ? '✅ 3-Way Match Successful — PO, GR, and Invoice quantities and prices match'
                : `❌ 3-Way Match Failed — ${!inv.qtyMatchPO ? 'PO qty mismatch. ' : ''}${!inv.qtyMatchGR ? 'GR qty mismatch. ' : ''}${!inv.priceMatch ? 'Price mismatch.' : ''}`
            }
                </div>

                <div style="display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;">
                    <span style="font-size:0.9rem;"><strong>Total: ${formatCurrency(inv.totalAmount)}</strong> (incl. tax: ${formatCurrency(inv.tax)})</span>
                    ${inv.status === 'Blocked' ? `<button class="btn btn-warning btn-sm" onclick="InvoiceModule.releaseInvoice('${inv.id}')">Release Invoice</button>` : ''}
                    ${inv.status === 'Verified' ? `<button class="btn btn-success btn-sm" onclick="location.hash='payment'">→ Process Payment</button>` : ''}
                </div>
            </div>
            <hr style="border-color:var(--border-color);margin:20px 0;">
        `;
    },

    releaseInvoice(id) {
        const invoices = P2PState.get('invoices');
        const inv = invoices.find(i => i.id === id);
        if (inv) {
            inv.status = 'Verified';
            inv.isMatched = true;
            inv.releasedAt = new Date().toISOString();
            P2PState.set('invoices', invoices);
            P2PState.addActivity('🔓', `Invoice ${id} manually released for payment`);
            showToast(`Invoice ${id} released for payment.`, 'success');
            Router.render('invoice');
        }
    },

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    }
};
