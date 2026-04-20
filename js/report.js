/* ============================================
   Project Report Module — Documentation
   ============================================ */
const ReportModule = {
    render(container) {
        container.innerHTML = this.getContent();
    },

    getContent() {
        return `
            <div class="report-content">
                ${this.coverPage()}
                ${this.toc()}
                ${this.section1()}
                ${this.section2()}
                ${this.section3()}
                ${this.section4()}
                ${this.section5()}
                ${this.section6()}
                ${this.section7()}
                ${this.section8()}
            </div>
        `;
    },

    coverPage() {
        return `
            <div class="card mb-20" style="text-align:center;padding:40px;">
                <h2 style="border:none;margin:0 0 8px;font-size:1.6rem;">Procure-to-Pay (P2P) — Full Purchasing Cycle</h2>
                <p style="font-size:1rem;color:var(--accent-primary-light);margin-bottom:4px;">SAP MM (Materials Management)</p>
                <p style="color:var(--text-muted);font-size:0.85rem;">End-to-End Scenario — Project Report</p>
                <hr style="border-color:var(--border-color);margin:20px 0;">
                <p style="color:var(--text-muted);font-size:0.82rem;">Prepared as part of SAP ABAP Project Submission</p>
            </div>`;
    },

    toc() {
        const items = ['Introduction to SAP MM', 'What is Procure-to-Pay?', 'P2P Process Flow', 'Step-by-Step with T-Codes', 'Organizational Structure', 'Master Data', 'Key SAP Tables', 'Conclusion'];
        return `<div class="card mb-20"><div class="card-title mb-16">Table of Contents</div><ol style="padding-left:20px;">${items.map(i => `<li style="margin-bottom:4px;"><span style="color:var(--accent-primary-light);">${i}</span></li>`).join('')}</ol></div>`;
    },

    section1() {
        return `
            <h2>1. Introduction to SAP MM</h2>
            <p><strong>SAP MM (Materials Management)</strong> is a core functional module in SAP ERP that handles procurement and inventory management. It integrates with FI, CO, SD, PP, and WM modules.</p>
            <ul>
                <li><strong>Material Master Management</strong> — Centralized material data</li>
                <li><strong>Vendor Master Management</strong> — Vendor information and evaluation</li>
                <li><strong>Purchasing</strong> — PRs, RFQs, Purchase Orders</li>
                <li><strong>Inventory Management</strong> — GR, GI, Stock Transfers</li>
                <li><strong>Invoice Verification</strong> — 3-way matching</li>
                <li><strong>MRP</strong> — Automated procurement planning</li>
            </ul>`;
    },

    section2() {
        return `
            <h2>2. What is Procure-to-Pay (P2P)?</h2>
            <p>The <strong>P2P cycle</strong> is the complete process of obtaining and paying for goods/services. It begins when a department identifies a need and ends when the vendor is paid.</p>
            <ul>
                <li>Proper authorization at each step</li>
                <li>Cost control through competitive bidding</li>
                <li>Accurate receipt verification</li>
                <li>Financial accuracy through 3-way matching</li>
                <li>Timely payment and complete audit trail</li>
            </ul>
            <div class="info-box info"><strong>Business Impact:</strong> Efficient P2P reduces procurement costs by 5-15%, improves vendor relationships, and provides real-time spending visibility.</div>`;
    },

    section3() {
        return `
            <h2>3. P2P Process Flow</h2>
            <div class="card mb-20" style="padding:28px;">
                <div class="process-flow" style="flex-wrap:wrap;justify-content:center;">
                    <div class="flow-step completed"><div class="flow-circle">📋</div><div class="flow-label">Purchase Requisition</div></div><span class="flow-arrow">→</span>
                    <div class="flow-step completed"><div class="flow-circle">📨</div><div class="flow-label">RFQ</div></div><span class="flow-arrow">→</span>
                    <div class="flow-step completed"><div class="flow-circle">📄</div><div class="flow-label">Purchase Order</div></div><span class="flow-arrow">→</span>
                    <div class="flow-step completed"><div class="flow-circle">📦</div><div class="flow-label">Goods Receipt</div></div><span class="flow-arrow">→</span>
                    <div class="flow-step completed"><div class="flow-circle">🧾</div><div class="flow-label">Invoice Verification</div></div><span class="flow-arrow">→</span>
                    <div class="flow-step completed"><div class="flow-circle">💳</div><div class="flow-label">Payment</div></div>
                </div>
            </div>`;
    },

    section4() {
        const steps = [
            { title: 'Step 1: Purchase Requisition (PR)', desc: 'Internal document raised by a department to request procurement.', tcodes: [['Create PR', 'ME51N'], ['Change PR', 'ME52N'], ['Display PR', 'ME53N'], ['Release PR', 'ME54N'], ['PR List', 'ME5A']], note: 'PRs can be created automatically by MRP or manually by users.' },
            { title: 'Step 2: Request for Quotation (RFQ)', desc: 'RFQ is sent to vendors requesting quotes for required materials.', tcodes: [['Create RFQ', 'ME41'], ['Maintain Quotation', 'ME47'], ['Compare Quotations', 'ME49']], note: 'Best practice: obtain at least 3 quotations for competitive pricing.' },
            { title: 'Step 3: Purchase Order (PO)', desc: 'Formal, legally binding document sent to the vendor.', tcodes: [['Create PO', 'ME21N'], ['Change PO', 'ME22N'], ['Display PO', 'ME23N'], ['PO List', 'ME2M'], ['Release PO', 'ME29N']], note: 'PO Types: NB (Standard), FO (Framework), UB (Stock Transport).' },
            { title: 'Step 4: Goods Receipt (GR)', desc: 'Physical acceptance of materials, updates inventory and triggers accounting.', tcodes: [['Post GR', 'MIGO'], ['Mat. Doc. List', 'MB51']], note: 'Movement Type 101 = GR for PO, 103 = GR to Blocked Stock.' },
            { title: 'Step 5: Invoice Verification', desc: '3-way match: PO qty/price ↔ GR qty ↔ Invoice qty/price.', tcodes: [['Enter Invoice', 'MIRO'], ['Display Invoice', 'MIR4'], ['Park Invoice', 'MIR7']], note: 'If all three match → Invoice posted. Discrepancy → Invoice blocked.' },
            { title: 'Step 6: Payment Processing', desc: 'Payment to vendor via automatic payment program.', tcodes: [['Auto Payment', 'F110'], ['Vendor Line Items', 'FBL1N'], ['Vendor Balance', 'FK10N']], note: '' }
        ];
        return `<h2>4. Step-by-Step Process with SAP T-Codes</h2>` + steps.map(s => `
            <h3>${s.title}</h3><p>${s.desc}</p>
            <div class="table-container mb-20"><table class="data-table"><thead><tr><th>Activity</th><th>T-Code</th></tr></thead><tbody>${s.tcodes.map(t => `<tr><td>${t[0]}</td><td><span class="tcode-box">${t[1]}</span></td></tr>`).join('')}</tbody></table></div>
            ${s.note ? `<div class="info-box tip">${s.note}</div>` : ''}
        `).join('');
    },

    section5() {
        const rows = [['Client', 'Highest organizational level', 'Client 100'], ['Company Code', 'Legal entity', '1000 — India Operations'], ['Plant', 'Manufacturing facility', '1000 — Mumbai'], ['Storage Location', 'Physical storage', '0001 — Main Warehouse'], ['Purchasing Org', 'Procurement responsibility', 'PO01 — Central Purchasing'], ['Purchasing Group', 'Buyer group', '001 — General Purchasing']];
        return `<h2>5. Organizational Structure in SAP MM</h2>
            <div class="table-container mb-20"><table class="data-table"><thead><tr><th>Element</th><th>Description</th><th>Example</th></tr></thead><tbody>${rows.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>`;
    },

    section6() {
        return `<h2>6. Master Data in SAP MM</h2>
            <h3>Material Master (MM01/MM02/MM03)</h3>
            <ul><li><strong>Basic Data</strong> — Description, UoM, material group</li><li><strong>Purchasing</strong> — Purchasing group, order unit</li><li><strong>MRP</strong> — MRP type, reorder point</li><li><strong>Accounting</strong> — Valuation class, price control</li></ul>
            <h3>Vendor Master (XK01/XK02/XK03)</h3>
            <ul><li><strong>General Data</strong> — Name, address, communication</li><li><strong>Company Code</strong> — Payment terms, reconciliation account</li><li><strong>Purchasing</strong> — Currency, Incoterms</li></ul>`;
    },

    section7() {
        const tables = [['EBAN', 'PR Items', 'PR'], ['EKKO', 'PO Header', 'PO'], ['EKPO', 'PO Items', 'PO'], ['EKBE', 'PO History', 'GR/Invoice'], ['MKPF', 'Material Doc Header', 'GR'], ['MSEG', 'Material Doc Items', 'GR'], ['RBKP', 'Invoice Header', 'Invoice'], ['RSEG', 'Invoice Items', 'Invoice'], ['LFA1', 'Vendor Master', 'All'], ['MARA', 'Material Master', 'All']];
        return `<h2>7. Key SAP Tables Used in P2P</h2>
            <div class="table-container mb-20"><table class="data-table"><thead><tr><th>Table</th><th>Description</th><th>Stage</th></tr></thead><tbody>${tables.map(t => `<tr><td><strong>${t[0]}</strong></td><td>${t[1]}</td><td>${t[2]}</td></tr>`).join('')}</tbody></table></div>`;
    },

    section8() {
        return `<h2>8. Conclusion</h2>
            <p>The <strong>Procure-to-Pay cycle</strong> is one of the most critical end-to-end business processes in SAP MM, covering the entire lifecycle from identifying needs through payment. This project demonstrates complete understanding of:</p>
            <ul><li>P2P cycle end-to-end with all T-codes</li><li>Organizational structure and master data</li><li>ABAP programming for reporting</li><li>3-way matching in Invoice Verification</li><li>MM ↔ FI module integration</li></ul>
            <div class="info-box tip">Navigate to <strong>"ABAP Programs"</strong> from the sidebar to view complete SAP ABAP code for each P2P step.</div>`;
    }
};
