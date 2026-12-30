/* Piezas comunes de las cuatro herramientas */
const N = (function () {
  "use strict";
  const D = DEMO, HOY = D.HOY, NS = "http://www.w3.org/2000/svg";
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const UNI = { kg: "€/kg", l: "€/l", docena: "€/docena", ud: "€/ud", lavado: "€/lavado", rollo: "€/rollo" };
  const $ = (s, r) => (r || document).querySelector(s);
  const media = D.media, sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
  const fmt = (v, d) => v.toLocaleString("es-ES", { minimumFractionDigits: d == null ? 2 : d, maximumFractionDigits: d == null ? 2 : d, useGrouping: "always" }).replace("-", "−");
  const eur = (v, d) => fmt(v, d) + "\u00a0€";
  const pc = (x, d) => fmt(Math.abs(x) * 100, d || 0) + "\u00a0%";
  const pct = (x, d) => { const t = pc(x, d); return (/^0(,0+)?\s/.test(t) ? "" : x > 0 ? "+" : "−") + t; };
  const mesDe = (d) => D.fecha(d).getUTCMonth();
  const dia = (d) => D.fecha(d).getUTCDate() + " " + MESES[mesDe(d)];
  const diaLargo = (d) => D.fecha(d).getUTCDate() + " de " + LARGOS[mesDe(d)];
  const min = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const plano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const caja = {}, memo = (k, f) => (k in caja ? caja[k] : (caja[k] = f()));

  const fijo = (t) => (typeof t === "string" ? t.replace(/(\d) (€|%|millones)/g, "$1\u00a0$2").replace(/millones de €/g, "millones\u00a0de\u00a0€") : t);
  function h(tag, a, ...hijos) {
    const n = document.createElement(tag);
    for (const k in a || {}) {
      const v = a[k];
      if (v == null || v === false) continue;
      if (k === "class") n.className = v; else if (k === "text") n.textContent = fijo(v); else if (k === "style") n.style.cssText = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? "" : v);
    }
    hijos.flat(3).forEach((c) => { if (c != null && c !== false) n.append(fijo(c)); });
    return n;
  }
  const s = (tag, a, t) => { const n = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) n.setAttribute(k, a[k]); if (t != null) n.textContent = t; return n; };

  const SIN = new Set(["lupa", "caprabo", "masymas"]);
  const logo = (c, px) => { const st = px ? `width:${px}px;height:${px}px` : null; return SIN.has(c.id) ? h("span", { class: "logo letra", style: st, "aria-hidden": "true", text: c.nombre[0] }) : h("img", { class: "logo", style: st, alt: "", src: "assets/marcas/" + (c.id === "corteingles" ? "elcorteingles" : c.id) + ".png" }); };
  const FOTO = { patata: "potato", cebolla: "onion", tomate: "tomato", zanahoria: "carrot", naranja: "tangerine", manzana: "green_apple", platano: "banana", limon: "lemon", pimiento: "bell_pepper", pepino: "cucumber", calabacin: "cucumber", champinon: "brown_mushroom", pera: "pear", lechuga: "leafy_green", ajo: "garlic", aguacate: "avocado", kiwi: "kiwi_fruit", brocoli: "broccoli", espinacas: "herb", puerro: "herb", pollo: "poultry_leg", pechuga: "poultry_leg", muslos: "poultry_leg", picada: "cut_of_meat", lomo: "meat_on_bone", costilla: "meat_on_bone", ternera: "cut_of_meat", jamoncocido: "bacon", pavo: "turkey", serrano: "bacon", chorizo: "hot_dog", salchichas: "hot_dog", merluza: "fish", salmon: "fish", sardina: "fish", dorada: "tropical_fish", gambas: "shrimp", varitas: "fish", calamar: "squid", huevos: "egg", leche: "glass_of_milk", lechesemi: "glass_of_milk", yogur: "bowl_with_spoon", quesorallado: "cheese_wedge", quesocuna: "cheese_wedge", quesofresco: "cheese_wedge", mozzarella: "cheese_wedge", mantequilla: "butter", nata: "glass_of_milk", avena: "beverage_box", pan: "baguette_bread", panmolde: "bread", harina: "sheaf_of_rice", galletas: "cookie", cereales: "bowl_with_spoon", cafe: "hot_beverage", cacao: "chocolate_bar", azucar: "salt", mermelada: "honey_pot", magdalenas: "cupcake", aove: "olive", girasol: "sunflower", arroz: "cooked_rice", macarrones: "spaghetti", espagueti: "spaghetti", lentejas: "beans", garbanzos: "beans", tomatefrito: "canned_food", mayonesa: "jar", caldo: "pot_of_food", patatasfritas: "french_fries", frutossecos: "chestnut", pizza: "pizza", atun: "canned_food", mejillones: "oyster", sardinillas: "canned_food", maiz: "ear_of_corn", garbanzococido: "beans", alubiacocida: "beans", triturado: "canned_food", aceitunas: "olive", agua: "droplet", zumo: "beverage_box", cola: "cup_with_straw", cerveza: "beer_mug", vino: "wine_glass", detergente: "soap", suavizante: "bubbles", lavavajillas: "sponge", lejia: "lotion_bottle", papelhig: "roll_of_paper", papelcocina: "roll_of_paper", champu: "lotion_bottle", gel: "soap", dentifrico: "toothbrush", panales: "baby_bottle", arandanos: "blueberries", entrecot: "cut_of_meat", jamoniberico: "bacon", salmonahumado: "fish", quesocurado: "cheese_wedge", capsulas: "hot_beverage", cremacacao: "honey_pot", chocolate: "chocolate_bar", hummus: "bowl_with_spoon", gazpacho: "tomato", tortilla: "egg", helado: "ice_cream", crianza: "wine_glass", pastillas: "sponge", desodorante: "lotion_bottle" };
  const foto = (base, px) => h("img", { class: "foto", alt: "", loading: "lazy", width: px, height: px, src: "assets/productos/" + (FOTO[base] || "jar") + ".webp" });
  const tag = (v, u) => { const [e, d] = fmt(v).split(","); return h("span", { class: "tag", role: "text", "aria-label": fmt(v) + " " + (u || "euros") }, e, h("i", { text: "," + d }), h("small", { text: u || "€" })); };
  const provincias = () => D.codigos.map((v) => [v, D.PROVINCIAS[v]]).sort((a, b) => a[1].localeCompare(b[1], "es"));
  const lista = (id, ops, valor, al) => { const n = h("select", { id, onchange: (e) => al(e.target.value) }, ops.map(([v, t]) => h("option", { value: v, text: t }))); n.value = valor; return n; };

  /* memoria del navegador, si está disponible */
  const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem("precios-abiertos:" + k)); return v == null ? def : v; } catch (e) { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem("precios-abiertos:" + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: se pierde al cerrar */ } };
  function csv(nombre, filas) {
    const cel = (v) => (typeof v === "number" ? String(Math.round(v * 10000) / 10000).replace(".", ",") : /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
    const t = "\ufeff" + [["DATOS SIMULADOS. No describen precios reales."], ...filas].map((f) => f.map(cel).join(";")).join("\r\n");
    const a = h("a", { href: URL.createObjectURL(new Blob([t], { type: "text/csv" })), download: nombre });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- información emergente ---------- */
  const tip = h("div", { class: "tip", role: "status", hidden: true });
  const ocultar = () => (tip.hidden = true);
  function mostrar(t, f, x, y) {
    tip.replaceChildren(h("b", { text: t }), ...f.map(([v, e, c]) => h("div", null, c ? h("i", { style: "background:" + c }) : null, h("strong", { text: v }), e ? h("span", { text: e }) : null)));
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, x + 14 + r.width > innerWidth - 8 ? x - r.width - 14 : x + 14) + "px";
    tip.style.top = Math.max(8, y + 14 + r.height > innerHeight - 8 ? y - r.height - 14 : y + 14) + "px";
  }

  /* ---------- gráfico de líneas ----------
   * series: [{ n: nombre, v: [[día, valor]…], c: color, a: ancho, trazo, fin: rótulo, f: destacada, puntos, mudo }]
   */
  function lineas(donde, o) {
    donde.classList.add("graf"); donde.replaceChildren();
    const W = Math.max(260, Math.floor(donde.clientWidth)), H = o.alto || 260, est = W < 520;
    const d0 = o.desde || 0, r = 14 + 7.4 * Math.max(0, ...o.series.map((q) => (q.fin || "").length)), m = { t: o.hitos ? 24 : 12, r, b: 26, l: 44 };
    const vs = o.series.flatMap((q) => q.v.filter((p) => p[0] >= d0).map((p) => p[1])), lo = Math.min(...vs), hi = Math.max(...vs), am = hi - lo || hi * 0.1 || 1;
    let y0 = o.cero ? 0 : lo - am * 0.15; const y9 = hi + am * 0.06;
    const br = (y9 - y0) / 4, pot = 10 ** Math.floor(Math.log10(br)), k = br / pot, paso = (k <= 1 ? 1 : k <= 2 ? 2 : k <= 2.5 ? 2.5 : k <= 5 ? 5 : 10) * pot;
    y0 = Math.floor(y0 / paso) * paso; const y1 = Math.ceil(y9 / paso) * paso;
    const X = (d) => m.l + ((d - d0) / (HOY - d0)) * (W - m.l - m.r), Y = (v) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);
    const dec = [0, 1, 2, 3].find((q) => Math.abs(paso * 10 ** q - Math.round(paso * 10 ** q)) < 1e-6) || 0;
    const g = s("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": o.titulo });
    for (let v = y0; v <= y1 + 1e-9; v += paso) g.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), class: v === y0 ? "eje" : "rej" }), s("text", { x: m.l - 8, y: Y(v) + 4, "text-anchor": "end" }, fmt(v, dec)));
    for (let d = d0; d <= HOY; d++) if (D.fecha(d).getUTCDate() === 1 && !(est && mesDe(d) % 2 === 0)) g.append(s("text", { x: X(d), y: H - 7 }, MESES[mesDe(d)]));
    const cam = (v) => v.filter((p) => p[0] >= d0).map((p) => X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1));
    if (o.hueco) g.append(s("path", { d: "M" + cam(o.hueco[0]).join("L") + "L" + cam(o.hueco[1]).reverse().join("L") + "Z", fill: "var(--g-hueco, var(--fondo))" }));
    (o.hitos || []).forEach(([d, t, izq]) => { const x = X(d), a = izq || x + 8 + t.length * 6.6 > W; g.append(s("line", { x1: x, x2: x, y1: m.t - 8, y2: H - m.b, class: "hito" }), s("text", { x: x + (a ? -5 : 5), y: m.t - 11, "text-anchor": a ? "end" : "start" }, t)); });
    o.series.forEach((q) => {
      if (q.puntos) return q.v.forEach((p) => g.append(s("circle", { cx: X(p[0]), cy: Y(p[1]), r: 5, fill: q.c, stroke: "var(--papel)", "stroke-width": 2 })));
      g.append(s("path", { d: "M" + cam(q.v).join("L"), fill: "none", stroke: q.c, "stroke-width": q.a || 1.6, "stroke-dasharray": q.trazo ? "5 4" : null, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    });
    const f = o.series.filter((q) => q.fin).map((q) => ({ q, y: Y(q.v[q.v.length - 1][1]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < f.length; i++) f[i].y = Math.max(f[i].y, f[i - 1].y + 17);
    const so = f.length ? f[f.length - 1].y - (H - m.b) : 0; if (so > 0) f.forEach((x) => (x.y -= so));
    f.forEach(({ q, y }) => g.append(s("text", { x: W - m.r + 8, y: y + 4, class: "fin" + (q.f ? " f" : "") }, q.fin)));
    const gu = s("line", { y1: m.t, y2: H - m.b, class: "guia", visibility: "hidden" }), ca = s("rect", { x: m.l, y: 0, width: W - m.l - m.r, height: H - m.b, fill: "transparent" });
    ca.addEventListener("pointermove", (e) => {
      const d = Math.max(d0, Math.min(HOY, Math.round(d0 + ((e.clientX - g.getBoundingClientRect().left - m.l) / (W - m.l - m.r)) * (HOY - d0))));
      gu.setAttribute("x1", X(d)); gu.setAttribute("x2", X(d)); gu.setAttribute("visibility", "visible");
      mostrar(diaLargo(d), o.series.filter((q) => !q.mudo).map((q) => { let c = null; q.v.forEach((p) => { if (p[0] <= d) c = p; }); return c && [o.fmt(c[1]), q.n, q.f ? "#fff" : "#9a9aa2"]; }).filter(Boolean), e.clientX, e.clientY);
    });
    ca.addEventListener("pointerleave", () => { gu.setAttribute("visibility", "hidden"); ocultar(); });
    g.append(gu, ca); donde.append(g);
  }
  function chispa(v, w, al, color) {
    const lo = Math.min(...v), hi = Math.max(...v), a = hi - lo || 1, X = (i) => 2 + (i / (v.length - 1)) * (w - 7), Y = (x) => al - 3 - ((x - lo) / a) * (al - 6);
    const g = s("svg", { width: w, height: al, "aria-hidden": "true", style: "display:block" });
    g.append(s("path", { d: "M" + v.map((x, i) => X(i).toFixed(1) + " " + Y(x).toFixed(1)).join("L"), fill: "none", stroke: color || "var(--g2)", "stroke-width": 1.5, "stroke-linejoin": "round" }), s("circle", { cx: X(v.length - 1), cy: Y(v[v.length - 1]), r: 2.4, fill: "var(--g1)" }));
    return g;
  }

  /* ---------- mapa ---------- */
  function mapa(val, o) {
    const vs = Object.entries(val).filter((x) => x[1] != null).sort((a, b) => a[1] - b[1]);
    const co = [1, 2, 3, 4].map((i) => vs[Math.floor((vs.length * i) / 5)][1]), cl = (v) => co.filter((c) => v >= c).length;
    const mv = (k) => (D.CANARIAS.includes(k) || k === "b" ? "translate(205,-8)" : null);
    const g = s("svg", { viewBox: "214 30 510 494", role: "img", "aria-label": o.titulo });
    Object.entries(MAPA.p).forEach(([k, d]) => {
      const v = val[k], p = s("path", { d, transform: mv(k), class: "p", fill: v == null ? "var(--papel)" : o.rampa[cl(v)], style: v == null ? "stroke:var(--g2)" : null });
      p.addEventListener("pointermove", (e) => mostrar(D.PROVINCIAS[k], [v == null ? ["No aplica", "en Canarias rige el IGIC"] : [o.fmt(v), o.que]], e.clientX, e.clientY));
      p.addEventListener("pointerleave", ocultar);
      p.addEventListener("click", () => { ocultar(); o.al(k); });
      g.append(p);
    });
    g.append(s("path", { d: MAPA.borde, transform: mv("b"), class: "b" }));
    if (o.sel) g.append(s("path", { d: MAPA.p[o.sel], transform: mv(o.sel), class: "s1" }), s("path", { d: MAPA.p[o.sel], transform: mv(o.sel), class: "s2" }));
    return h("div", { class: "mapa" }, g, h("div", { class: "escala" }, [vs[0][1], ...co].map((v, i) => h("span", null, h("i", { style: "background:" + o.rampa[i] }), (i ? "desde " : "") + o.corto(v)))));
  }

  /* ---------- diálogo ---------- */
  function hoja(titulo, contenido, alCerrar) {
    const d = h("dialog", { class: "hoja", "aria-label": typeof titulo === "string" ? titulo : null, onclick: (e) => { if (e.target === d) d.close(); }, onclose: () => { d.remove(); if (alCerrar) alCerrar(); } });
    d.append(h("header", null, typeof titulo === "string" ? h("h2", { text: titulo }) : titulo, h("button", { class: "cerrar", type: "button", "aria-label": "Cerrar", text: "✕", onclick: () => d.close() })), h("div", null, contenido));
    document.body.append(d); d.showModal();
    d.append(tip); d.addEventListener("close", () => document.body.append(tip));
    return d;
  }

  /* ---------- barra común y «qué falta» ---------- */
  const PAG = [["consumidor", "Consumidor"], ["agricultor", "Agricultor"], ["supermercado", "Supermercado"], ["gobierno", "Gobierno"]];
  const FALTA = {
    consumidor: ["Algunas cadenas publican precios en su web, cada una con su formato. Muchas tiendas no los publican en ningún sitio.", "El precio diario de cada tienda, con el código del producto, la cantidad del envase y si está en oferta. Sin historial no se puede detectar una oferta falsa ni un envase que encoge.", "Una norma como la que obliga a las gasolineras a comunicar sus precios desde el año 2000 (artículo 5 del Real Decreto-ley 6/2000)."],
    agricultor: ["El precio en origen de muchos productos. España se lo comunica cada semana a la Comisión Europea, que lo publica en abierto.", "El precio de venta diario por provincia, para poner los dos lados juntos. En una segunda fase, el precio en cada eslabón de la cadena.", "El Observatorio de la Cadena Alimentaria, del Ministerio de Agricultura. La reforma de la Ley de la Cadena es el sitio natural."],
    supermercado: ["Las grandes cadenas ya siguen a sus rivales por su cuenta. Una cadena pequeña difícilmente puede permitírselo.", "Una fuente común, con los mismos datos para todos y el mismo código de producto en todas las cadenas.", "Cada cadena enviaría un fichero al día con los precios que ya tiene en su sistema. La norma puede empezar por las grandes y dejar fuera al pequeño comercio."],
    gobierno: ["El INE publica el IPC una vez al mes, a mediados del mes siguiente. El Observatorio de la Cadena Alimentaria se reúne cada trimestre.", "Los precios diarios de antes de la medida. Si una rebaja del IVA entra en vigor sin ellos, nadie podrá demostrar después cuánto llegó al consumidor.", "El Gobierno, con un artículo en la misma norma que rebaje el IVA o en la reforma de la Ley de la Cadena. Se puede empezar con un piloto de 50 productos básicos."],
  };
  function verFalta(p) {
    const f = FALTA[p];
    hoja("Hoy esto no se puede hacer. Esto es lo que falta", h("div", { class: "falta" },
      h("div", { class: "hueco" }, h("h3", { text: "Falta" }), h("p", { text: f[1] })), h("div", null, h("h3", { text: "Ya existe" }), h("p", { text: f[0] })), h("div", null, h("h3", { text: "Quién puede hacerlo posible" }), h("p", { text: f[2] })),
      h("details", null, h("summary", { text: "Cómo está hecha esta demostración" }), h("ul", null, [
        `Los precios son inventados. Los genera un programa para ${D.REFS.length} productos, ${D.CADENAS.length} cadenas y 50 provincias, entre el 1 de abril y el 15 de diciembre de 2027. No describen lo que hace ninguna cadena.`,
        "El precio de partida de cada producto se parece al de diciembre de 2026. El nivel de cada cadena sigue de forma aproximada el índice de la OCU de septiembre de 2026. El precio en origen parte de la serie real de 2026 de la Comisión Europea.",
        "La frecuencia de las ofertas en primeras marcas y su rebaja media se parecen a las que vimos en dos tiendas online el 30 de diciembre de 2026, en unos 800 productos.",
        "Son supuestos: la rebaja del IVA al 0 % el 1 de octubre de 2027 y cuánto llega a los precios, las ofertas falsas y los envases que encogen.",
        "La presencia de cada cadena por provincia es aproximada. No se incluyen Ceuta y Melilla. En Canarias no se aplica el IVA.",
        "Los iconos de las cadenas pertenecen a sus empresas y solo sirven para identificarlas. Ilustraciones de producto: Fluent Emoji, de Microsoft (MIT). Mapa: es-atlas, con datos del IGN (CC BY 4.0).",
      ].map((t) => h("li", { text: t }))))));
  }
  function barra(p) {
    const ir = h("select", { "aria-label": "Ver como", onchange: (e) => (location.href = e.target.value) }, PAG.map(([k, t]) => h("option", { value: k + ".html", text: t }))); ir.value = p + ".html";
    document.body.prepend(h("div", { class: "barra", role: "region", "aria-label": "Demostración" }, h("div", null, h("a", { href: "index.html" }, h("span", { class: "largo", text: "Precios abiertos" }), h("span", { class: "breve", text: "Inicio" })), h("nav", { "aria-label": "Herramientas" }, PAG.map(([k, t]) => h("a", { href: k + ".html", "aria-current": k === p ? "page" : null, text: t }))), ir,
      h("p", null, "Datos simulados", h("span", { text: ". Así se vería el 15 de diciembre de 2027" })), h("button", { type: "button", onclick: () => verFalta(p) }, "Qué falta", h("span", { class: "largo", text: " para que sea real" })))));
    document.body.append(tip);
  }
  let esp, an = innerWidth;
  const alCambiarAncho = (f) => addEventListener("resize", () => { if (innerWidth === an) return; an = innerWidth; clearTimeout(esp); esp = setTimeout(f, 150); });
  const serie = (f, paso) => { const v = []; for (let d = 0; d <= HOY; d += paso || 1) v.push([d, f(d)]); if (v[v.length - 1][0] !== HOY) v.push([HOY, f(HOY)]); return v; };

  return { D, HOY, UNI, LARGOS, MESES, $, media, sum, fmt, eur, pc, pct, dia, diaLargo, mesDe, min, plano, memo, h, s, logo, foto, tag, provincias, lista, leer, guardar, csv, mostrar, ocultar, lineas, chispa, mapa, hoja, barra, verFalta, alCambiarAncho, serie };
})();
