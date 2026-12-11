/* ============================================================================
 * PROJECT         : The Potted Historian — Conservatory (Read-Only)
 * FILE NAME       : README.md (Stored inside Google Apps Script project)
 * AUTHOR          : Rebecca Short (The Potted Historian)
 * WEBSITE         : https://www.thepottedhistorian.com/
 * ============================================================================
 *
 * OVERVIEW
 * Read-only public conservatory web application built with Google Apps Script
 * and HTML/CSS/JavaScript for The Potted Historian. It renders a searchable
 * orchid collection table, collection and climate KPIs, research progress and
 * milestones, repot stoplight indicators, and a read-only Specimen Passport
 * modal with specimen photos and care chronicles.
 *
 * Scope note: This project covers the public read-only conservatory view
 * (inventory_index.html and server helpers). The compact homepage widget
 * (greenhouse_embed.html) is a separate view embedded beside "My SCA Research
 * Mission" on the main site.
 *
 * KEY FEATURES
 * - Mission Statement & Quick Links: Displays the conservatory mission box
 *   alongside links to the Botanical Registry spreadsheet, Research Blog,
 *   Research Website, and the System Changelog modal.
 * - Collection, Environment & Research KPIs: Displays total specimens, active
 *   bloom/spike count, 24-hour temperature, % RH, VPD, and 24-hour high/low
 *   averages, paired with research progress, annual target hours, and rotating
 *   research milestones.
 * - Repot Stoplight & Filtering: Visual status dots (On Schedule, Repot Soon,
 *   Overdue), live search across ID, genus, name, or alliance, and quick-filter
 *   pills (All Specimens, In Bloom / Spike, Keikis).
 * - Sortable Table & Read-Only Specimen Passport: Frozen column headers, KEIKI
 *   badges, and a passport modal with botanical info, care profile, next repot
 *   due date, photo strip with full-screen lightbox (Esc and arrow keys), and
 *   chronicle tabs (Bloom Log, Notes, Watering Log, Repotting Log).
 *
 * PROJECT FILES & SERVER HOOKS
 * - inventory_index.html: Frontend markup, styles, modals, and client-side
 *   filtering, sorting, rendering, and passport/lightbox logic.
 * - Server (.gs) functions: getDashboardData(),
 *   getPublicSpecimenPassportData(id), and getChangelogFromServer().
 *
 * SETUP & DEPLOYMENT
 * 1. Point the server (.gs) configuration to the target Google Sheet and
 *    specimen photo storage.
 * 2. Confirm inventory_index.html (or the HTML template rendered by doGet())
 *    is saved in the Apps Script project.
 * 3. Click Deploy > New deployment (or Manage deployments > Edit > New version
 *    for updates), choose Web app, set Execute as to Me, and set Who has access
 *    to match your intended public/account visibility.
 * 4. Copy the /exec URL and embed it in Google Sites via Insert > Embed > By URL.
 *
 * RIGHTS & ATTRIBUTION
 * (c) Rebecca Short (The Potted Historian - https://www.thepottedhistorian.com/).
 * All rights reserved.
 *
 * Shared for viewing and personal reference only. No part of this project or
 * its contents may be copied, modified, remixed, adapted, translated, or
 * redistributed—in whole or in part, commercially or non-commercially—without
 * prior written permission from the author.
 * ============================================================================
 */