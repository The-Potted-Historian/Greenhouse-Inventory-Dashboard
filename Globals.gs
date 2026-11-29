/**
 * -----------------------------------------------------------------------------
 * PROJECT: Greenhouse Inventory - Globals.gs
 * -----------------------------------------------------------------------------
 * Purpose: Centralized coordinate and naming definitions for the inventory.
 * -----------------------------------------------------------------------------
 */

// Helper to pull properties securely
const getProp = (key) => PropertiesService.getScriptProperties().getProperty(key);

// --- SHEET NAMES ---
const SHEET_NAME            = getProp("SHEET_NAME") || "Greenhouse Dashboard";
const INVENTORY_SHEET     = getProp("INVENTORY_SHEET") || "Inventory";
const RESEARCH_SHEET_NAME = getProp("RESEARCH_SHEET_NAME") || "Research Tracker";

// --- WORKBOOK IDS ---
const MASTER_SS_ID       = getProp("MASTER_SS_ID");
const CLIMATE_LOGS_SS_ID = getProp("CLIMATE_LOGS_SS_ID");

// --- COLUMN MAPPING (0-indexed) ---
const ID_COL           = 0;  // Column A
const NAME_COL         = 1;  // Column B
const GENUS_COL        = 2;  // Column C
const ACQ_COL          = 8;  // Column I (Acquisition Date)
const BLOOM_STATUS_COL = 10; // Column K (In Bloom / Status)
const LAST_BLOOM_COL   = 11; // Column L (Last Bloom Date)
const FREQ_COL         = 19; // Column T (Repot Every) — verify against your sheet
const NEXT_COL         = 20; // Column U (Next Repot Due) — set to 19 if still in Col T