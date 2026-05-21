# SAP MM — Procure-to-Pay (P2P) Full Purchasing Cycle

> End-to-End Scenario Project Report | SAP ABAP

An interactive web application simulating the complete **Procure-to-Pay (P2P)** cycle in **SAP MM (Materials Management)**, with embedded **ABAP programs** and a comprehensive **project report**.

---

## 📋 Project Overview

The Procure-to-Pay cycle covers the entire purchasing workflow in SAP:

| Step | SAP T-Code | Description |
|------|-----------|-------------|
| 1. Purchase Requisition | `ME51N` | Internal request for materials |
| 2. Request for Quotation | `ME41` | Soliciting vendor quotes |
| 3. Purchase Order | `ME21N` | Formal order to vendor |
| 4. Goods Receipt | `MIGO` | Receiving & verifying materials |
| 5. Invoice Verification | `MIRO` | 3-way match (PO ↔ GR ↔ Invoice) |
| 6. Payment Processing | `F110` | Releasing payment to vendor |

---
<img width="1910" height="817" alt="image" src="https://github.com/user-attachments/assets/206d6414-fb85-437f-8173-cf2d155f35b1" />
<img width="1919" height="816" alt="image" src="https://github.com/user-attachments/assets/257bf648-692d-4267-a2b1-fe3294901988" />
<img width="1919" height="814" alt="image" src="https://github.com/user-attachments/assets/eb713e5d-4d5e-44e2-aa34-e52248e83c72" />




## 🚀 How to Run

### Option 1 — Direct Open
Double-click **`index.html`** in any modern browser (Chrome, Edge, Firefox).

### Option 2 — Local Server
```bash
cd "Sap ABAP project"
python -m http.server 8888
# Open http://localhost:8888 in your browser
```

> No installations, frameworks, or dependencies required.

---

## 📂 Project Structure

```
Sap ABAP project/
├── index.html              # Main application (SPA)
├── README.md               # This file
├── css/
│   └── styles.css          # Dark-themed design system
└── js/
    ├── app.js              # Core logic, routing, state management
    ├── dashboard.js        # Dashboard with KPI cards & process flow
    ├── pr.js               # Purchase Requisition (ME51N)
    ├── rfq.js              # Request for Quotation (ME41)
    ├── po.js               # Purchase Order (ME21N)
    ├── gr.js               # Goods Receipt (MIGO)
    ├── invoice.js          # Invoice Verification (MIRO) — 3-way match
    ├── payment.js          # Payment Processing (F110)
    ├── report.js           # Full project report & documentation
    └── abap.js             # 6 SAP ABAP programs with syntax highlighting
```

---

## 💻 ABAP Programs Included

| Program | Description | SAP Tables Used |
|---------|-------------|-----------------|
| `ZMM_PR_REPORT` | Purchase Requisition listing | EBAN |
| `ZMM_PO_REPORT` | Purchase Order report (header + items) | EKKO, EKPO |
| `ZMM_GR_REPORT` | Goods Receipt document listing | MKPF, MSEG |
| `ZMM_INVOICE_REPORT` | Invoice verification with match status | RBKP, RSEG |
| `ZMM_VENDOR_PAYMENT` | Vendor open & cleared items analysis | BSIK, BSAK |
| `ZMM_PO_ALV` | ALV Grid interactive PO report | EKKO, EKPO |

---

## 📘 Project Report Contents

The embedded project report covers:

1. **Introduction to SAP MM** — Module overview & functionalities
2. **P2P Cycle Explanation** — End-to-end process description
3. **Process Flow Diagram** — Visual representation
4. **Step-by-Step with T-Codes** — Detailed tables for each step
5. **Organizational Structure** — Client, Company Code, Plant, etc.
6. **Master Data** — Material Master & Vendor Master views
7. **Key SAP Tables** — EBAN, EKKO, EKPO, MKPF, MSEG, RBKP, etc.
8. **Conclusion** — Summary of learnings

---

## ✨ Features

- **Interactive P2P Simulation** — Walk through the full cycle with real data flow
- **3-Way Match** — Visual PO ↔ GR ↔ Invoice matching in Invoice Verification
- **ABAP Syntax Highlighting** — Color-coded keywords, types, strings, comments
- **Data Persistence** — All data saved in browser localStorage
- **Premium Dark UI** — Glassmorphism, animations, responsive design
- **No Dependencies** — Pure HTML, CSS, JavaScript — runs anywhere

---

## 🛠 Technology Stack

- **HTML5** — Semantic markup
- **CSS3** — Custom properties, glassmorphism, grid layouts
- **JavaScript (ES6+)** — Modules, SPA routing, localStorage state management
- **Google Fonts** — Inter, JetBrains Mono

---

## 📝 Demo Walkthrough

1. Open the app → **Dashboard** shows KPI cards and process flow
2. Navigate to **Purchase Requisition** → Create a PR → Approve it
3. Go to **RFQ** → Select the approved PR → Enter 3 vendor quotes → Select best vendor
4. Go to **Purchase Order** → Create PO from RFQ (auto-fills data) → Send to vendor
5. Go to **Goods Receipt** → Post GR against the PO
6. Go to **Invoice Verification** → Enter vendor invoice → View 3-way match result
7. Go to **Payment** → Execute payment run → See payment history
8. Visit **Project Report** and **ABAP Programs** for documentation

---

*Prepared as part of SAP ABAP Project Submission © 2026*
