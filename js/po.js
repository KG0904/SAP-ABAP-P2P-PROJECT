/* ============================================
   Purchase Order Module (ME21N)
   ============================================ */
const POModule = {
    render(container) {
        const pos = P2PState.get('purchaseOrders');
        const rfqs = P2PState.get('rfqs').filter(r => r.selectedVendor);
        const prs = P2PState.get('purchaseRequisitions').filter(p => p.status === 'Approved');

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">Purchase Order</div>
                    <div class="section-desc">Create formal purchase orders to vendors. SAP T-codes: <span class="tcode-box">ME21N</span> Create PO, <span class="tcode-box">ME23N</span> Display PO</div>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="POModule.switchTab(this,'poCreate')">Create PO</button>
                <button class="tab-btn" onclick="POModule.switchTab(this,'poList')">PO List (${pos.length})</button>
            </div>

            <div id="poCreate" class="tab-content active">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">New Purchase Order</div>
                    </div>
                    ${(rfqs.length === 0 && prs.length === 0)
                ? '<div class="empty-state"><div class="empty-state-icon">📄</div><div class="empty-state-text">No approved PRs or completed RFQs available. Complete an RFQ or approve a PR first.</div></div>'
                : `<form id="poForm" onsubmit="POModule.createPO(event)">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label class="form-label">Source</label>
                                    <select class="form-select" id="poSource" onchange="POModule.loadSource()">
                                        <option value="">— Select Source —</option>
                                        ${rfqs.map(r => `<option value="rfq:${r.id}">RFQ: ${r.id} — ${r.material} → ${r.selectedVendor}</option>`).join('')}
                                        ${prs.filter(p => !rfqs.some(r => r.prId === p.id)).map(p => `<option value="pr:${p.id}">PR: ${p.id} — ${p.material}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">PO Type</label>
                                    <select class="form-select" id="poType">
                                        <option value="NB">NB — Standard PO</option>
                                        <option value="FO">FO — Framework Order</option>
                                        <option value="UB">UB — Stock Transport Order</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Vendor Name *</label>
                                    <input type="text" class="form-input" id="poVendor" required placeholder="Selected from RFQ">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Material *</label>
                                    <input type="text" class="form-input" id="poMaterial" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Quantity *</label>
                                    <input type="number" class="form-input" id="poQuantity" min="1" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Unit Price (₹) *</label>
                                    <input type="number" class="form-input" id="poPrice" step="0.01" min="0" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Delivery Date *</label>
                                    <input type="date" class="form-input" id="poDeliveryDate" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Payment Terms</label>
                                    <select class="form-select" id="poPayTerms">
                                        <option value="Net 30">Net 30 Days</option>
                                        <option value="Net 45">Net 45 Days</option>
                                        <option value="Net 60">Net 60 Days</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Plant</label>
                                    <select class="form-select" id="poPlant">
                                        <option value="1000">Plant 1000 — Mumbai</option>
                                        <option value="2000">Plant 2000 — Delhi</option>
                                        <option value="3000">Plant 3000 — Bangalore</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Company Code</label>
                                    <select class="form-select" id="poCompanyCode">
                                        <option value="1000">1000 — India Operations</option>
                                        <option value="2000">2000 — South Division</option>
                                    </select>
                                </div>
                            </div>
                            <div class="btn-group">
                                <button type="submit" class="btn btn-primary">📄 Create Purchase Order</button>
                            </div>
                        </form>`
            }
                </div>
            </div>

            <div id="poList" class="tab-content">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">All Purchase Orders</div>
                    </div>
                    ${pos.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📄</div><div class="empty-state-text">No Purchase Orders created yet.</div></div>'
                : `<div class="table-container">
                            <table class="data-table">
                                <thead>
                                    <tr><th>PO Number</th><th>Vendor</th><th>Material</th><th>Qty</th><th>Unit Price</th><th>Total Value</th><th>Del. Date</th><th>Status</th><th>Actions</th></tr>
                                </thead>
                                <tbody>
                                    ${pos.map(po => `
                                        <tr>
                                            <td><strong>${po.id}</strong></td>
                                            <td>${po.vendor}</td>
                                            <td>${po.material}</td>
                                            <td>${po.quantity}</td>
                                            <td>${formatCurrency(po.price)}</td>
                                            <td><strong>${formatCurrency(po.quantity * po.price)}</strong></td>
                                            <td>${formatDate(po.deliveryDate)}</td>
                                            <td><span class="badge ${getBadgeClass(po.status)}">${po.status}</span></td>
                                            <td>
                                                ${po.status === 'Created' ? `<button class="btn btn-success btn-sm" onclick="POModule.sendPO('${po.id}')">Send to Vendor</button>` : ''}
                                                ${po.status === 'Sent' ? `<button class="btn btn-primary btn-sm" onclick="location.hash='gr'">→ Goods Receipt</button>` : ''}
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>`
            }
                </div>
            </div>
        `;
    },

    loadSource() {
        const val = document.getElementById('poSource').value;
        if (!val) return;
        const [type, id] = val.split(':');

        if (type === 'rfq') {
            const rfq = P2PState.get('rfqs').find(r => r.id === id);
            if (rfq) {
                const vendor = rfq.vendors.find(v => v.name === rfq.selectedVendor);
                document.getElementById('poVendor').value = rfq.selectedVendor;
                document.getElementById('poMaterial').value = rfq.material;
                document.getElementById('poQuantity').value = rfq.quantity;
                document.getElementById('poPrice').value = vendor ? vendor.price : '';
            }
        } else if (type === 'pr') {
            const pr = P2PState.get('purchaseRequisitions').find(p => p.id === id);
            if (pr) {
                document.getElementById('poMaterial').value = pr.material;
                document.getElementById('poQuantity').value = pr.quantity;
                document.getElementById('poPrice').value = pr.price || '';
                document.getElementById('poPlant').value = pr.plant;
            }
        }
    },

    createPO(e) {
        e.preventDefault();
        const po = {
            id: P2PState.generateId('po'),
            source: document.getElementById('poSource').value,
            type: document.getElementById('poType').value,
            vendor: document.getElementById('poVendor').value,
            material: document.getElementById('poMaterial').value,
            quantity: parseInt(document.getElementById('poQuantity').value),
            price: parseFloat(document.getElementById('poPrice').value),
            deliveryDate: document.getElementById('poDeliveryDate').value,
            payTerms: document.getElementById('poPayTerms').value,
            plant: document.getElementById('poPlant').value,
            companyCode: document.getElementById('poCompanyCode').value,
            status: 'Created',
            receivedQty: 0,
            createdAt: new Date().toISOString()
        };

        const pos = P2PState.get('purchaseOrders');
        pos.push(po);
        P2PState.set('purchaseOrders', pos);

        // Update source status
        const sourceVal = document.getElementById('poSource').value;
        if (sourceVal) {
            const [type, id] = sourceVal.split(':');
            if (type === 'pr') {
                const prs = P2PState.get('purchaseRequisitions');
                const pr = prs.find(p => p.id === id);
                if (pr) { pr.status = 'Converted'; P2PState.set('purchaseRequisitions', prs); }
            }
        }

        P2PState.addActivity('📄', `Purchase Order ${po.id} created for ${po.vendor} — ${po.material} (${formatCurrency(po.quantity * po.price)})`);
        showToast(`Purchase Order ${po.id} created!`, 'success');
        Router.render('po');
    },

    sendPO(id) {
        const pos = P2PState.get('purchaseOrders');
        const po = pos.find(p => p.id === id);
        if (po) {
            po.status = 'Sent';
            po.sentAt = new Date().toISOString();
            P2PState.set('purchaseOrders', pos);
            P2PState.addActivity('📤', `Purchase Order ${id} sent to ${po.vendor}`);
            showToast(`PO ${id} sent to vendor. Awaiting goods delivery.`, 'success');
            Router.render('po');
        }
    },

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    }
};
