/* ============================================
   Dashboard Module
   ============================================ */
const DashboardModule = {
    render(container) {
        const prs = P2PState.get('purchaseRequisitions');
        const pos = P2PState.get('purchaseOrders');
        const grs = P2PState.get('goodsReceipts');
        const invs = P2PState.get('invoices');
        const pays = P2PState.get('payments');
        const rfqs = P2PState.get('rfqs');
        const activities = P2PState.get('activityLog');

        const pendingPRs = prs.filter(p => p.status === 'Pending').length;
        const openPOs = pos.filter(p => p.status !== 'Completed').length;
        const pendingInv = invs.filter(i => i.status !== 'Paid').length;
        const totalPaid = pays.reduce((s, p) => s + p.amount, 0);

        container.innerHTML = `
            <!-- KPI Cards -->
            <div class="kpi-grid">
                <div class="kpi-card purple animate-slide-up stagger-1">
                    <div class="kpi-icon">📋</div>
                    <div class="kpi-value">${prs.length}</div>
                    <div class="kpi-label">Purchase Requisitions (${pendingPRs} pending)</div>
                </div>
                <div class="kpi-card green animate-slide-up stagger-2">
                    <div class="kpi-icon">📄</div>
                    <div class="kpi-value">${pos.length}</div>
                    <div class="kpi-label">Purchase Orders (${openPOs} open)</div>
                </div>
                <div class="kpi-card orange animate-slide-up stagger-3">
                    <div class="kpi-icon">🧾</div>
                    <div class="kpi-value">${invs.length}</div>
                    <div class="kpi-label">Invoices (${pendingInv} pending)</div>
                </div>
                <div class="kpi-card red animate-slide-up stagger-4">
                    <div class="kpi-icon">💳</div>
                    <div class="kpi-value">${formatCurrency(totalPaid)}</div>
                    <div class="kpi-label">Total Payments Made</div>
                </div>
            </div>

            <!-- Process Flow -->
            <div class="card mb-20">
                <div class="card-header">
                    <div>
                        <div class="card-title">P2P Process Flow</div>
                        <div class="card-subtitle">SAP MM Procure-to-Pay Cycle — Click any step to navigate</div>
                    </div>
                    <button class="btn btn-outline btn-sm" onclick="if(confirm('Reset all data?')){P2PState.reset();Router.navigate();}">Reset Data</button>
                </div>
                <div class="process-flow">
                    ${this.renderFlowStep('📋', 'Purchase Requisition', 'pr', prs.length > 0, prs.some(p => p.status === 'Approved'))}
                    <span class="flow-arrow">→</span>
                    ${this.renderFlowStep('📨', 'Request for Quotation', 'rfq', rfqs.length > 0, rfqs.some(r => r.selectedVendor))}
                    <span class="flow-arrow">→</span>
                    ${this.renderFlowStep('📄', 'Purchase Order', 'po', pos.length > 0, pos.some(p => p.status === 'Sent' || p.status === 'Completed'))}
                    <span class="flow-arrow">→</span>
                    ${this.renderFlowStep('📦', 'Goods Receipt', 'gr', grs.length > 0, grs.length > 0)}
                    <span class="flow-arrow">→</span>
                    ${this.renderFlowStep('🧾', 'Invoice Verification', 'invoice', invs.length > 0, invs.some(i => i.status === 'Verified'))}
                    <span class="flow-arrow">→</span>
                    ${this.renderFlowStep('💳', 'Payment', 'payment', pays.length > 0, pays.length > 0)}
                </div>
            </div>

            <!-- Grid: Activity + Quick Actions -->
            <div class="grid-2">
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Recent Activity</div>
                    </div>
                    ${activities.length === 0
                ? '<div class="empty-state"><div class="empty-state-icon">📭</div><div class="empty-state-text">No activity yet. Start by creating a Purchase Requisition!</div></div>'
                : `<div class="activity-list">${activities.slice(0, 8).map(a => `
                            <div class="activity-item">
                                <div class="activity-icon">${a.icon}</div>
                                <div>
                                    <div class="activity-text">${a.text}</div>
                                    <div class="activity-time">${formatDateTime(a.time)}</div>
                                </div>
                            </div>`).join('')}</div>`
            }
                </div>
                <div class="card">
                    <div class="card-header">
                        <div class="card-title">Quick Actions</div>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:10px;">
                        <a href="#pr" class="btn btn-primary btn-lg" style="justify-content:flex-start;">📋 Create Purchase Requisition</a>
                        <a href="#rfq" class="btn btn-outline btn-lg" style="justify-content:flex-start;">📨 Create RFQ</a>
                        <a href="#po" class="btn btn-outline btn-lg" style="justify-content:flex-start;">📄 Create Purchase Order</a>
                        <a href="#report" class="btn btn-outline btn-lg" style="justify-content:flex-start;">📘 View Project Report</a>
                        <a href="#abap" class="btn btn-outline btn-lg" style="justify-content:flex-start;">💻 View ABAP Programs</a>
                    </div>
                </div>
            </div>
        `;
    },

    renderFlowStep(icon, label, page, isActive, isCompleted) {
        const cls = isCompleted ? 'completed' : (isActive ? 'active' : '');
        return `<div class="flow-step ${cls}" onclick="location.hash='${page}'">
            <div class="flow-circle">${icon}</div>
            <div class="flow-label">${label}</div>
        </div>`;
    }
};
