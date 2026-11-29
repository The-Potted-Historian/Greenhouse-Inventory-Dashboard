# 🌿 Greenhouse Inventory Dashboard

**Read-only exhibition web application** built with Google Apps Script and Google Sheets for showcasing **The Potted Historian** orchid collection.

Designed for public botanical exhibition and website embedding, the dashboard pairs a live, filterable inventory table with sticky headers, repotting stoplight indicators, Google Drive specimen galleries, and read-only specimen passport modals—while keeping all workbook editing and administrative workflows strictly isolated from public view.

---

### 🛠 Tech Stack & Architecture
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat-square&logo=google&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?style=flat-square&logo=googlesheets&logoColor=white)
![Google Drive](https://img.shields.io/badge/Google%20Drive-4285F4?style=flat-square&logo=googledrive&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

---

### ✨ Key Features

* **Read-Only Exhibition Mode:** Displays active specimen records (74+ specimens, with accurate active bloom counts excluding standalone spike/bud entries) in a safe, read-only interface.
* **Frozen Searchable Inventory Grid:** Sticky column headers (`ID`, `Genus`, `Orchid Name`, `Acquisition`, `Age`, `Last Bloom Date`, `Bloom Status`, `Active Bloom`, `Last Bloom Duration`) with instant text filtering and column sorting.
* **Repotting Stoplight Indicators:** Visual status cues highlighting overdue, upcoming, and on-schedule repotting windows alongside `B16` schedules and `D10` due dates.
* **Specimen Passport Modal:** Clicking any specimen opens a read-only passport card with botanical lineage, habitat/native range, care profile, recent care indicators, and tabbed operational chronicles (`Notes`, `Watering Log`, `Repotting Log`, `Bloom Log`).
* **Horizontal `A:N` Chronicle Schema (Row 20+):** Reads specimen history directly from individual numbered ID sheets using the horizontal layout (`Bloom Log A:D`, `Notes F:G`, `Repotting Log I:J`, `Watering Log L:N` starting at Row 20).
* **Google Drive Photo Integration:** Loads specimen imagery from `[ID] - [Orchid Name]` folders inside the configured photo archive directory with thumbnail strips, full-gallery view, and lightbox navigation.

---

### 📁 Repository Structure

```text
Greenhouse-Inventory-Dashboard/
├── webapp.gs            # Google Apps Script backend (PropertiesService config, read-only data & gallery endpoints)
├── globals.gs           # Shared constants, sheet/column mappings, and date/formatting helpers
├── inventory_index.html # Single-page read-only frontend UI, sticky table, passport modal & lightbox
├── CHANGELOG.md         # Release notes and version history
└── README.md            # Project overview and usage terms
```

### ⚙️ Configuration & Deployment

1. **Configure Script Properties:** In the Google Apps Script editor, open **Project Settings > Script Properties** and set:
   - `SPREADSHEET_ID` — Target Google Sheets collection ID.
   - `PHOTOS_FOLDER_NAME` — Parent Google Drive folder name containing `[ID] - [Orchid Name]` specimen folders.
2. **Deploy as Web App:** Click **Deploy > New deployment** (or **Manage deployments > Edit > New version**), select **Web app**, and set access according to your exhibition/embed requirements.
3. **Embed on Website:** Embed the published Google Apps Script web app URL on **The Potted Historian** site (`thepottedhistorian.com`).

---

### 📜 Rights & Attribution

- **All Rights Reserved:** © 2026 **Rebecca Short / The Potted Historian** (`thepottedhistorian.com`).
- **Strict Non-Adaptation Policy:** All code, scripts, styles, text, research, and imagery in this repository are protected. Nothing in this repository may be copied, altered, remixed, adapted, or redistributed for third-party distribution without prior written permission from **Rebecca Short / The Potted Historian**.
