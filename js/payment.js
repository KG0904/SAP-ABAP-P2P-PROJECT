/* ============================================
   Payment Processing Module (F110)
   ============================================ */
const PaymentModule = {
    render(container) {
        const payments = P2PState.get('payments');
        const invoices = P2PState.get('invoices').filter(i => i.status === 'Verified');
        // Exclude already paid invoices
        const unpaid = invoices.filter(inv => !payments.some(p => p.invoiceId === inv.id));

        container.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">Payment Processing</div>
                    <div class="section-desc">Process payments for verified invoices. SAP T-codes: <span class="tcode-box">F110</span> Automatic Payment, <span class="tcode-box">FBL1N</span> Vendor Line Items</div>
                </div>
            </div>

            <div class="tabs">
                <button class="tab-btn active" onclick="PaymentModule.switchTab(this,'payRun')">Payment Run</button>
                <button class="tab-btn" onclick="PaymentModule.switchTab(this,'payHistory')">Payment History (${payments.length})</button>
            </div>

            <div id="payRun" class="tab-content active">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Invoices Ready for Payment</div>
                    </div>
                    ${unpaid.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">💳</div><div class="empty-state-text">No verified invoices pending payment. Verify an invoice first.</div></div>'
                : `
                            <div class="table-container mb-20">
                                <table class="data-table">
                                    <thead>
                                        <tr><th>Select</th><th>Invoice</th><th>PO</th><th>Vendor</th><th>Material</th><th>Amount</th><th>Action</th></tr>
                                    </thead>
                                    <tbody>
                                        ${unpaid.map(inv => `
                                            <tr>
                                                <td><input type="checkbox" class="pay-check" value="${inv.id}" checked></td>
                                                <td><strong>${inv.id}</strong><br><span style="font-size:0.72rem;color:var(--text-muted);">${inv.invoiceNumber}</span></td>
                                                <td>${inv.poId}</td>
                                                <td>${inv.vendor}</td>
                                                <td>${inv.material}</td>
                                                <td><strong>${formatCurrency(inv.totalAmount)}</strong></td>
                                                <td><button class="btn btn-success btn-sm" onclick="PaymentModule.paySingle('${inv.id}')">Pay Now</button></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                            <div class="form-grid">
                                <div class="form-group">
                                    <label class="form-label">Payment Method</label>
                                    <select class="form-select" id="payMethod">
                                        <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                                        <option value="Cheque">Cheque</option>
                                        <option value="Online Payment">Online Payment</option>
                                        <option value="Letter of Credit">Letter of Credit</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Payment Date</label>
                                    <input type="date" class="form-input" id="payDate" value="${new Date().toISOString().split('T')[0]}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">House Bank</label>
                                    <select class="form-select" id="payBank">
                                        <option value="SBI Main">SBI — Main Account</option>
                                        <option value="HDFC Corp">HDFC — Corporate Account</option>
                                        <option value="ICICI Trade">ICICI — Trade Account</option>
                                    </select>
                                </div>
                            </div>
                            <div class="btn-group">
                                <button class="btn btn-primary btn-lg" onclick="PaymentModule.paySelected()">💳 Execute Payment Run</button>
                            </div>
                        `
            }
                </div>
            </div>

            <div id="payHistory" class="tab-content">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Payment History</div>
                    </div>
                    ${payments.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">💳</div><div class="empty-state-text">No payments processed yet.</div></div>'
                : `<div class="table-container">
                            <table class="data-table">
                                <thead><tr><th>Payment ID</th><th>Invoice</th><th>Vendor</th><th>Amount</th><th>Method</th><th>Bank</th><th>Date</th><th>Status</th></tr></thead>
                                <tbody>
                                    ${payments.map(p => `
                                        <tr>
                                            <td><strong>${p.id}</strong></td>
                                            <td>${p.invoiceId}</td>
                                            <td>${p.vendor}</td>
                                            <td><strong>${formatCurrency(p.amount)}</strong></td>
                                            <td>${p.method}</td>
                                            <td>${p.bank}</td>
                                            <td>${formatDate(p.payDate)}</td>
                                            <td><span class="badge badge-paid">✓ Paid</span></td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        <div style="text-align:right;margin-top:16px;font-size:1rem;">
                            <strong>Total Paid: ${formatCurrency(payments.reduce((s, p) => s + p.amount, 0))}</strong>
                        </div>`
            }
                </div>
            </div>
        `;
    },

    paySingle(invoiceId) {
        const invoices = P2PState.get('invoices');
        const inv = invoices.find(i => i.id === invoiceId);
        if (!inv) return;

        const payment = {
            id: P2PState.generateId('pay'),
            invoiceId: inv.id,
            vendor: inv.vendor,
            material: inv.material,
            amount: inv.totalAmount,
            method: document.getElementById('payMethod')?.value || 'Bank Transfer',
            bank: document.getElementById('payBank')?.value || 'SBI Main',
            payDate: document.getElementById('payDate')?.value || new Date().toISOString().split('T')[0],
            createdAt: new Date().toISOString()
        };

        const payments = P2PState.get('payments');
        payments.push(payment);
        P2PState.set('payments', payments);

        // Update invoice status
        inv.status = 'Paid';
        P2PState.set('invoices', invoices);

        P2PState.addActivity('💳', `Payment ${payment.id} of ${formatCurrency(payment.amount)} to ${payment.vendor} — ${payment.method}`);
        showToast(`Payment ${payment.id} processed — ${formatCurrency(payment.amount)} paid to ${payment.vendor}`, 'success');
        Router.render('payment');
    },

    paySelected() {
        const checked = document.querySelectorAll('.pay-check:checked');
        if (checked.length === 0) {
            showToast('Select at least one invoice to pay.', 'warning');
            return;
        }

        checked.forEach(cb => this.paySingle(cb.value));
    },

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    }
};
