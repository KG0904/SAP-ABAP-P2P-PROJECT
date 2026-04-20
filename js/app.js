/* ============================================
   SAP MM P2P - Core Application Logic
   Routing, State Management, Utilities
   ============================================ */

// ---- State Management ----
const P2PState = {
    _data: null,
    _listeners: [],

    init() {
        const saved = localStorage.getItem('sap_p2p_data');
        this._data = saved ? JSON.parse(saved) : this._getDefaultState();
        this._save();
    },

    _getDefaultState() {
        return {
            purchaseRequisitions: [],
            rfqs: [],
            purchaseOrders: [],
            goodsReceipts: [],
            invoices: [],
            payments: [],
            counters: { pr: 0, rfq: 0, po: 0, gr: 0, inv: 0, pay: 0 },
            activityLog: []
        };
    },

    get(key) { return this._data[key]; },

    set(key, value) {
        this._data[key] = value;
        this._save();
        this._notify();
    },

    _save() { localStorage.setItem('sap_p2p_data', JSON.stringify(this._data)); },

    _notify() { this._listeners.forEach(fn => fn(this._data)); },

    subscribe(fn) { this._listeners.push(fn); },

    generateId(prefix) {
        this._data.counters[prefix] = (this._data.counters[prefix] || 0) + 1;
        this._save();
        return `${prefix.toUpperCase()}-${String(this._data.counters[prefix]).padStart(4, '0')}`;
    },

    addActivity(icon, text) {
        const log = this._data.activityLog;
        log.unshift({ icon, text, time: new Date().toISOString() });
        if (log.length > 30) log.pop();
        this._save();
    },

    reset() {
        this._data = this._getDefaultState();
        this._save();
        this._notify();
    }
};

// ---- Router ----
const Router = {
    currentPage: 'dashboard',

    init() {
        window.addEventListener('hashchange', () => this.navigate());
        this.navigate();
    },

    navigate() {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        this.currentPage = hash;
        this.render(hash);
        this.updateNav(hash);
        this.updateTitle(hash);
    },

    render(page) {
        const container = document.getElementById('pageContainer');
        container.innerHTML = '';
        container.style.animation = 'none';
        container.offsetHeight; // trigger reflow
        container.style.animation = 'fadeIn 0.3s ease';

        const renderers = {
            dashboard: () => DashboardModule.render(container),
            pr: () => PRModule.render(container),
            rfq: () => RFQModule.render(container),
            po: () => POModule.render(container),
            gr: () => GRModule.render(container),
            invoice: () => InvoiceModule.render(container),
            payment: () => PaymentModule.render(container),
            report: () => ReportModule.render(container),
            abap: () => ABAPModule.render(container)
        };

        if (renderers[page]) renderers[page]();
    },

    updateNav(page) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });
    },

    updateTitle(page) {
        const titles = {
            dashboard: 'Dashboard',
            pr: 'Purchase Requisition (ME51N)',
            rfq: 'Request for Quotation (ME41)',
            po: 'Purchase Order (ME21N)',
            gr: 'Goods Receipt (MIGO)',
            invoice: 'Invoice Verification (MIRO)',
            payment: 'Payment Processing (F110)',
            report: 'Project Report',
            abap: 'ABAP Programs'
        };
        document.getElementById('pageTitle').textContent = titles[page] || 'Dashboard';
    }
};

// ---- Utility Functions ----
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function formatDate(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatCurrency(amount) {
    return '₹ ' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getBadgeClass(status) {
    const map = {
        'Pending': 'badge-pending',
        'Approved': 'badge-approved',
        'Rejected': 'badge-rejected',
        'Processing': 'badge-processing',
        'Completed': 'badge-completed',
        'Sent': 'badge-sent',
        'Paid': 'badge-paid',
        'Blocked': 'badge-blocked',
        'Matched': 'badge-matched',
        'Mismatched': 'badge-mismatched',
        'Converted': 'badge-approved',
        'Partially Received': 'badge-processing',
        'Received': 'badge-completed',
        'Verified': 'badge-approved',
        'Released': 'badge-approved',
        'Created': 'badge-processing'
    };
    return map[status] || 'badge-processing';
}

function updateStepIndicator() {
    const prs = P2PState.get('purchaseRequisitions');
    const pos = P2PState.get('purchaseOrders');
    const grs = P2PState.get('goodsReceipts');
    const invs = P2PState.get('invoices');
    const pays = P2PState.get('payments');

    let step = 'Ready to Start';
    if (pays.length > 0) step = 'Payment Completed';
    else if (invs.length > 0) step = 'Invoice Verification';
    else if (grs.length > 0) step = 'Goods Received';
    else if (pos.length > 0) step = 'Purchase Order Sent';
    else if (prs.length > 0) step = 'Purchase Requisition';

    document.getElementById('currentStepValue').textContent = step;
}

// ---- Mobile Menu ----
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    btn.addEventListener('click', () => sidebar.classList.toggle('open'));
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => sidebar.classList.remove('open'));
    });
}

// ---- Initialize Application ----
document.addEventListener('DOMContentLoaded', () => {
    P2PState.init();
    P2PState.subscribe(() => updateStepIndicator());
    initMobileMenu();
    Router.init();
    updateStepIndicator();
});
