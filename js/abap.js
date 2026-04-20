/* ============================================
   ABAP Programs Module
   SAP ABAP code for each P2P step
   ============================================ */
const ABAPModule = {
    render(container) {
        container.innerHTML = `
            <div class="report-content">
                <div class="section-header">
                    <div>
                        <div class="section-title">💻 SAP ABAP Programs for P2P Cycle</div>
                        <div class="section-desc">Complete ABAP/4 programs demonstrating each step of the Procure-to-Pay process</div>
                    </div>
                </div>

                <div class="tabs">
                    <button class="tab-btn active" onclick="ABAPModule.switchTab(this,'abap1')">PR Report</button>
                    <button class="tab-btn" onclick="ABAPModule.switchTab(this,'abap2')">PO Report</button>
                    <button class="tab-btn" onclick="ABAPModule.switchTab(this,'abap3')">GR Report</button>
                    <button class="tab-btn" onclick="ABAPModule.switchTab(this,'abap4')">Invoice Report</button>
                    <button class="tab-btn" onclick="ABAPModule.switchTab(this,'abap5')">Vendor Payment</button>
                    <button class="tab-btn" onclick="ABAPModule.switchTab(this,'abap6')">ALV PO List</button>
                </div>

                <div id="abap1" class="tab-content active">${this.prReport()}</div>
                <div id="abap2" class="tab-content">${this.poReport()}</div>
                <div id="abap3" class="tab-content">${this.grReport()}</div>
                <div id="abap4" class="tab-content">${this.invoiceReport()}</div>
                <div id="abap5" class="tab-content">${this.vendorPayment()}</div>
                <div id="abap6" class="tab-content">${this.alvPOList()}</div>
            </div>
        `;
    },

    switchTab(btn, tabId) {
        btn.closest('.tabs').querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    },

    codeBlock(title, lang, code) {
        return `<div class="code-block"><div class="code-block-header"><span class="code-block-title">${title}</span><span class="code-block-lang">${lang}</span></div><pre>${code}</pre></div>`;
    },

    prReport() {
        return `
            <div class="card">
                <div class="card-header"><div><div class="card-title">Purchase Requisition Report</div><div class="card-subtitle">ABAP Report to display Purchase Requisitions from table EBAN</div></div></div>
                <div class="info-box info"><strong>Table:</strong> EBAN (Purchase Requisition Items) | <strong>T-code:</strong> SE38 to create/execute</div>
                ${this.codeBlock('ZMM_PR_REPORT — Purchase Requisition Report', 'ABAP', `<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="comment">*& Report ZMM_PR_REPORT</span>
<span class="comment">*& Description: Display Purchase Requisitions with details</span>
<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="kw">REPORT</span> zmm_pr_report.

<span class="comment">*--- Type declaration for PR data</span>
<span class="kw">TYPES:</span> <span class="kw">BEGIN OF</span> ty_pr,
         banfn <span class="kw">TYPE</span> eban-banfn,   <span class="comment">" PR Number</span>
         bnfpo <span class="kw">TYPE</span> eban-bnfpo,   <span class="comment">" PR Item</span>
         bsart <span class="kw">TYPE</span> eban-bsart,   <span class="comment">" Document Type</span>
         matnr <span class="kw">TYPE</span> eban-matnr,   <span class="comment">" Material Number</span>
         txz01 <span class="kw">TYPE</span> eban-txz01,   <span class="comment">" Short Text</span>
         menge <span class="kw">TYPE</span> eban-menge,   <span class="comment">" Quantity</span>
         meins <span class="kw">TYPE</span> eban-meins,   <span class="comment">" Unit</span>
         werks <span class="kw">TYPE</span> eban-werks,   <span class="comment">" Plant</span>
         lgort <span class="kw">TYPE</span> eban-lgort,   <span class="comment">" Storage Location</span>
         lfdat <span class="kw">TYPE</span> eban-lfdat,   <span class="comment">" Delivery Date</span>
         frgst <span class="kw">TYPE</span> eban-frgst,   <span class="comment">" Release Status</span>
         badat <span class="kw">TYPE</span> eban-badat,   <span class="comment">" Requisition Date</span>
       <span class="kw">END OF</span> ty_pr.

<span class="comment">*--- Internal table and work area</span>
<span class="kw">DATA:</span> gt_pr   <span class="kw">TYPE TABLE OF</span> ty_pr,
      gs_pr   <span class="kw">TYPE</span> ty_pr.

<span class="comment">*--- Selection screen</span>
<span class="kw">SELECTION-SCREEN BEGIN OF BLOCK</span> b1 <span class="kw">WITH FRAME TITLE</span> text-001.
  <span class="kw">SELECT-OPTIONS:</span> s_banfn <span class="kw">FOR</span> gs_pr-banfn,  <span class="comment">" PR Number</span>
                   s_matnr <span class="kw">FOR</span> gs_pr-matnr,  <span class="comment">" Material</span>
                   s_werks <span class="kw">FOR</span> gs_pr-werks,  <span class="comment">" Plant</span>
                   s_badat <span class="kw">FOR</span> gs_pr-badat.  <span class="comment">" Requisition Date</span>
<span class="kw">SELECTION-SCREEN END OF BLOCK</span> b1.

<span class="comment">*--- Data retrieval</span>
<span class="kw">START-OF-SELECTION.</span>
  <span class="kw">SELECT</span> banfn bnfpo bsart matnr txz01
         menge meins werks lgort lfdat frgst badat
    <span class="kw">FROM</span> eban
    <span class="kw">INTO TABLE</span> gt_pr
    <span class="kw">WHERE</span> banfn <span class="kw">IN</span> s_banfn
      <span class="kw">AND</span> matnr <span class="kw">IN</span> s_matnr
      <span class="kw">AND</span> werks <span class="kw">IN</span> s_werks
      <span class="kw">AND</span> badat <span class="kw">IN</span> s_badat.

  <span class="kw">IF</span> sy-subrc <> <span class="num">0</span>.
    <span class="kw">MESSAGE</span> <span class="str">'No Purchase Requisitions found'</span> <span class="kw">TYPE</span> <span class="str">'I'</span>.
    <span class="kw">LEAVE LIST-PROCESSING.</span>
  <span class="kw">ENDIF.</span>

<span class="comment">*--- Output</span>
<span class="kw">END-OF-SELECTION.</span>
  <span class="kw">WRITE:</span> / <span class="str">'PR Number'</span>, <span class="num">15</span> <span class="str">'Item'</span>, <span class="num">22</span> <span class="str">'Material'</span>,
           <span class="num">42</span> <span class="str">'Description'</span>, <span class="num">75</span> <span class="str">'Qty'</span>,
           <span class="num">88</span> <span class="str">'Plant'</span>, <span class="num">96</span> <span class="str">'Del.Date'</span>, <span class="num">110</span> <span class="str">'Status'</span>.
  <span class="kw">ULINE.</span>

  <span class="kw">LOOP AT</span> gt_pr <span class="kw">INTO</span> gs_pr.
    <span class="kw">WRITE:</span> / gs_pr-banfn, <span class="num">15</span> gs_pr-bnfpo,
             <span class="num">22</span> gs_pr-matnr, <span class="num">42</span> gs_pr-txz01,
             <span class="num">75</span> gs_pr-menge, <span class="num">88</span> gs_pr-werks,
             <span class="num">96</span> gs_pr-lfdat, <span class="num">110</span> gs_pr-frgst.
  <span class="kw">ENDLOOP.</span>

  <span class="kw">WRITE:</span> / <span class="str">'Total PRs:'</span>, sy-dbcnt.`)}
            </div>`;
    },

    poReport() {
        return `
            <div class="card">
                <div class="card-header"><div><div class="card-title">Purchase Order Report</div><div class="card-subtitle">ABAP Report using EKKO (PO Header) and EKPO (PO Items)</div></div></div>
                <div class="info-box info"><strong>Tables:</strong> EKKO (Header), EKPO (Items) | <strong>Join:</strong> EKKO~EBELN = EKPO~EBELN</div>
                ${this.codeBlock('ZMM_PO_REPORT — Purchase Order Report', 'ABAP', `<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="comment">*& Report ZMM_PO_REPORT</span>
<span class="comment">*& Description: Display Purchase Orders with Header and Item details</span>
<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="kw">REPORT</span> zmm_po_report.

<span class="kw">TYPES:</span> <span class="kw">BEGIN OF</span> ty_po,
         ebeln <span class="kw">TYPE</span> ekko-ebeln,   <span class="comment">" PO Number</span>
         bukrs <span class="kw">TYPE</span> ekko-bukrs,   <span class="comment">" Company Code</span>
         bsart <span class="kw">TYPE</span> ekko-bsart,   <span class="comment">" Document Type</span>
         lifnr <span class="kw">TYPE</span> ekko-lifnr,   <span class="comment">" Vendor Number</span>
         ebelp <span class="kw">TYPE</span> ekpo-ebelp,   <span class="comment">" Item Number</span>
         matnr <span class="kw">TYPE</span> ekpo-matnr,   <span class="comment">" Material</span>
         txz01 <span class="kw">TYPE</span> ekpo-txz01,   <span class="comment">" Description</span>
         menge <span class="kw">TYPE</span> ekpo-menge,   <span class="comment">" PO Quantity</span>
         meins <span class="kw">TYPE</span> ekpo-meins,   <span class="comment">" UoM</span>
         netpr <span class="kw">TYPE</span> ekpo-netpr,   <span class="comment">" Net Price</span>
         netwr <span class="kw">TYPE</span> ekpo-netwr,   <span class="comment">" Net Value</span>
         werks <span class="kw">TYPE</span> ekpo-werks,   <span class="comment">" Plant</span>
       <span class="kw">END OF</span> ty_po.

<span class="kw">DATA:</span> gt_po <span class="kw">TYPE TABLE OF</span> ty_po,
      gs_po <span class="kw">TYPE</span> ty_po.

<span class="kw">SELECTION-SCREEN BEGIN OF BLOCK</span> b1 <span class="kw">WITH FRAME TITLE</span> text-001.
  <span class="kw">SELECT-OPTIONS:</span> s_ebeln <span class="kw">FOR</span> gs_po-ebeln,
                   s_lifnr <span class="kw">FOR</span> gs_po-lifnr,
                   s_werks <span class="kw">FOR</span> gs_po-werks.
<span class="kw">SELECTION-SCREEN END OF BLOCK</span> b1.

<span class="kw">START-OF-SELECTION.</span>
  <span class="kw">SELECT</span> a~ebeln a~bukrs a~bsart a~lifnr
         b~ebelp b~matnr b~txz01 b~menge
         b~meins b~netpr b~netwr b~werks
    <span class="kw">FROM</span> ekko <span class="kw">AS</span> a
    <span class="kw">INNER JOIN</span> ekpo <span class="kw">AS</span> b <span class="kw">ON</span> a~ebeln = b~ebeln
    <span class="kw">INTO TABLE</span> gt_po
    <span class="kw">WHERE</span> a~ebeln <span class="kw">IN</span> s_ebeln
      <span class="kw">AND</span> a~lifnr <span class="kw">IN</span> s_lifnr
      <span class="kw">AND</span> b~werks <span class="kw">IN</span> s_werks.

  <span class="kw">IF</span> sy-subrc <> <span class="num">0</span>.
    <span class="kw">MESSAGE</span> <span class="str">'No Purchase Orders found'</span> <span class="kw">TYPE</span> <span class="str">'I'</span>.
    <span class="kw">LEAVE LIST-PROCESSING.</span>
  <span class="kw">ENDIF.</span>

<span class="kw">END-OF-SELECTION.</span>
  <span class="kw">LOOP AT</span> gt_po <span class="kw">INTO</span> gs_po.
    <span class="kw">WRITE:</span> / gs_po-ebeln, gs_po-ebelp, gs_po-lifnr,
             gs_po-matnr, gs_po-txz01,
             gs_po-menge, gs_po-netpr, gs_po-netwr.
  <span class="kw">ENDLOOP.</span>`)}
            </div>`;
    },

    grReport() {
        return `
            <div class="card">
                <div class="card-header"><div><div class="card-title">Goods Receipt Report</div><div class="card-subtitle">Material Document listing from MKPF (Header) and MSEG (Items)</div></div></div>
                ${this.codeBlock('ZMM_GR_REPORT — Goods Receipt Report', 'ABAP', `<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="comment">*& Report ZMM_GR_REPORT</span>
<span class="comment">*& Description: Goods Receipt documents for Purchase Orders</span>
<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="kw">REPORT</span> zmm_gr_report.

<span class="kw">TYPES:</span> <span class="kw">BEGIN OF</span> ty_gr,
         mblnr <span class="kw">TYPE</span> mkpf-mblnr,   <span class="comment">" Material Document</span>
         mjahr <span class="kw">TYPE</span> mkpf-mjahr,   <span class="comment">" Year</span>
         bldat <span class="kw">TYPE</span> mkpf-bldat,   <span class="comment">" Document Date</span>
         budat <span class="kw">TYPE</span> mkpf-budat,   <span class="comment">" Posting Date</span>
         zeile <span class="kw">TYPE</span> mseg-zeile,   <span class="comment">" Item</span>
         bwart <span class="kw">TYPE</span> mseg-bwart,   <span class="comment">" Movement Type</span>
         matnr <span class="kw">TYPE</span> mseg-matnr,   <span class="comment">" Material</span>
         werks <span class="kw">TYPE</span> mseg-werks,   <span class="comment">" Plant</span>
         lgort <span class="kw">TYPE</span> mseg-lgort,   <span class="comment">" Storage Location</span>
         menge <span class="kw">TYPE</span> mseg-menge,   <span class="comment">" Quantity</span>
         meins <span class="kw">TYPE</span> mseg-meins,   <span class="comment">" UoM</span>
         ebeln <span class="kw">TYPE</span> mseg-ebeln,   <span class="comment">" PO Number</span>
         ebelp <span class="kw">TYPE</span> mseg-ebelp,   <span class="comment">" PO Item</span>
       <span class="kw">END OF</span> ty_gr.

<span class="kw">DATA:</span> gt_gr <span class="kw">TYPE TABLE OF</span> ty_gr,
      gs_gr <span class="kw">TYPE</span> ty_gr.

<span class="kw">SELECTION-SCREEN BEGIN OF BLOCK</span> b1 <span class="kw">WITH FRAME TITLE</span> text-001.
  <span class="kw">SELECT-OPTIONS:</span> s_mblnr <span class="kw">FOR</span> gs_gr-mblnr,
                   s_ebeln <span class="kw">FOR</span> gs_gr-ebeln,
                   s_budat <span class="kw">FOR</span> gs_gr-budat.
  <span class="kw">PARAMETERS:</span> p_bwart <span class="kw">TYPE</span> mseg-bwart <span class="kw">DEFAULT</span> <span class="str">'101'</span>.
<span class="kw">SELECTION-SCREEN END OF BLOCK</span> b1.

<span class="kw">START-OF-SELECTION.</span>
  <span class="kw">SELECT</span> a~mblnr a~mjahr a~bldat a~budat
         b~zeile b~bwart b~matnr b~werks
         b~lgort b~menge b~meins b~ebeln b~ebelp
    <span class="kw">FROM</span> mkpf <span class="kw">AS</span> a
    <span class="kw">INNER JOIN</span> mseg <span class="kw">AS</span> b
      <span class="kw">ON</span> a~mblnr = b~mblnr <span class="kw">AND</span> a~mjahr = b~mjahr
    <span class="kw">INTO TABLE</span> gt_gr
    <span class="kw">WHERE</span> a~mblnr <span class="kw">IN</span> s_mblnr
      <span class="kw">AND</span> b~ebeln <span class="kw">IN</span> s_ebeln
      <span class="kw">AND</span> a~budat <span class="kw">IN</span> s_budat
      <span class="kw">AND</span> b~bwart = p_bwart.

  <span class="kw">IF</span> sy-subrc <> <span class="num">0</span>.
    <span class="kw">MESSAGE</span> <span class="str">'No Goods Receipts found'</span> <span class="kw">TYPE</span> <span class="str">'I'</span>.
  <span class="kw">ENDIF.</span>

<span class="kw">END-OF-SELECTION.</span>
  <span class="kw">LOOP AT</span> gt_gr <span class="kw">INTO</span> gs_gr.
    <span class="kw">WRITE:</span> / gs_gr-mblnr, gs_gr-mjahr, gs_gr-budat,
             gs_gr-bwart, gs_gr-matnr, gs_gr-menge,
             gs_gr-meins, gs_gr-ebeln.
  <span class="kw">ENDLOOP.</span>`)}
            </div>`;
    },

    invoiceReport() {
        return `
            <div class="card">
                <div class="card-header"><div><div class="card-title">Invoice Verification Report</div><div class="card-subtitle">Invoice documents from RBKP (Header) and RSEG (Items) with 3-way match check</div></div></div>
                ${this.codeBlock('ZMM_INVOICE_REPORT — Invoice Verification', 'ABAP', `<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="comment">*& Report ZMM_INVOICE_REPORT</span>
<span class="comment">*& Description: Invoice documents with 3-way match status</span>
<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="kw">REPORT</span> zmm_invoice_report.

<span class="kw">TYPES:</span> <span class="kw">BEGIN OF</span> ty_inv,
         belnr <span class="kw">TYPE</span> rbkp-belnr,   <span class="comment">" Invoice Doc Number</span>
         gjahr <span class="kw">TYPE</span> rbkp-gjahr,   <span class="comment">" Fiscal Year</span>
         bldat <span class="kw">TYPE</span> rbkp-bldat,   <span class="comment">" Document Date</span>
         budat <span class="kw">TYPE</span> rbkp-budat,   <span class="comment">" Posting Date</span>
         lifnr <span class="kw">TYPE</span> rbkp-lifnr,   <span class="comment">" Vendor</span>
         rmwwr <span class="kw">TYPE</span> rbkp-rmwwr,   <span class="comment">" Invoice Amount</span>
         waers <span class="kw">TYPE</span> rbkp-waers,   <span class="comment">" Currency</span>
         ebeln <span class="kw">TYPE</span> rseg-ebeln,   <span class="comment">" PO Number</span>
         ebelp <span class="kw">TYPE</span> rseg-ebelp,   <span class="comment">" PO Item</span>
         menge <span class="kw">TYPE</span> rseg-menge,   <span class="comment">" Quantity</span>
         wrbtr <span class="kw">TYPE</span> rseg-wrbtr,   <span class="comment">" Amount</span>
       <span class="kw">END OF</span> ty_inv.

<span class="kw">DATA:</span> gt_inv <span class="kw">TYPE TABLE OF</span> ty_inv,
      gs_inv <span class="kw">TYPE</span> ty_inv.

<span class="kw">SELECTION-SCREEN BEGIN OF BLOCK</span> b1 <span class="kw">WITH FRAME TITLE</span> text-001.
  <span class="kw">SELECT-OPTIONS:</span> s_belnr <span class="kw">FOR</span> gs_inv-belnr,
                   s_lifnr <span class="kw">FOR</span> gs_inv-lifnr,
                   s_budat <span class="kw">FOR</span> gs_inv-budat.
<span class="kw">SELECTION-SCREEN END OF BLOCK</span> b1.

<span class="kw">START-OF-SELECTION.</span>
  <span class="kw">SELECT</span> a~belnr a~gjahr a~bldat a~budat
         a~lifnr a~rmwwr a~waers
         b~ebeln b~ebelp b~menge b~wrbtr
    <span class="kw">FROM</span> rbkp <span class="kw">AS</span> a
    <span class="kw">INNER JOIN</span> rseg <span class="kw">AS</span> b
      <span class="kw">ON</span> a~belnr = b~belnr <span class="kw">AND</span> a~gjahr = b~gjahr
    <span class="kw">INTO TABLE</span> gt_inv
    <span class="kw">WHERE</span> a~belnr <span class="kw">IN</span> s_belnr
      <span class="kw">AND</span> a~lifnr <span class="kw">IN</span> s_lifnr
      <span class="kw">AND</span> a~budat <span class="kw">IN</span> s_budat.

  <span class="kw">IF</span> sy-subrc <> <span class="num">0</span>.
    <span class="kw">MESSAGE</span> <span class="str">'No Invoices found'</span> <span class="kw">TYPE</span> <span class="str">'I'</span>.
  <span class="kw">ENDIF.</span>

<span class="kw">END-OF-SELECTION.</span>
  <span class="kw">LOOP AT</span> gt_inv <span class="kw">INTO</span> gs_inv.
    <span class="kw">WRITE:</span> / gs_inv-belnr, gs_inv-gjahr, gs_inv-lifnr,
             gs_inv-ebeln, gs_inv-menge, gs_inv-wrbtr,
             gs_inv-waers.
  <span class="kw">ENDLOOP.</span>`)}
            </div>`;
    },

    vendorPayment() {
        return `
            <div class="card">
                <div class="card-header"><div><div class="card-title">Vendor Payment Analysis</div><div class="card-subtitle">ABAP Report for vendor payment history using BSIK/BSAK tables</div></div></div>
                ${this.codeBlock('ZMM_VENDOR_PAYMENT — Vendor Payment Report', 'ABAP', `<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="comment">*& Report ZMM_VENDOR_PAYMENT</span>
<span class="comment">*& Description: Vendor open and cleared items</span>
<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="kw">REPORT</span> zmm_vendor_payment.

<span class="kw">TYPES:</span> <span class="kw">BEGIN OF</span> ty_pay,
         bukrs <span class="kw">TYPE</span> bsik-bukrs,   <span class="comment">" Company Code</span>
         lifnr <span class="kw">TYPE</span> bsik-lifnr,   <span class="comment">" Vendor</span>
         belnr <span class="kw">TYPE</span> bsik-belnr,   <span class="comment">" Document Number</span>
         gjahr <span class="kw">TYPE</span> bsik-gjahr,   <span class="comment">" Fiscal Year</span>
         bldat <span class="kw">TYPE</span> bsik-bldat,   <span class="comment">" Document Date</span>
         budat <span class="kw">TYPE</span> bsik-budat,   <span class="comment">" Posting Date</span>
         dmbtr <span class="kw">TYPE</span> bsik-dmbtr,   <span class="comment">" Amount (Local)</span>
         waers <span class="kw">TYPE</span> bsik-waers,   <span class="comment">" Currency</span>
         zlsch <span class="kw">TYPE</span> bsik-zlsch,   <span class="comment">" Payment Method</span>
       <span class="kw">END OF</span> ty_pay.

<span class="kw">DATA:</span> gt_open    <span class="kw">TYPE TABLE OF</span> ty_pay,
      gt_cleared <span class="kw">TYPE TABLE OF</span> ty_pay,
      gs_pay     <span class="kw">TYPE</span> ty_pay,
      gv_total   <span class="kw">TYPE</span> bsik-dmbtr.

<span class="kw">SELECTION-SCREEN BEGIN OF BLOCK</span> b1 <span class="kw">WITH FRAME TITLE</span> text-001.
  <span class="kw">SELECT-OPTIONS:</span> s_lifnr <span class="kw">FOR</span> gs_pay-lifnr,
                   s_bukrs <span class="kw">FOR</span> gs_pay-bukrs.
<span class="kw">SELECTION-SCREEN END OF BLOCK</span> b1.

<span class="kw">START-OF-SELECTION.</span>
<span class="comment">* Open items (BSIK)</span>
  <span class="kw">SELECT</span> bukrs lifnr belnr gjahr bldat budat
         dmbtr waers zlsch
    <span class="kw">FROM</span> bsik
    <span class="kw">INTO TABLE</span> gt_open
    <span class="kw">WHERE</span> lifnr <span class="kw">IN</span> s_lifnr
      <span class="kw">AND</span> bukrs <span class="kw">IN</span> s_bukrs.

<span class="comment">* Cleared items (BSAK)</span>
  <span class="kw">SELECT</span> bukrs lifnr belnr gjahr bldat budat
         dmbtr waers zlsch
    <span class="kw">FROM</span> bsak
    <span class="kw">INTO TABLE</span> gt_cleared
    <span class="kw">WHERE</span> lifnr <span class="kw">IN</span> s_lifnr
      <span class="kw">AND</span> bukrs <span class="kw">IN</span> s_bukrs.

<span class="kw">END-OF-SELECTION.</span>
  <span class="kw">WRITE:</span> / <span class="str">'=== OPEN ITEMS (Unpaid) ==='</span>.
  <span class="kw">ULINE.</span>
  <span class="kw">LOOP AT</span> gt_open <span class="kw">INTO</span> gs_pay.
    <span class="kw">WRITE:</span> / gs_pay-lifnr, gs_pay-belnr,
             gs_pay-budat, gs_pay-dmbtr, gs_pay-waers.
    gv_total = gv_total + gs_pay-dmbtr.
  <span class="kw">ENDLOOP.</span>
  <span class="kw">WRITE:</span> / <span class="str">'Total Open:'</span>, gv_total.

  <span class="kw">CLEAR</span> gv_total.
  <span class="kw">SKIP.</span>
  <span class="kw">WRITE:</span> / <span class="str">'=== CLEARED ITEMS (Paid) ==='</span>.
  <span class="kw">ULINE.</span>
  <span class="kw">LOOP AT</span> gt_cleared <span class="kw">INTO</span> gs_pay.
    <span class="kw">WRITE:</span> / gs_pay-lifnr, gs_pay-belnr,
             gs_pay-budat, gs_pay-dmbtr, gs_pay-waers.
    gv_total = gv_total + gs_pay-dmbtr.
  <span class="kw">ENDLOOP.</span>
  <span class="kw">WRITE:</span> / <span class="str">'Total Paid:'</span>, gv_total.`)}
            </div>`;
    },

    alvPOList() {
        return `
            <div class="card">
                <div class="card-header"><div><div class="card-title">ALV Purchase Order List</div><div class="card-subtitle">Interactive ALV Grid report for Purchase Orders using cl_gui_alv_grid</div></div></div>
                <div class="info-box tip"><strong>ALV (ABAP List Viewer)</strong> provides a standardized grid display with sorting, filtering, totals, and export-to-Excel functionality.</div>
                ${this.codeBlock('ZMM_PO_ALV — ALV Grid PO Report', 'ABAP', `<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="comment">*& Report ZMM_PO_ALV</span>
<span class="comment">*& Description: ALV Grid display of Purchase Orders</span>
<span class="comment">*&---------------------------------------------------------------------*</span>
<span class="kw">REPORT</span> zmm_po_alv.

<span class="kw">TYPE-POOLS:</span> slis.

<span class="kw">TYPES:</span> <span class="kw">BEGIN OF</span> ty_po,
         ebeln <span class="kw">TYPE</span> ekko-ebeln,
         bukrs <span class="kw">TYPE</span> ekko-bukrs,
         lifnr <span class="kw">TYPE</span> ekko-lifnr,
         ebelp <span class="kw">TYPE</span> ekpo-ebelp,
         matnr <span class="kw">TYPE</span> ekpo-matnr,
         txz01 <span class="kw">TYPE</span> ekpo-txz01,
         menge <span class="kw">TYPE</span> ekpo-menge,
         meins <span class="kw">TYPE</span> ekpo-meins,
         netpr <span class="kw">TYPE</span> ekpo-netpr,
         netwr <span class="kw">TYPE</span> ekpo-netwr,
       <span class="kw">END OF</span> ty_po.

<span class="kw">DATA:</span> gt_po      <span class="kw">TYPE TABLE OF</span> ty_po,
      gs_po      <span class="kw">TYPE</span> ty_po,
      gt_fcat    <span class="kw">TYPE</span> slis_t_fieldcat_alv,
      gs_fcat    <span class="kw">TYPE</span> slis_fieldcat_alv,
      gs_layout  <span class="kw">TYPE</span> slis_layout_alv.

<span class="kw">SELECTION-SCREEN BEGIN OF BLOCK</span> b1 <span class="kw">WITH FRAME TITLE</span> text-001.
  <span class="kw">SELECT-OPTIONS:</span> s_ebeln <span class="kw">FOR</span> gs_po-ebeln,
                   s_lifnr <span class="kw">FOR</span> gs_po-lifnr.
<span class="kw">SELECTION-SCREEN END OF BLOCK</span> b1.

<span class="kw">START-OF-SELECTION.</span>
  <span class="kw">SELECT</span> a~ebeln a~bukrs a~lifnr
         b~ebelp b~matnr b~txz01
         b~menge b~meins b~netpr b~netwr
    <span class="kw">FROM</span> ekko <span class="kw">AS</span> a
    <span class="kw">INNER JOIN</span> ekpo <span class="kw">AS</span> b <span class="kw">ON</span> a~ebeln = b~ebeln
    <span class="kw">INTO TABLE</span> gt_po
    <span class="kw">WHERE</span> a~ebeln <span class="kw">IN</span> s_ebeln
      <span class="kw">AND</span> a~lifnr <span class="kw">IN</span> s_lifnr.

<span class="comment">* Build Field Catalog</span>
  <span class="kw">PERFORM</span> build_fieldcat.

<span class="comment">* Set Layout</span>
  gs_layout-zebra = <span class="str">'X'</span>.
  gs_layout-colwidth_optimize = <span class="str">'X'</span>.

<span class="comment">* Display ALV</span>
  <span class="kw">CALL FUNCTION</span> <span class="str">'REUSE_ALV_GRID_DISPLAY'</span>
    <span class="kw">EXPORTING</span>
      is_layout   = gs_layout
      it_fieldcat = gt_fcat
    <span class="kw">TABLES</span>
      t_outtab = gt_po.

<span class="comment">*--- Build field catalog</span>
<span class="kw">FORM</span> build_fieldcat.
  <span class="kw">DEFINE</span> add_fcat.
    <span class="kw">CLEAR</span> gs_fcat.
    gs_fcat-fieldname = &1.
    gs_fcat-seltext_m = &2.
    <span class="kw">APPEND</span> gs_fcat <span class="kw">TO</span> gt_fcat.
  <span class="kw">END-OF-DEFINITION.</span>

  add_fcat <span class="str">'EBELN'</span> <span class="str">'PO Number'</span>.
  add_fcat <span class="str">'BUKRS'</span> <span class="str">'Co. Code'</span>.
  add_fcat <span class="str">'LIFNR'</span> <span class="str">'Vendor'</span>.
  add_fcat <span class="str">'EBELP'</span> <span class="str">'Item'</span>.
  add_fcat <span class="str">'MATNR'</span> <span class="str">'Material'</span>.
  add_fcat <span class="str">'TXZO1'</span> <span class="str">'Description'</span>.
  add_fcat <span class="str">'MENGE'</span> <span class="str">'Quantity'</span>.
  add_fcat <span class="str">'MEINS'</span> <span class="str">'UoM'</span>.
  add_fcat <span class="str">'NETPR'</span> <span class="str">'Net Price'</span>.
  add_fcat <span class="str">'NETWR'</span> <span class="str">'Net Value'</span>.
<span class="kw">ENDFORM.</span>`)}
            </div>`;
    }
};
