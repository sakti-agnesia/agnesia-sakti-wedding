// Tempel kode ini di Google Apps Script yang terhubung ke Google Sheet.
// Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
// Salin URL Web App ke variabel APPS_SCRIPT_URL di script.js.

const SHEET_NAME = "RSVP";

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)
    || SpreadsheetApp.getActiveSpreadsheet().insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Waktu Kirim", "Nama", "Kehadiran", "Jumlah Tamu", "Ucapan"]);
  }

  const p = e.parameter || {};
  sheet.appendRow([
    new Date(),
    p.name || "",
    p.attendance || "",
    p.guests || "1",
    p.message || ""
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
