/* ============================================
   Request for Quotation Module (ME41)
   ============================================ */
const RFQModule = {
    render(container) {
        const rfqs = P2PState.get('rfqs');
        const prs = P2PState.get('purchaseRequisitions').filter(p => p.status === 'Approved');

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">Request for Quotation</div>
                    <div class="section-desc">Solicit quotations from vendors and compare pricing. SAP T-codes: <span class="tcode-box">ME41</span> Create RFQ, <span class="tcode-box">ME47</span> Maintain Quotation</div>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="RFQModule.switchTab(this,'rfqCreate')">Create RFQ</button>
                <button class="tab-btn" onclick="RFQModule.switchTab(this,'rfqList')">RFQ List (${rfqs.length})</button>
            </div>

            <div id="rfqCreate" class="tab-content active">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Create Request for Quotation</div>
                    </div>
                    ${prs.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">No approved Purchase Requisitions available. Approve a PR first.</div></div>'
                : `<form id="rfqForm" onsubmit="RFQModule.createRFQ(event)">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label class="form-label">Select Approved PR *</label>
                                    <select class="form-select" id="rfqPR" required onchange="RFQModule.loadPRDetails()">
                                        <option value="">— Select PR —</option>
                                        ${prs.map(pr => `<option value="${pr.id}">${pr.id} — ${pr.material} (Qty: ${pr.quantity})</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">RFQ Deadline *</label>
                                    <input type="date" class="form-input" id="rfqDeadline" required>
                                </div>
                            </div>
                            <div id="rfqPRDetails" class="mt-20" style="display:none;"></div>
                            <div class="mt-20">
                                <div class="card-title mb-16">Vendor Quotations</div>
                                <div class="info-box info">Enter at least 2 vendor quotations for comparison. In SAP, this is done via T-code <strong>ME47</strong> (Maintain Quotation).</div>
                                <div id="vendorQuotations">
                                    ${this.renderVendorRow(1)}
                                    ${this.renderVendorRow(2)}
                                    ${this.renderVendorRow(3)}
                                </div>
                            </div>
                            <div class="btn-group">
                                <button type="submit" class="btn btn-primary">📨 Create RFQ & Compare</button>
                            </div>
                        </form>`
            }
                </div>
            </div>

            <div id="rfqList" class="tab-content">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">All RFQs</div>
                    </div>
                    ${rfqs.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📨</div><div class="empty-state-text">No RFQs created yet.</div></div>'
                : rfqs.map(rfq => this.renderRFQDetail(rfq)).join('')
            }
                </div>
            </div>
        `;
    },

    renderVendorRow(num) {
        const vendors = ['Tata Steel Ltd.', 'JSW Steel', 'Jindal Industries', 'Reliance Materials', 'Vedanta Resources', 'Hindalco Industries'];
        return `
            <div class="form-grid mt-20" style="padding:16px;background:var(--bg-glass);border-radius:var(--radius-sm);border:1px solid var(--border-color);">
                <div class="form-group">
                    <label class="form-label">Vendor ${num} Name</label>
                    <select class="form-select" id="rfqVendor${num}">
                        <option value="">— Select Vendor —</option>
                        ${vendors.map(v => `<option value="${v}" ${num <= vendors.length ? '' : ''}>${v}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Quoted Unit Price (₹)</label>
                    <input type="number" class="form-input" id="rfqPrice${num}" step="0.01" min="0" placeholder="e.g. 245.00">
                </div>
                <div class="form-group">
                    <label class="form-label">Delivery Days</label>
                    <input type="number" class="form-input" id="rfqDays${num}" min="1" placeholder="e.g. 14">
                </div>
                <div class="form-group">
                    <label class="form-label">Payment Terms</label>
                    <select class="form-select" id="rfqTerms${num}">
                        <option value="Net 30">Net 30 Days</option>
                        <option value="Net 45">Net 45 Days</option>
                        <option value="Net 60">Net 60 Days</option>
                        <option value="Immediate">Immediate</option>
                    </select>
                </div>
            </div>
        `;
    },

    loadPRDetails() {
        const prId = document.getElementById('rfqPR').value;
        const div = document.getElementById('rfqPRDetails');
        if (!prId) { div.style.display = 'none'; return; }
        const pr = P2PState.get('purchaseRequisitions').find(p => p.id === prId);
        if (!pr) return;
        div.style.display = 'block';
        div.innerHTML = `
            <div class="info-box tip">
                <strong>PR Details:</strong> ${pr.material} | Qty: ${pr.quantity} ${pr.unit} | Plant: ${pr.plant} | Est. Value: ${pr.price ? formatCurrency(pr.quantity * pr.price) : 'N/A'}
            </div>
        `;
    },

    createRFQ(e) {
        e.preventDefault();
        const prId = document.getElementById('rfqPR').value;
        const pr = P2PState.get('purchaseRequisitions').find(p => p.id === prId);

        const vendors = [];
        for (let i = 1; i <= 3; i++) {
            const name = document.getElementById(`rfqVendor${i}`).value;
            const price = parseFloat(document.getElementById(`rfqPrice${i}`).value);
            const days = parseInt(document.getElementById(`rfqDays${i}`).value);
            const terms = document.getElementById(`rfqTerms${i}`).value;
            if (name && price) {
                vendors.push({ name, price, days: days || 0, terms });
            }
        }

        if (vendors.length < 2) {
            showToast('Please enter at least 2 vendor quotations for comparison.', 'warning');
            return;
        }

        const rfq = {
            id: P2PState.generateId('rfq'),
            prId: prId,
            material: pr.material,
            quantity: pr.quantity,
            unit: pr.unit,
            deadline: document.getElementById('rfqDeadline').value,
            vendors: vendors,
            selectedVendor: null,
            status: 'Open',
            createdAt: new Date().toISOString()
        };

        const rfqs = P2PState.get('rfqs');
        rfqs.push(rfq);
        P2PState.set('rfqs', rfqs);
        P2PState.addActivity('📨', `RFQ ${rfq.id} created for ${rfq.material} with ${vendors.length} vendor quotations`);

        showToast(`RFQ ${rfq.id} created. Compare vendors and select the best quote!`, 'success');
        Router.render('rfq');
    },

    renderRFQDetail(rfq) {
        const bestVendor = rfq.vendors.reduce((a, b) => a.price < b.price ? a : b);
        return `
            <div class="mb-20">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
                    <strong style="font-size:1.05rem;">${rfq.id}</strong>
                    <span class="badge ${getBadgeClass(rfq.status)}">${rfq.status}</span>
                    <span style="color:var(--text-muted);font-size:0.82rem;">PR: ${rfq.prId} | ${rfq.material} | Qty: ${rfq.quantity} ${rfq.unit}</span>
                </div>
                <div class="vendor-comparison">
                    ${rfq.vendors.map(v => `
                        <div class="vendor-card ${rfq.selectedVendor === v.name ? 'selected' : ''}" onclick="${rfq.status === 'Open' ? `RFQModule.selectVendor('${rfq.id}','${v.name}')` : ''}">
                            <div class="vendor-name">${v.name}</div>
                            <div class="vendor-price">${formatCurrency(v.price)}/unit</div>
                            <div class="vendor-details">
                                Total: ${formatCurrency(v.price * rfq.quantity)}<br>
                                Delivery: ${v.days} days | ${v.terms}
                            </div>
                            ${v.name === bestVendor.name ? '<div style="margin-top:8px;"><span class="badge badge-approved">★ Lowest Price</span></div>' : ''}
                            ${rfq.selectedVendor === v.name ? '<div style="margin-top:8px;"><span class="badge badge-completed">✓ Selected</span></div>' : ''}
                        </div>
                    `).join('')}
                </div>
                ${rfq.selectedVendor ? `
                    <div style="text-align:center;margin-top:8px;">
                        <button class="btn btn-primary btn-sm" onclick="location.hash='po'">→ Create Purchase Order for ${rfq.selectedVendor}</button>
                    </div>
                ` : ''}
            </div>
            <hr style="border-color:var(--border-color);margin:24px 0;">
        `;
    },

    selectVendor(rfqId, vendorName) {
        const rfqs = P2PState.get('rfqs');
        const rfq = rfqs.find(r => r.id === rfqId);
        if (rfq) {
            rfq.selectedVendor = vendorName;
            rfq.status = 'Completed';
            P2PState.set('rfqs', rfqs);
            P2PState.addActivity('✅', `Vendor "${vendorName}" selected for RFQ ${rfqId}`);
            showToast(`${vendorName} selected! Proceed to create a Purchase Order.`, 'success');
            Router.render('rfq');
        }
    },

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    }
};
