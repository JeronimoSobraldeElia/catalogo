// Datos de muestra: se usan solo cuando config.js no tiene sheetId.
// Tienen el mismo formato que las dos pestañas de la Sheet (ver carpeta plantillas).
// Los productos y precios son inventados para la demo.
window.DATOS_EJEMPLO = {
  config: {
    nombre: "Dahlia Studio",
    eslogan: "Objetos pensados para habitar espacios",
    logo: "",
    color_principal: "#7d8468",
    color_fondo: "#f6f3ec",
    color_texto: "#33352c",
    whatsapp: "",
    instagram: "dahliastudio.ar",
    moneda: "$",
    modo: "pedido",
    aviso: "Cápsula Navidad disponible · Datos de ejemplo",
    pie: "Diseño e impresión 3D"
  },
  promos: [
    { nombre: "Combo Navidad", descripcion: "Árbol luminoso + Set de esferas texturadas.", precio: "27000", precio_antes: "30500", imagen: "", visible: "si", etiqueta: "Combo" },
    { nombre: "Dúo de floreros", descripcion: "Florero Onda + Florero Arco.", precio: "25000", precio_antes: "28500", imagen: "", visible: "si", etiqueta: "Combo" },
    { nombre: "Combo mesa", descripcion: "Portavelas Duna + Bandeja Hoja.", precio: "14000", precio_antes: "16100", imagen: "", visible: "si", etiqueta: "Promo" }
  ],
  productos: [
    { nombre: "Árbol luminoso", descripcion: "Árbol navideño calado con estrellas, para vela LED.", precio: "18500", categoria: "Navidad", imagen: "", visible: "si", etiqueta: "Nuevo" },
    { nombre: "Pesebre minimalista", descripcion: "Sagrada Familia de líneas simples, tres piezas.", precio: "22000", categoria: "Navidad", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Set de esferas texturadas", descripcion: "Cuatro adornos para el árbol con relieve.", precio: "12000", categoria: "Navidad", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Piña decorativa", descripcion: "Adorno colgante en blanco mate.", precio: "4500", categoria: "Navidad", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Florero Onda", descripcion: "Florero de 18 cm con textura ondulada.", precio: "15000", categoria: "Floreros", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Florero Arco", descripcion: "Florero bajo con forma de arco, ideal para ramas secas.", precio: "13500", categoria: "Floreros", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Maceta Pétalo", descripcion: "Maceta de 12 cm con plato incluido.", precio: "9800", categoria: "Macetas", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Portavelas Duna", descripcion: "Portavelas para vela de noche, par.", precio: "7200", categoria: "Deco", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Bandeja Hoja", descripcion: "Bandeja organizadora para llaves y accesorios.", precio: "8900", categoria: "Deco", imagen: "", visible: "si", etiqueta: "" },
    { nombre: "Producto oculto", descripcion: "No se muestra porque visible dice no.", precio: "1000", categoria: "Deco", imagen: "", visible: "no", etiqueta: "" }
  ]
};
