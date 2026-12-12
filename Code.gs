// Google Apps Script — connect this project to the wedding RSVP spreadsheet.
// Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
// Paste the deployed Web App URL into APPS_SCRIPT_URL in script.js.

const SHEET_NAME = "RSVP";

function doPost(e) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Waktu Kirim", "Nama", "Kehadiran", "Jumlah Tamu", "Nama Tamu Tambahan", "Ucapan"]);
  }

  const p = (e && e.parameter) || {};
  sheet.appendRow([
    new Date(),
    p.name || "",
    p.attendance || "",
    p.guests || "1",
    p.additionalGuests || "",
    p.message || ""
  ]);

  return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
