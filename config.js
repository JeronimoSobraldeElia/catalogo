// Lo único que hay que tocar para conectar un cliente nuevo.
//
// sheetId: el ID de la Google Sheet. Es la parte larga del link:
//   https://docs.google.com/spreadsheets/d/ESTE_ES_EL_ID/edit
// La Sheet tiene que estar compartida como "Cualquier persona con el enlace: Lector".
//
// Si sheetId queda vacío, la página muestra los datos de datos-ejemplo.js.
// También se puede probar otra Sheet sin tocar este archivo: index.html?sheet=ID
window.CATALOGO = {
  sheetId: "1BcpeYb_idjCBFc-C8pYQLPMFih2y2dbPy-e0_ePvL2U",
  hojaProductos: "Productos",
  hojaConfig: "Config",
  hojaPromos: "Promos"
};
