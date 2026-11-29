function TEST_CONNECTION() {
  try {
    const ss = SpreadsheetApp.openById("1UrcoDPCyKMuMPp9-sYqYoSnZbNQZvxK09ISzvIGaSHo");
    Logger.log("Successfully opened Master Sheet: " + ss.getName());
    
    const sheet = ss.getSheetByName("Inventory"); // Replace with your actual sheet name if different
    Logger.log("Successfully accessed sheet: " + sheet.getName());
    
    const val = sheet.getRange(2, 1).getValue();
    Logger.log("Value in cell A2 is: " + val);
  } catch (e) {
    Logger.log("CRITICAL ERROR: " + e.message);
  }
}