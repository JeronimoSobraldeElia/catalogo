(function () {
  "use strict";

  var ajustes = window.CATALOGO || {};
  var sheetId = new URLSearchParams(location.search).get("sheet") || ajustes.sheetId || "";
  var claveCarrito = "catalogo-carrito-" + (sheetId || "ejemplo");

  var config = {};
  var productos = [];
  var promos = [];
  var carrito = {};

  function buscarItem(nombre) {
    return promos.concat(productos).filter(function (p) { return p.nombre === nombre; })[0];
  }
  var categoriaActiva = "Todos";

  var $ = function (id) { return document.getElementById(id); };

  // ---------- Lectura de la Sheet ----------

  function urlHoja(nombreHoja) {
    return "https://docs.google.com/spreadsheets/d/" + encodeURIComponent(sheetId) +
      "/gviz/tq?tqx=out:csv&headers=1&sheet=" + encodeURIComponent(nombreHoja);
  }

  function leerCSV(texto) {
    var filas = [], fila = [], campo = "", enComillas = false;
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (enComillas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') enComillas = false;
        else campo += c;
      } else if (c === '"') enComillas = true;
      else if (c === ",") { fila.push(campo); campo = ""; }
      else if (c === "\n") { fila.push(campo); filas.push(fila); fila = []; campo = ""; }
      else if (c !== "\r") campo += c;
    }
    if (campo !== "" || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  }

  function normalizar(texto) {
    return String(texto || "").trim().toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "_");
  }

  function filasAObjetos(filas) {
    if (!filas.length) return [];
    var claves = filas[0].map(normalizar);
    return filas.slice(1).map(function (fila) {
      var objeto = {};
      claves.forEach(function (clave, i) { if (clave) objeto[clave] = (fila[i] || "").trim(); });
      return objeto;
    });
  }

  function traerHoja(nombreHoja) {
    return fetch(urlHoja(nombreHoja)).then(function (respuesta) {
      if (!respuesta.ok) throw new Error("No se pudo leer la hoja " + nombreHoja);
      return respuesta.text();
    }).then(function (texto) {
      if (/^\s*<(!doctype|html)/i.test(texto)) throw new Error("La Sheet no está compartida con el enlace");
      return texto;
    });
  }

  function cargarDatos() {
    if (!sheetId) {
      var ejemplo = window.DATOS_EJEMPLO || { config: {}, productos: [] };
      return Promise.resolve({ config: ejemplo.config, productos: ejemplo.productos, promos: ejemplo.promos });
    }
    var opcional = function () { return ""; };
    return Promise.all([
      traerHoja(ajustes.hojaProductos || "Productos"),
      traerHoja(ajustes.hojaConfig || "Config").catch(opcional),
      traerHoja(ajustes.hojaPromos || "Promos").catch(opcional)
    ]).then(function (textos) {
      // Si una pestaña no existe, Google devuelve la primera: en ese caso se ignora.
      var existe = function (texto) { return texto && texto !== textos[0]; };
      var configLeida = {};
      if (existe(textos[1])) {
        leerCSV(textos[1]).forEach(function (fila) {
          var clave = normalizar(fila[0]);
          if (clave && clave !== "clave") configLeida[clave] = (fila[1] || "").trim();
        });
      }
      return {
        config: configLeida,
        productos: filasAObjetos(leerCSV(textos[0])),
        promos: existe(textos[2]) ? filasAObjetos(leerCSV(textos[2])) : []
      };
    });
  }

  // ---------- Utilidades ----------

  // Acepta 12500, 12.500, $ 12.500,50 y 12,500.50
  function leerPrecio(valor) {
    var limpio = String(valor || "").replace(/[^\d.,]/g, "");
    if (!limpio) return null;
    var ultimoPunto = limpio.lastIndexOf("."), ultimaComa = limpio.lastIndexOf(",");
    var separador = Math.max(ultimoPunto, ultimaComa);
    if (separador === -1) return Number(limpio);
    var decimales = limpio.length - separador - 1;
    var hayDosTipos = ultimoPunto !== -1 && ultimaComa !== -1;
    if (decimales === 3 && !hayDosTipos) return Number(limpio.replace(/[.,]/g, ""));
    var entero = limpio.slice(0, separador).replace(/[.,]/g, "");
    return Number(entero + "." + limpio.slice(separador + 1));
  }

  function formatearPrecio(numero) {
    var moneda = config.moneda || "$";
    return moneda + " " + numero.toLocaleString("es-AR", { maximumFractionDigits: 2 });
  }

  // Convierte un link de Google Drive en uno que se puede mostrar como imagen.
  function urlImagen(valor) {
    var url = String(valor || "").trim();
    if (!/^https?:\/\//i.test(url)) return "";
    var drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
    return drive ? "https://lh3.googleusercontent.com/d/" + drive[1] : url;
  }

  function esVisible(producto) {
    return ["no", "false", "0", "oculto"].indexOf(normalizar(producto.visible)) === -1;
  }

  function soloDigitos(texto) { return String(texto || "").replace(/\D/g, ""); }

  function linkContacto(mensaje) {
    var telefono = soloDigitos(config.whatsapp);
    if (telefono) return "https://wa.me/" + telefono + "?text=" + encodeURIComponent(mensaje);
    var usuario = String(config.instagram || "").replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
    return usuario ? "https://ig.me/m/" + encodeURIComponent(usuario) : "";
  }

  function crear(etiqueta, clase, texto) {
    var elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  // ---------- Marca ----------

  function aplicarConfig() {
    var raiz = document.documentElement.style;
    if (config.color_principal) raiz.setProperty("--principal", config.color_principal);
    if (config.color_fondo) raiz.setProperty("--fondo", config.color_fondo);
    if (config.color_texto) raiz.setProperty("--texto", config.color_texto);

    var nombre = config.nombre || "Catálogo";
    document.title = nombre + (config.eslogan ? " · " + config.eslogan : "");
    $("nombre").textContent = nombre;
    $("eslogan").textContent = config.eslogan || "";
    $("pie-texto").textContent = config.pie || nombre;

    var logo = urlImagen(config.logo);
    if (logo) { $("logo").src = logo; $("logo").alt = nombre; $("logo").hidden = false; }

    if (config.aviso) { $("aviso").textContent = config.aviso; $("aviso").hidden = false; }

    var usuario = String(config.instagram || "").replace(/^@/, "");
    if (usuario) {
      $("link-instagram").href = /^https?:/.test(usuario) ? usuario : "https://www.instagram.com/" + usuario + "/";
      $("link-instagram").hidden = false;
    }

    $("abrir-carrito").hidden = !modoPedido();
  }

  function modoPedido() { return normalizar(config.modo) !== "vidriera"; }

  // ---------- Catálogo ----------

  function dibujarCategorias() {
    var nombres = ["Todos"];
    productos.forEach(function (p) {
      if (p.categoria && nombres.indexOf(p.categoria) === -1) nombres.push(p.categoria);
    });
    var contenedor = $("categorias");
    contenedor.textContent = "";
    if (nombres.length < 3) return;
    nombres.forEach(function (nombre) {
      var chip = crear("button", "chip", nombre);
      chip.type = "button";
      chip.setAttribute("role", "tab");
      chip.setAttribute("aria-selected", String(nombre === categoriaActiva));
      chip.addEventListener("click", function () {
        categoriaActiva = nombre;
        dibujarCategorias();
        dibujarGrilla();
      });
      contenedor.appendChild(chip);
    });
  }

  function dibujarGrilla() {
    var busqueda = normalizar($("buscar").value);
    var lista = productos.filter(function (p) {
      if (categoriaActiva !== "Todos" && p.categoria !== categoriaActiva) return false;
      if (!busqueda) return true;
      return normalizar(p.nombre + " " + p.descripcion + " " + p.categoria).indexOf(busqueda) !== -1;
    });

    var grilla = $("grilla");
    grilla.textContent = "";
    $("estado").textContent = lista.length ? "" : "No hay productos para mostrar.";
    $("estado").hidden = lista.length > 0;

    lista.forEach(function (producto) { grilla.appendChild(crearTarjeta(producto, "tarjeta")); });
  }

  function dibujarPromos() {
    var contenedor = $("grilla-promos");
    contenedor.textContent = "";
    $("promos").hidden = promos.length === 0;
    $("titulo-promos").textContent = config.titulo_promos || "Promos y combos";
    promos.forEach(function (promo) { contenedor.appendChild(crearTarjeta(promo, "tarjeta promo")); });
  }

  function crearTarjeta(producto, clase) {
      var tarjeta = crear("article", clase);
      var foto = crear("div", "foto");
      var inicial = crear("span", "inicial", producto.nombre.charAt(0).toUpperCase());
      var imagen = urlImagen(producto.imagen);
      if (imagen) {
        var img = document.createElement("img");
        img.src = imagen;
        img.alt = producto.nombre;
        img.loading = "lazy";
        img.addEventListener("error", function () { img.replaceWith(inicial); });
        foto.appendChild(img);
      } else {
        foto.appendChild(inicial);
      }
      if (producto.etiqueta) foto.appendChild(crear("span", "etiqueta", producto.etiqueta));
      tarjeta.appendChild(foto);

      tarjeta.appendChild(crear("h3", "", producto.nombre));
      tarjeta.appendChild(crear("p", "descripcion", producto.descripcion || ""));

      var fila = crear("div", "fila");
      var precio = leerPrecio(producto.precio);
      var precios = crear("span", "precio", precio === null ? "Consultar" : formatearPrecio(precio));
      var precioAntes = leerPrecio(producto.precio_antes);
      if (precio !== null && precioAntes > precio) {
        precios.appendChild(crear("s", "precio-antes", formatearPrecio(precioAntes)));
      }
      fila.appendChild(precios);

      if (modoPedido() && precio !== null) {
        var agregar = crear("button", "boton-agregar", "Agregar");
        agregar.type = "button";
        agregar.addEventListener("click", function () { sumar(producto.nombre, 1); abrirCarrito(); });
        fila.appendChild(agregar);
      } else {
        var link = linkContacto("Hola! Quería consultar por: " + producto.nombre);
        if (link) {
          var consultar = crear("a", "boton-agregar", "Consultar");
          consultar.href = link;
          consultar.target = "_blank";
          consultar.rel = "noopener";
          fila.appendChild(consultar);
        }
      }
      tarjeta.appendChild(fila);
      return tarjeta;
  }

  // ---------- Pedido ----------

  function guardarCarrito() {
    try { localStorage.setItem(claveCarrito, JSON.stringify(carrito)); } catch (e) { /* sin almacenamiento */ }
  }

  function recuperarCarrito() {
    try { carrito = JSON.parse(localStorage.getItem(claveCarrito)) || {}; } catch (e) { carrito = {}; }
    Object.keys(carrito).forEach(function (nombre) {
      var item = buscarItem(nombre);
      if (!item || leerPrecio(item.precio) === null || !(carrito[nombre] > 0)) delete carrito[nombre];
    });
  }

  function sumar(nombre, cantidad) {
    carrito[nombre] = (carrito[nombre] || 0) + cantidad;
    if (carrito[nombre] <= 0) delete carrito[nombre];
    guardarCarrito();
    dibujarCarrito();
  }

  function dibujarCarrito() {
    var contenedor = $("carrito-items");
    contenedor.textContent = "";
    var total = 0, unidades = 0;
    var lineas = [];

    Object.keys(carrito).forEach(function (nombre) {
      var producto = buscarItem(nombre);
      var precio = leerPrecio(producto.precio);
      var cantidad = carrito[nombre];
      total += precio * cantidad;
      unidades += cantidad;
      lineas.push("• " + cantidad + " x " + nombre + " (" + formatearPrecio(precio * cantidad) + ")");

      var item = crear("div", "item");
      var datos = crear("div");
      datos.appendChild(crear("div", "item-nombre", nombre));
      datos.appendChild(crear("div", "item-precio", formatearPrecio(precio) + " c/u"));
      var controles = crear("div", "cantidad");
      var menos = crear("button", "", "−");
      menos.type = "button";
      menos.setAttribute("aria-label", "Quitar uno de " + nombre);
      menos.addEventListener("click", function () { sumar(nombre, -1); });
      var mas = crear("button", "", "+");
      mas.type = "button";
      mas.setAttribute("aria-label", "Agregar uno de " + nombre);
      mas.addEventListener("click", function () { sumar(nombre, 1); });
      controles.appendChild(menos);
      controles.appendChild(crear("span", "", String(cantidad)));
      controles.appendChild(mas);
      item.appendChild(datos);
      item.appendChild(controles);
      contenedor.appendChild(item);
    });

    if (!unidades) contenedor.appendChild(crear("p", "vacio", "Todavía no agregaste productos."));

    $("contador").textContent = String(unidades);
    $("total").textContent = formatearPrecio(total);

    var mensaje = "Hola! Quiero hacer este pedido:\n" + lineas.join("\n") + "\n\nTotal: " + formatearPrecio(total);
    var link = linkContacto(mensaje);
    var enviar = $("enviar-pedido");
    var porWhatsapp = Boolean(soloDigitos(config.whatsapp));
    enviar.textContent = porWhatsapp ? "Enviar pedido por WhatsApp" : "Copiar pedido y abrir Instagram";
    if (link && unidades) { enviar.href = link; enviar.removeAttribute("aria-disabled"); }
    else { enviar.removeAttribute("href"); enviar.setAttribute("aria-disabled", "true"); }

    // Instagram no permite precargar el mensaje: se copia y la persona lo pega en el chat.
    mensajeParaCopiar = !porWhatsapp && link && unidades ? mensaje : "";
    var nota = $("nota-pedido");
    nota.classList.remove("copiado");
    nota.textContent = "Se copia tu pedido: pegalo en el chat de Instagram y envialo.";
    nota.hidden = !mensajeParaCopiar;
  }

  var mensajeParaCopiar = "";

  function copiar(texto) {
    var copiado = false;
    try {
      var area = document.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      copiado = document.execCommand("copy");
      area.remove();
    } catch (e) { /* se intenta con la API nueva */ }
    if (!copiado && navigator.clipboard) {
      navigator.clipboard.writeText(texto).catch(function () { /* sin permiso */ });
    }
  }

  function alEnviarPedido() {
    if (!mensajeParaCopiar) return;
    copiar(mensajeParaCopiar);
    var nota = $("nota-pedido");
    nota.textContent = "Pedido copiado ✓ Pegalo en el chat de Instagram y envialo.";
    nota.classList.add("copiado");
  }

  function abrirCarrito() { $("carrito").hidden = false; $("fondo-carrito").hidden = false; }
  function cerrarCarrito() { $("carrito").hidden = true; $("fondo-carrito").hidden = true; }

  // ---------- Inicio ----------

  $("abrir-carrito").addEventListener("click", abrirCarrito);
  $("cerrar-carrito").addEventListener("click", cerrarCarrito);
  $("fondo-carrito").addEventListener("click", cerrarCarrito);
  $("vaciar").addEventListener("click", function () { carrito = {}; guardarCarrito(); dibujarCarrito(); });
  $("enviar-pedido").addEventListener("click", alEnviarPedido);
  $("buscar").addEventListener("input", dibujarGrilla);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarCarrito(); });

  cargarDatos().then(function (datos) {
    config = datos.config || {};
    var mostrables = function (p) { return p.nombre && esVisible(p); };
    productos = (datos.productos || []).filter(mostrables);
    promos = (datos.promos || []).filter(mostrables);
    aplicarConfig();
    recuperarCarrito();
    dibujarPromos();
    dibujarCategorias();
    dibujarGrilla();
    dibujarCarrito();
  }).catch(function (error) {
    $("estado").hidden = false;
    $("estado").textContent = "No se pudo cargar el catálogo: " + error.message + ".";
  });
})();
