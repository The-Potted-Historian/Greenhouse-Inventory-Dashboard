/**
 * =============================================================================
 * PROGRAM NAME : The Potted Historian | Greenhouse Inventory (Public Web App)
 * FILE NAME    : webapp.gs
 * AUTHOR       : Rebecca Short (The Potted Historian)
 * DESCRIPTION  : Strictly read-only Google Apps Script backend serving the public
 *                conservatory dashboard, live ACInfinityLog climate vitals,
 *                specimen passport logs, and Drive photo galleries. Contains
 *                zero write or edit endpoints for visitor security.
 *
 * SECTION INDEX:
 *   1.0 Web Service Entrypoint (doGet)
 *   2.0 Primary Data Aggregation Engine (getDashboardData)
 *   3.0 Read-Only Specimen Passport & Drive Photo Loader (getPublicSpecimenPassportData)
 *   4.0 Climate Analytics & VPD Engine (calculateClimateVitals)
 *   5.0 Changelog Retrieval (getChangelogFromServer)
 * =============================================================================
 */

// -----------------------------------------------------------------------------
// 1.0 WEB SERVICE ENTRYPOINT
// -----------------------------------------------------------------------------

/**
 * Serves the public Greenhouse Inventory HTML template.
 * @param {Object} e - Web app GET event parameters.
 * @return {GoogleAppsScript.HTML.HtmlOutput} Evaluated HTML output.
 */
function doGet(e) {
  try {
    return HtmlService.createTemplateFromFile('inventory_index')
      .evaluate()
      .setTitle('The Potted Historian | Greenhouse Inventory')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (err) {
    return HtmlService.createHtmlOutput("<h1>Script Error:</h1><p>" + err.toString() + "</p>");
  }
}

// -----------------------------------------------------------------------------
// 2.0 PRIMARY DATA AGGREGATION ENGINE
// -----------------------------------------------------------------------------

/**
 * Aggregates live active specimens, bloom counts, climate vitals, and research
 * milestones from the master workbook and external climate log.
 * @return {Object} Dashboard payload with collection array, stats, and tasks.
 */
function getDashboardData() {
  if (typeof MASTER_SS_ID === 'undefined' || !MASTER_SS_ID) {
    throw new Error("Configuration Error: MASTER_SS_ID is not defined.");
  }

  const ss = SpreadsheetApp.openById(MASTER_SS_ID);
  const masterInv = ss.getSheetByName(INVENTORY_SHEET);
  const resSheet = ss.getSheetByName(RESEARCH_SHEET_NAME);
  const dashSheet = ss.getSheetByName(typeof SHEET_NAME !== 'undefined' ? SHEET_NAME : "Greenhouse Dashboard");

  let collection = [];

  if (masterInv && masterInv.getLastRow() >= 2) {
    const lastRow = masterInv.getLastRow();
    const lastCol = masterInv.getLastColumn();
    const data = masterInv.getRange(1, 1, lastRow, lastCol).getValues();
    const displayValues = masterInv.getRange(1, 1, lastRow, lastCol).getDisplayValues();
    const headers = data[0].map(h => String(h).trim());

    // Dynamic header lookup with safe column-index fallbacks
    const idxMap = {
      habitat: headers.indexOf('Growth Habitat') !== -1 ? headers.indexOf('Growth Habitat') : 3,
      lineage: headers.indexOf('Species/Hybrid Lineage') !== -1 ? headers.indexOf('Species/Hybrid Lineage') : 5,
      alliance: headers.indexOf('Alliance') !== -1 ? headers.indexOf('Alliance') : 6,
      range: headers.indexOf('Endemic To') !== -1 ? headers.indexOf('Endemic To') : 7,
      source: headers.indexOf('Source') !== -1 ? headers.indexOf('Source') : 9,
      fragrance: headers.indexOf('Fragrance') !== -1 ? headers.indexOf('Fragrance') : 12,
      light: headers.indexOf('Light Needs') !== -1 ? headers.indexOf('Light Needs') : 13,
      fc: headers.indexOf('Approximate Foot Candles') !== -1 ? headers.indexOf('Approximate Foot Candles') : 14,
      water: headers.indexOf('Watering Needs') !== -1 ? headers.indexOf('Watering Needs') : 15,
      humidity: headers.indexOf('Humidity') !== -1 ? headers.indexOf('Humidity') : 16,
      media: headers.indexOf('Potting Media') !== -1 ? headers.indexOf('Potting Media') : 17,
      fertilizer: headers.indexOf('Fertilizer Routine') !== -1 ? headers.indexOf('Fertilizer Routine') : 18,
      repotEvery: headers.indexOf('Repot Every') !== -1 ? headers.indexOf('Repot Every') : 19,
      nextRepot: headers.indexOf('Next Repot Due') !== -1 ? headers.indexOf('Next Repot Due') : NEXT_COL
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i < data.length; i++) {
      // Skip hidden/archived rows or incomplete rows
      if (masterInv.isRowHiddenByUser(i + 1)) continue;

      const id = String(displayValues[i][ID_COL] || "").trim();
      const name = String(displayValues[i][NAME_COL] || "").trim();
      if (!id || !name) continue;

      const rawBloom = (displayValues[i][BLOOM_STATUS_COL] || "").trim();
      const bloomLower = rawBloom.toLowerCase();

      // Strict "In Bloom" matches The Potted Ledger overview stat; broader bloom/bud/spike
      // matches active display states in the table and filter pill.
      const isStrictlyInBloom = bloomLower.includes("in bloom") && !bloomLower.includes("not in bloom");
      const hasActiveBloomState = /bloom|bud|spike/i.test(bloomLower) && !bloomLower.includes("not in bloom");

      // Evaluate Next Repot Due date for stoplight indicator
      const nextRepotRaw = data[i][idxMap.nextRepot];
      const nextRepotStr = String(displayValues[i][idxMap.nextRepot] || "").trim();
      let repotColor = "#10b981"; // Green: On Schedule
      let repotLabel = "On Schedule";

      if (nextRepotRaw || nextRepotStr) {
        const nextDate = (nextRepotRaw instanceof Date && !isNaN(nextRepotRaw.getTime()))
          ? new Date(nextRepotRaw.getFullYear(), nextRepotRaw.getMonth(), nextRepotRaw.getDate())
          : new Date(nextRepotStr);

        if (!isNaN(nextDate.getTime())) {
          const diffDays = (nextDate - today) / (1000 * 60 * 60 * 24);
          if (diffDays < 0) {
            repotColor = "#ef4444"; // Red: Overdue
            repotLabel = "Overdue";
          } else if (diffDays < 30) {
            repotColor = "#f59e0b"; // Amber: Repot Soon
            repotLabel = "Repot Soon";
          }
        }
      }

      const plantSheet = ss.getSheetByName(id);
      const bloomAvg = plantSheet ? (plantSheet.getRange("B8").getDisplayValue().trim() || "---") : "---";
      const sourceStr = String(displayValues[i][idxMap.source] || "").trim();
      const isKeiki = id.includes("-") || /keiki/i.test(sourceStr) || /keiki/i.test(name);

      collection.push({
        id: id,
        sortId: parseFloat(id.replace("-", ".")) || 999999,
        genus: String(displayValues[i][GENUS_COL] || "---").trim(),
        name: name,
        lineage: String(displayValues[i][idxMap.lineage] || "---").trim(),
        alliance: String(displayValues[i][idxMap.alliance] || "---").trim(),
        habitat: String(displayValues[i][idxMap.habitat] || "Epiphyte").trim(),
        range: String(displayValues[i][idxMap.range] || "---").trim(),
        source: sourceStr || "---",
        acquisition: String(displayValues[i][ACQ_COL] || "---").trim(),
        isBlooming: hasActiveBloomState,
        isStrictlyInBloom: isStrictlyInBloom,
        bloomStatus: rawBloom || "Not in Bloom",
        bloomDisplay: hasActiveBloomState ? rawBloom : "",
        lastBloom: String(displayValues[i][LAST_BLOOM_COL] || "---").trim(),
        bloomAvg: bloomAvg,
        fragrance: String(displayValues[i][idxMap.fragrance] || "---").trim(),
        light: String(displayValues[i][idxMap.light] || "---").trim(),
        footCandles: String(displayValues[i][idxMap.fc] || "").trim(),
        watering: String(displayValues[i][idxMap.water] || "---").trim(),
        humidity: String(displayValues[i][idxMap.humidity] || "---").trim(),
        media: String(displayValues[i][idxMap.media] || "---").trim(),
        fertilizer: String(displayValues[i][idxMap.fertilizer] || "---").trim(),
        repotEvery: String(displayValues[i][idxMap.repotEvery] || "---").trim(),
        nextRepot: nextRepotStr || "---",
        repotColor: repotColor,
        repotLabel: repotLabel,
        isKeiki: isKeiki
      });
    }
  }

  collection.sort((a, b) => a.sortId - b.sortId);

  const climateStats = calculateClimateVitals(ss);

  return {
    collection: collection,
    stats: {
      total: dashSheet ? dashSheet.getRange("C4").getValue() : collection.length,
      blooming: collection.filter(p => p.isStrictlyInBloom).length,
      research: dashSheet ? dashSheet.getRange("C10").getDisplayValue() : "---",
      hours: dashSheet ? Math.round(dashSheet.getRange("C11").getValue() || 0) : 0,
      avgTemp: climateStats.avgTemp,
      avgHum: climateStats.avgHum,
      highLowStr: climateStats.highLowStr,
      vpd: climateStats.vpd
    },
    tasks: resSheet ? resSheet.getDataRange().getValues().filter(row => row[1] === true).map(row => row[2]) : []
  };
}

// -----------------------------------------------------------------------------
// 3.0 READ-ONLY SPECIMEN PASSPORT & DRIVE PHOTO LOADER
// -----------------------------------------------------------------------------

/**
 * Retrieves read-only operational chronicles (Bloom, Notes, Repotting, Watering)
 * and Drive gallery images for a single specimen ID.
 * @param {string|number} id - Specimen ID matching the sheet tab / photo folder.
 * @return {Object} Object containing logs and images arrays.
 */
function getPublicSpecimenPassportData(id) {
  const ss = SpreadsheetApp.openById(MASTER_SS_ID);
  const targetId = String(id).trim();
  const sheet = ss.getSheetByName(targetId);

  const logs = { notes: [], watering: [], repotting: [], bloom: [] };
  const tz = ss.getSpreadsheetTimeZone();

  const fmtDate = (val) => {
    if (!val) return "";
    if (val instanceof Date && !isNaN(val.getTime())) {
      return Utilities.formatDate(val, tz, "MMM d, yyyy");
    }
    const s = String(val).trim();
    return (s === "-" || s === "—") ? "" : s;
  };

  if (sheet && sheet.getLastRow() >= 19) {
    const lastCol = sheet.getLastColumn();
    const numRows = Math.min(sheet.getLastRow() - 18, 60);
    const grid = sheet.getRange(19, 1, numRows, lastCol).getValues();
    const displayGrid = sheet.getRange(19, 1, numRows, lastCol).getDisplayValues();

    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      const disp = displayGrid[r];

      // 3.1 Bloom Log (Cols A:D)
      const bStart = String(disp[0] || "").trim();
      const bLower = bStart.toLowerCase();
      if (bStart && bLower !== "in bloom" && bLower !== "date" && bLower !== "bloom log" && bLower !== "start date") {
        logs.bloom.push({
          inBloom: fmtDate(row[0]) || bStart,
          outBloom: fmtDate(row[1]) || "Active",
          duration: String(disp[2] || "—").trim() || "—",
          notes: String(disp[3] || "").trim()
        });
      }

      // 3.2 Observation Notes (Cols F:G)
      const nDate = String(disp[5] || "").trim();
      if (nDate && nDate.toLowerCase() !== "date" && nDate.toLowerCase() !== "notes") {
        logs.notes.push({
          date: fmtDate(row[5]) || nDate,
          notes: String(disp[6] || "").trim()
        });
      }

      // 3.3 Repotting Log (Cols I:J)
      const rDate = String(disp[8] || "").trim();
      if (rDate && rDate.toLowerCase() !== "date" && rDate.toLowerCase() !== "repotted on") {
        logs.repotting.push({
          date: fmtDate(row[8]) || rDate,
          notes: String(disp[9] || "").trim()
        });
      }

      // 3.4 Watering Log (Cols L:N)
      const wDate = String(disp[11] || "").trim();
      if (wDate && wDate.toLowerCase() !== "date" && wDate.toLowerCase() !== "last watered") {
        logs.watering.push({
          date: fmtDate(row[11]) || wDate,
          method: String(disp[12] || "Soak").trim(),
          notes: String(disp[13] || "").trim()
        });
      }
    }
  }

  logs.bloom.reverse();
  logs.notes.reverse();
  logs.repotting.reverse();
  logs.watering.reverse();

  // 3.5 Read-Only Drive Photo Lookup
  const images = [];
  try {
    const parentFolders = DriveApp.getFoldersByName("Orchid Photos");
    if (parentFolders.hasNext()) {
      const parentFolder = parentFolders.next();
      const subFolders = parentFolder.getFolders();
      while (subFolders.hasNext()) {
        const subFolder = subFolders.next();
        const fName = subFolder.getName().trim();
        if (fName === targetId || fName.startsWith(targetId + " - ") || fName.startsWith(targetId + "-")) {
          const files = subFolder.getFiles();
          while (files.hasNext()) {
            const file = files.next();
            if (file.getMimeType().startsWith("image/")) {
              images.push({
                url: `https://lh3.googleusercontent.com/d/${file.getId()}=w1200`,
                thumbUrl: `https://lh3.googleusercontent.com/d/${file.getId()}=w300`,
                name: file.getName()
              });
            }
          }
          break;
        }
      }
    }
  } catch (e) {
    console.warn("Photo read skip for ID " + targetId + ": " + e.message);
  }

  return { logs: logs, images: images };
}

// -----------------------------------------------------------------------------
// 4.0 CLIMATE ANALYTICS & VPD ENGINE
// -----------------------------------------------------------------------------

/**
 * Calculates 24-hour temperature, relative humidity, VPD, and high/low readouts
 * from the ACInfinityLog tab in CLIMATE_LOGS_SS_ID.
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} ss - Active/master spreadsheet.
 * @return {Object} Formatted climate vitals.
 */
function calculateClimateVitals(ss) {
  let temps = [], hums = [], vpds = [];
  const cutoff = new Date(new Date().getTime() - (24 * 60 * 60 * 1000));

  try {
    const climateSS = SpreadsheetApp.openById(CLIMATE_LOGS_SS_ID);
    const acSheet = climateSS.getSheetByName("ACInfinityLog");

    if (acSheet) {
      const data = acSheet.getDataRange().getValues();
      data.slice(1).forEach(row => {
        let timestamp = new Date(row[0]);
        if (timestamp instanceof Date && !isNaN(timestamp) && timestamp >= cutoff) {
          if (row[2] !== "" && !isNaN(row[2])) temps.push(parseFloat(row[2]));
          if (row[3] !== "" && !isNaN(row[3])) hums.push(parseFloat(row[3]));
          if (row[4] !== "" && !isNaN(row[4])) vpds.push(parseFloat(row[4]));
        }
      });
    } else {
      console.error("ACInfinityLog sheet not found.");
    }
  } catch (e) {
    console.error("Error in calculateClimateVitals: " + e.message);
  }

  const avgTemp = temps.length > 0 ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : "--";
  const avgHum = hums.length > 0 ? (hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(0) : "--";
  const avgVpd = vpds.length > 0 ? (vpds.reduce((a, b) => a + b, 0) / vpds.length).toFixed(2) : "--";
  const highT = temps.length > 0 ? Math.max(...temps).toFixed(0) : "--";
  const lowT = temps.length > 0 ? Math.min(...temps).toFixed(0) : "--";
  const highH = hums.length > 0 ? Math.max(...hums).toFixed(0) : "--";
  const lowH = hums.length > 0 ? Math.min(...hums).toFixed(0) : "--";

  return {
    avgTemp: avgTemp,
    avgHum: avgHum,
    highLowStr: `High: ${highT}°F / ${highH}% RH | Low: ${lowT}°F / ${lowH}% RH`,
    vpd: `Avg VPD: ${avgVpd} kPa`
  };
}

// -----------------------------------------------------------------------------
// 5.0 CHANGELOG RETRIEVAL
// -----------------------------------------------------------------------------

/**
 * Returns raw HTML content from the ChangeLog HTML file for the modal viewer.
 * @return {string} Changelog text/HTML content.
 */
function getChangelogFromServer() {
  return HtmlService.createHtmlOutputFromFile('ChangeLog').getContent();
}