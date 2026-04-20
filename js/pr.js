/* ============================================
   Purchase Requisition Module (ME51N)
   ============================================ */
const PRModule = {
    render(container) {
        const prs = P2PState.get('purchaseRequisitions');
        container.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">Purchase Requisition</div>
                    <div class="section-desc">Create and manage internal requests for materials/services. SAP T-code: <span class="tcode-box">ME51N</span></div>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="PRModule.switchTab(this,'prCreate')">Create PR</button>
                <button class="tab-btn" onclick="PRModule.switchTab(this,'prList')">PR List (${prs.length})</button>
            </div>

            <div id="prCreate" class="tab-content active">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">New Purchase Requisition</div>
                        <div class="card-subtitle">T-code: ME51N — Create Purchase Requisition</div>
                    </div>
                    <form id="prForm" onsubmit="PRModule.createPR(event)">
                        <div class="form-grid">
                            <div class="form-group">
                                <label class="form-label">Material Description *</label>
                                <input type="text" class="form-input" id="prMaterial" placeholder="e.g. Steel Rods 12mm" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Material Group</label>
                                <select class="form-select" id="prMaterialGroup">
                                    <option value="RAW">Raw Materials</option>
                                    <option value="SPARE">Spare Parts</option>
                                    <option value="PACK">Packaging Material</option>
                                    <option value="OPER">Operating Supplies</option>
                                    <option value="SERV">Services</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Quantity *</label>
                                <input type="number" class="form-input" id="prQuantity" placeholder="e.g. 500" min="1" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Unit of Measure</label>
                                <select class="form-select" id="prUnit">
                                    <option value="EA">Each (EA)</option>
                                    <option value="KG">Kilogram (KG)</option>
                                    <option value="MT">Metric Ton (MT)</option>
                                    <option value="LTR">Litre (LTR)</option>
                                    <option value="M">Meter (M)</option>
                                    <option value="SET">Set (SET)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Estimated Unit Price (₹)</label>
                                <input type="number" class="form-input" id="prPrice" placeholder="e.g. 250.00" step="0.01" min="0">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Delivery Date *</label>
                                <input type="date" class="form-input" id="prDeliveryDate" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Plant</label>
                                <select class="form-select" id="prPlant">
                                    <option value="1000">Plant 1000 — Mumbai</option>
                                    <option value="2000">Plant 2000 — Delhi</option>
                                    <option value="3000">Plant 3000 — Bangalore</option>
                                    <option value="4000">Plant 4000 — Chennai</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Storage Location</label>
                                <select class="form-select" id="prSLoc">
                                    <option value="0001">0001 — Main Warehouse</option>
                                    <option value="0002">0002 — Raw Materials Store</option>
                                    <option value="0003">0003 — Finished Goods</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Cost Center</label>
                                <select class="form-select" id="prCostCenter">
                                    <option value="CC1000">CC1000 — Production</option>
                                    <option value="CC2000">CC2000 — Maintenance</option>
                                    <option value="CC3000">CC3000 — Administration</option>
                                    <option value="CC4000">CC4000 — Quality Control</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Purchasing Group</label>
                                <select class="form-select" id="prPurchGroup">
                                    <option value="001">001 — General Purchasing</option>
                                    <option value="002">002 — Raw Materials</option>
                                    <option value="003">003 — Capital Equipment</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group mt-20">
                            <label class="form-label">Notes / Justification</label>
                            <textarea class="form-textarea" id="prNotes" placeholder="Reason for the requisition..."></textarea>
                        </div>
                        <div class="btn-group">
                            <button type="submit" class="btn btn-primary">📋 Create Purchase Requisition</button>
                            <button type="reset" class="btn btn-outline">Clear</button>
                        </div>
                    </form>
                </div>
            </div>

            <div id="prList" class="tab-content">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">All Purchase Requisitions</div>
                    </div>
                    ${prs.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📋</div><div class="empty-state-text">No Purchase Requisitions yet. Create one to start the P2P cycle.</div></div>'
                : `<div class="table-container">
                            <table class="data-table">
                                <thead>
                                    <tr>
                                        <th>PR Number</th>
                                        <th>Material</th>
                                        <th>Qty</th>
                                        <th>Unit</th>
                                        <th>Plant</th>
                                        <th>Del. Date</th>
                                        <th>Est. Value</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${prs.map(pr => `
                                        <tr>
                                            <td><strong>${pr.id}</strong></td>
                                            <td>${pr.material}</td>
                                            <td>${pr.quantity}</td>
                                            <td>${pr.unit}</td>
                                            <td>${pr.plant}</td>
                                            <td>${formatDate(pr.deliveryDate)}</td>
                                            <td>${pr.price ? formatCurrency(pr.quantity * pr.price) : '—'}</td>
                                            <td><span class="badge ${getBadgeClass(pr.status)}">${pr.status}</span></td>
                                            <td>
                                                ${pr.status === 'Pending' ? `
                                                    <button class="btn btn-success btn-sm" onclick="PRModule.approvePR('${pr.id}')">Approve</button>
                                                    <button class="btn btn-danger btn-sm" onclick="PRModule.rejectPR('${pr.id}')">Reject</button>
                                                ` : ''}
                                                ${pr.status === 'Approved' ? `
                                                    <button class="btn btn-primary btn-sm" onclick="location.hash='rfq'">→ Create RFQ</button>
                                                ` : ''}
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

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    },

    createPR(e) {
        e.preventDefault();
        const pr = {
            id: P2PState.generateId('pr'),
            material: document.getElementById('prMaterial').value,
            materialGroup: document.getElementById('prMaterialGroup').value,
            quantity: parseInt(document.getElementById('prQuantity').value),
            unit: document.getElementById('prUnit').value,
            price: parseFloat(document.getElementById('prPrice').value) || 0,
            deliveryDate: document.getElementById('prDeliveryDate').value,
            plant: document.getElementById('prPlant').value,
            sloc: document.getElementById('prSLoc').value,
            costCenter: document.getElementById('prCostCenter').value,
            purchGroup: document.getElementById('prPurchGroup').value,
            notes: document.getElementById('prNotes').value,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };

        const prs = P2PState.get('purchaseRequisitions');
        prs.push(pr);
        P2PState.set('purchaseRequisitions', prs);
        P2PState.addActivity('📋', `Purchase Requisition ${pr.id} created for ${pr.material} (Qty: ${pr.quantity})`);

        showToast(`Purchase Requisition ${pr.id} created successfully!`, 'success');
        Router.render('pr');
    },

    approvePR(id) {
        const prs = P2PState.get('purchaseRequisitions');
        const pr = prs.find(p => p.id === id);
        if (pr) {
            pr.status = 'Approved';
            pr.approvedAt = new Date().toISOString();
            P2PState.set('purchaseRequisitions', prs);
            P2PState.addActivity('✅', `Purchase Requisition ${id} approved`);
            showToast(`${id} approved. You can now create an RFQ or PO.`, 'success');
            Router.render('pr');
        }
    },

    rejectPR(id) {
        const prs = P2PState.get('purchaseRequisitions');
        const pr = prs.find(p => p.id === id);
        if (pr) {
            pr.status = 'Rejected';
            P2PState.set('purchaseRequisitions', prs);
            P2PState.addActivity('❌', `Purchase Requisition ${id} rejected`);
            showToast(`${id} rejected.`, 'error');
            Router.render('pr');
        }
    }
};
