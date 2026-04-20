/* ============================================
   Goods Receipt Module (MIGO)
   ============================================ */
const GRModule = {
    render(container) {
        const grs = P2PState.get('goodsReceipts');
        const pos = P2PState.get('purchaseOrders').filter(p => p.status === 'Sent' || p.status === 'Partially Received');

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">Goods Receipt</div>
                    <div class="section-desc">Post goods receipt against purchase orders. SAP T-codes: <span class="tcode-box">MIGO</span> Post GR, <span class="tcode-box">MB51</span> Material Doc. List</div>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="GRModule.switchTab(this,'grPost')">Post Goods Receipt</button>
                <button class="tab-btn" onclick="GRModule.switchTab(this,'grList')">GR Documents (${grs.length})</button>
            </div>

            <div id="grPost" class="tab-content active">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Post Goods Receipt</div>
                    </div>
                    ${pos.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📦</div><div class="empty-state-text">No open Purchase Orders awaiting delivery. Send a PO to a vendor first.</div></div>'
                : `<form id="grForm" onsubmit="GRModule.postGR(event)">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label class="form-label">Select Purchase Order *</label>
                                    <select class="form-select" id="grPO" required onchange="GRModule.loadPODetails()">
                                        <option value="">— Select PO —</option>
                                        ${pos.map(po => `<option value="${po.id}">${po.id} — ${po.material} | Vendor: ${po.vendor} | Ordered: ${po.quantity}, Received: ${po.receivedQty || 0}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Movement Type</label>
                                    <select class="form-select" id="grMovementType">
                                        <option value="101">101 — GR for Purchase Order</option>
                                        <option value="103">103 — GR into Blocked Stock</option>
                                    </select>
                                </div>
                            </div>
                            <div id="grPODetails" class="mt-20" style="display:none;"></div>
                            <div class="form-grid mt-20">
                                <div class="form-group">
                                    <label class="form-label">Quantity Received *</label>
                                    <input type="number" class="form-input" id="grQuantity" min="1" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Delivery Note No.</label>
                                    <input type="text" class="form-input" id="grDeliveryNote" placeholder="e.g. DN-20260415">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Storage Location</label>
                                    <select class="form-select" id="grSLoc">
                                        <option value="0001">0001 — Main Warehouse</option>
                                        <option value="0002">0002 — Raw Materials Store</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Quality Inspection</label>
                                    <select class="form-select" id="grQuality">
                                        <option value="Passed">Passed</option>
                                        <option value="Pending">Pending Inspection</option>
                                        <option value="Failed">Failed</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group mt-20">
                                <label class="form-label">Remarks</label>
                                <textarea class="form-textarea" id="grRemarks" placeholder="Any observations about the delivery..."></textarea>
                            </div>
                            <div class="btn-group">
                                <button type="submit" class="btn btn-success">📦 Post Goods Receipt</button>
                            </div>
                        </form>`
            }
                </div>
            </div>

            <div id="grList" class="tab-content">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Goods Receipt Documents</div>
                    </div>
                    ${grs.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📦</div><div class="empty-state-text">No goods receipts posted yet.</div></div>'
                : `<div class="table-container">
                            <table class="data-table">
                                <thead><tr><th>GR Doc</th><th>PO</th><th>Material</th><th>Qty Received</th><th>Mvt Type</th><th>Quality</th><th>Date</th></tr></thead>
                                <tbody>
                                    ${grs.map(gr => `
                                        <tr>
                                            <td><strong>${gr.id}</strong></td>
                                            <td>${gr.poId}</td>
                                            <td>${gr.material}</td>
                                            <td>${gr.quantity}</td>
                                            <td>${gr.movementType}</td>
                                            <td><span class="badge ${gr.quality === 'Passed' ? 'badge-approved' : gr.quality === 'Failed' ? 'badge-rejected' : 'badge-pending'}">${gr.quality}</span></td>
                                            <td>${formatDate(gr.createdAt)}</td>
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

    loadPODetails() {
        const poId = document.getElementById('grPO').value;
        const div = document.getElementById('grPODetails');
        if (!poId) { div.style.display = 'none'; return; }
        const po = P2PState.get('purchaseOrders').find(p => p.id === poId);
        if (!po) return;
        const remaining = po.quantity - (po.receivedQty || 0);
        div.style.display = 'block';
        div.innerHTML = `
            <div class="info-box tip">
                <strong>PO Details:</strong> ${po.material} | Vendor: ${po.vendor} | Ordered: ${po.quantity} | Already Received: ${po.receivedQty || 0} | <strong>Remaining: ${remaining}</strong>
            </div>
        `;
        document.getElementById('grQuantity').max = remaining;
        document.getElementById('grQuantity').value = remaining;
    },

    postGR(e) {
        e.preventDefault();
        const poId = document.getElementById('grPO').value;
        const po = P2PState.get('purchaseOrders').find(p => p.id === poId);
        const qty = parseInt(document.getElementById('grQuantity').value);
        const remaining = po.quantity - (po.receivedQty || 0);

        if (qty > remaining) {
            showToast(`Cannot receive more than remaining quantity (${remaining}).`, 'error');
            return;
        }

        const gr = {
            id: P2PState.generateId('gr'),
            poId,
            material: po.material,
            vendor: po.vendor,
            quantity: qty,
            unitPrice: po.price,
            movementType: document.getElementById('grMovementType').value,
            deliveryNote: document.getElementById('grDeliveryNote').value,
            sloc: document.getElementById('grSLoc').value,
            quality: document.getElementById('grQuality').value,
            remarks: document.getElementById('grRemarks').value,
            createdAt: new Date().toISOString()
        };

        const grs = P2PState.get('goodsReceipts');
        grs.push(gr);
        P2PState.set('goodsReceipts', grs);

        // Update PO received qty and status
        const pos = P2PState.get('purchaseOrders');
        const poRef = pos.find(p => p.id === poId);
        poRef.receivedQty = (poRef.receivedQty || 0) + qty;
        poRef.status = poRef.receivedQty >= poRef.quantity ? 'Completed' : 'Partially Received';
        P2PState.set('purchaseOrders', pos);

        P2PState.addActivity('📦', `Goods Receipt ${gr.id} posted for PO ${poId} — ${qty} units of ${po.material}`);
        showToast(`Goods Receipt ${gr.id} posted! ${qty} units received.`, 'success');
        Router.render('gr');
    },

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    }
};
