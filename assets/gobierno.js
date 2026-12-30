(function () {
  "use strict";
  const { D, HOY, $, h, fmt, eur, pc, pct, media, sum, min, lista, memo } = N, IVA = D.DIA_IVA;
  N.barra("gobierno");
  const AFE = D.CATEGORIAS.filter((c) => D.REFS.some((r) => r.cat === c && r.medida)), PEN = D.codigos.filter((v) => !D.CANARIAS.includes(v));
  const E = { iva: 0, llega: 76, cats: new Set(AFE), hogar: "familia" }, T = { m: "cesta", prov: "47", orden: "v" }, I = { prov: "" };
  let vista = "situacion", primera = true;

  /* ---------- medidas ---------- */
  const cesta = (v, d) => memo("k" + v + "|" + d, () => { const cs = v ? D.enProvincia[v] : D.CADENAS; return sum(D.COMPRAS.familia.items, (i) => i.n * media(cs.map((c) => D.precio(D.refDe(i.id, "p"), c, v || null, d)))); });
  const indice = (cat, d) => memo("x" + cat + "|" + d, () => media(D.REFS.filter((r) => !cat || r.cat === cat).map((r) => media(D.CADENAS.map((c) => (D.precio(r, c, null, d) / D.contenido(r, d)) / (D.precio(r, c, null, 0) / r.contenido))))));
  const llega = (cat, v) => memo("l" + cat + "|" + v, () => media((cat ? [cat] : AFE).map((c) => media((v ? D.enProvincia[v] : D.CADENAS).map((x) => D.traslado(c, v || null, x, HOY))))));
  const precios = (rs, modo) => { const v = []; const f = (d) => media(rs.map((r) => media(D.CADENAS.map((c) => D.precio(r, c, null, d, modo) / D.precio(r, c, null, IVA - 1, 0))))) * 100; for (let d = modo == null ? 120 : IVA; d <= HOY; d += 3) v.push([d, f(d)]); if (v[v.length - 1][0] !== HOY) v.push([HOY, f(HOY)]); return v; };
  const mueve = () => memo("mv", () => D.REFS.filter((r) => r.tipo === "p").map((r) => ({ r, x: D.precioMedio(r, null, HOY) / D.precioMedio(r, null, HOY - 30) - 1 })).sort((a, b) => a.x - b.x));
  const tabla = (cab, filas) => h("table", { class: "t" }, h("thead", null, h("tr", null, cab.map((c) => h("th", { scope: "col", text: c })))), h("tbody", null, filas));
  const tr = (cs, a) => h("tr", a || null, cs.map((c) => h("td", null, c)));
  const b = (t) => h("b", { text: t });

  const mov = (x) => (Math.abs(x) < 0.0005 ? "no ha cambiado" : `ha ${x < 0 ? "bajado" : "subido"} un ${pc(x, 1)}`);

  /* ---------- situación ---------- */
  function vSit() {
    const k = cesta("", HOY), k0 = cesta("", 0), km = cesta("", HOY - 30), G = h("div"), mv = mueve(), baj = k < k0;
    setTimeout(() => N.lineas(G, { titulo: "Coste mensual de la compra de una familia", alto: 330, fmt: (x) => eur(x), hitos: [[IVA, "IVA al 0 %"]], series: [{ n: "compra de un mes", c: "var(--marca)", a: 3, f: true, fin: eur(k, 0), v: N.serie((d) => cesta("", d), 3) }] }));
    const lado = (t, xs) => h("div", null, h("h3", { text: t }), tabla(["Producto", "En un mes"], xs.map((m) => tr([m.r.nombre, b(pct(m.x, 1))]))));
    return [h("h2", { text: `La compra de una familia cuesta ${fmt(k, 0)} € al mes, un ${pc(k / k0 - 1, 1)} ${baj ? "menos" : "más"} que en abril` }), h("p", { class: "entr", text: `En los últimos 30 días ${mov(k / km - 1)}. Precios de hoy de ${D.CADENAS.length} cadenas en 50 provincias.` }),
      h("div", { class: "f" }, h("div", null, h("h3", { text: "Coste mensual de la compra" }), h("p", { class: "sub", text: "Pareja con dos hijos, marca propia, media de todas las cadenas." }), G), h("div", null, h("h3", { text: "Por secciones" }), tabla(["Sección", "En un mes", "Desde abril"], D.CATEGORIAS.map((c) => tr([c, pct(indice(c, HOY) / indice(c, HOY - 30) - 1, 1), b(pct(indice(c, HOY) - 1, 1))]))))),
      h("div", { class: "f par" }, lado("Lo que más sube", mv.slice(-6).reverse()), lado("Lo que más baja", mv.slice(0, 6)))];
  }

  /* ---------- evaluar una medida ---------- */
  function calcula() {
    const f = D.COMPRAS[E.hogar], o = { gasto: 0, hacienda: 0, hogar: 0 };
    f.items.forEach((i) => { const r = D.refDe(i.id, "p"), p = media(D.CADENAS.map((c) => D.precio(r, c, null, HOY, 0))), g = i.n * p; o.gasto += g; if (r.medida && E.cats.has(r.cat) && r.iva > E.iva / 100) { const x = g * (1 - (1 + E.iva / 100) / (1 + r.iva)); o.hacienda += x; o.hogar += (x * E.llega) / 100; } });
    return o;
  }
  function vEva() {
    if (primera) { E.llega = Math.round(llega("", "") * 100); primera = false; }
    const res = h("div", { class: "res", "aria-live": "polite" }), G = h("div"), rs = D.REFS.filter((r) => r.medida), real = llega("", ""), lv = h("output", { class: "v" });
    const act = () => {
      const o = calcula(), q = o.hacienda ? (o.hogar / o.hacienda) * 100 : 0; lv.textContent = E.llega + "\u00a0%";
      if (!o.hacienda) return res.replaceChildren(h("h3", { text: "Esta medida no cambia nada" }), h("p", { class: "sub", text: "Elige al menos una sección y un tipo por debajo del actual." }));
      res.replaceChildren(h("h3", { text: "Lo que ahorra cada hogar al año" }), h("div", { class: "gran", text: eur(o.hogar * 12, 0) }), h("p", { class: "sub", text: `${eur(o.hogar)} al mes, un ${pc(o.hogar / o.gasto, 1)} de su compra de ${eur(o.gasto, 0)}.` }),
        h("h3", { style: "margin-top:30px", text: "De cada 100 € que deja de ingresar Hacienda" }), h("div", { class: "reparto" }, h("div", { style: `width:${q}%`, text: fmt(q, 0) + " €" }), h("div", { style: `width:${100 - q}%`, text: 100 - q >= 9 ? fmt(100 - q, 0) + " €" : "" })), h("div", { class: "dosc" }, h("span", { text: "Llegan al consumidor" }), h("span", { text: "Se quedan por el camino" })),
        tabla(["Por cada millón de hogares como este", "Al año"], [tr(["Hacienda deja de ingresar", b(fmt(o.hacienda * 12, 0) + " millones de €")]), tr(["Los hogares ahorran", b(fmt(o.hogar * 12, 0) + " millones de €")]), tr(["No llega al consumidor", b(fmt((o.hacienda - o.hogar) * 12, 0) + " millones de €")])]));
    };
    const seg = h("div", { class: "seg" }, [0, 2, 4, 5].map((v) => h("label", null, h("input", { type: "radio", name: "iva", checked: E.iva === v, onchange: () => { E.iva = v; act(); } }), h("span", { text: v + " %" }))));
    const ran = h("input", { type: "range", id: "ll", min: 0, max: 100, value: E.llega, oninput: (e) => { E.llega = +e.target.value; act(); } });
    const mand = h("form", { class: "mandos", onsubmit: (e) => e.preventDefault() }, h("fieldset", null, h("legend", { text: "Nuevo tipo de IVA" }), seg), h("fieldset", { class: "chk" }, h("legend", { text: "Secciones" }), AFE.map((c) => h("label", null, h("input", { type: "checkbox", checked: E.cats.has(c), onchange: (e) => { E.cats[e.target.checked ? "add" : "delete"](c); act(); } }), c, h("span", { text: "antes " + [...new Set(rs.filter((r) => r.cat === c).map((r) => Math.round(r.iva * 100)))].sort((x, y) => x - y).join(" y ") + " %" })))),
      h("div", null, lv, h("label", { class: "g", for: "ll", text: "Cuánto llega al precio" }), ran, h("p", { class: "sub", text: `En la rebaja de octubre llegó el ${Math.round(real * 100)} %.` })), h("div", null, h("label", { class: "g", for: "ho", text: "Hogar" }), lista("ho", Object.entries(D.COMPRAS).map(([k, c]) => [k, c.nombre]), E.hogar, (v) => { E.hogar = v; act(); })));
    act();
    const a = precios(rs), s0 = precios(rs, 0), s1 = precios(rs, 1), u = (x) => x[x.length - 1][1], est = innerWidth < 700;
    setTimeout(() => N.lineas(G, { titulo: "Precio con la rebaja, sin ella y con traslado completo", alto: 340, fmt: (x) => fmt(x, 1), desde: 120, hitos: [[IVA, "IVA al 0 %"]], hueco: [a.filter((p) => p[0] >= IVA), s1.filter((p) => a.some((q) => q[0] === p[0]))], series: [{ n: "sin la rebaja", v: s0, c: "var(--g2)", a: 2, trazo: true, fin: est ? "Sin rebaja" : "Sin la rebaja" }, { n: "precio real", v: a, c: "var(--marca)", a: 3, f: true, fin: est ? "Real" : "Lo que pasó" }, { n: "si llegara entera", v: s1, c: "var(--g2)", a: 2, fin: est ? "Entera" : "Si llegara entera" }] }));
    return [h("h2", { text: "Cuánto de una rebaja del IVA llega al consumidor" }), h("p", { class: "entr", text: "Cambia la medida y mira el efecto. Debajo tienes lo que pasó con la rebaja de octubre, también simulada." }), h("div", { class: "eva" }, mand, res),
      h("div", { class: "f" }, h("div", null, h("h3", { text: `En octubre llegaron ${Math.round(real * 100)} de cada 100 €` }), h("p", { class: "sub", text: "Precio de los productos afectados. 100 es el día anterior a la rebaja." }), G), h("div", null, h("h3", { text: "Por secciones" }), tabla(["Sección", "Llegó"], AFE.map((c) => [c, llega(c, "")]).sort((x, y) => y[1] - x[1]).map(([c, x]) => tr([c, h("span", { style: "white-space:nowrap" }, h("i", { class: "barrita", style: `width:${x * 110}px` }), b(pc(x)))]))), h("p", { class: "sub", style: "margin-top:12px", text: "Lo que no llega puede deberse a costes, existencias o márgenes. El dato indica dónde mirar, no quién tiene la culpa." })))];
  }

  /* ---------- territorio ---------- */
  const MET = {
    cesta: ["Coste de la compra", (v) => cesta(v, HOY), (x) => eur(x, 0), "al mes", "La compra mensual de una pareja con dos hijos."],
    sube: ["Cambio desde abril", (v) => cesta(v, HOY) / cesta(v, 0) - 1, (x) => pct(x, 1), "desde abril", "Cuánto ha cambiado la misma compra desde el 1 de abril."],
    iva: ["Rebaja del IVA que llegó", (v) => (D.CANARIAS.includes(v) ? null : llega("", v)), (x) => pc(x), "de la rebaja", "Qué parte de la rebaja de octubre llegó al precio. En Canarias no se aplica el IVA."],
    dif: ["Ahorro posible comparando", (v) => { const t = D.enProvincia[v].map((c) => sum(D.COMPRAS.familia.items, (i) => i.n * D.precio(D.refDe(i.id, "p"), c, v, HOY))); return media(t) - Math.min(...t); }, (x) => eur(x, 0), "al mes", "Diferencia entre la cadena más barata y la media de cada provincia."],
  };
  function vTer() {
    const [t, f, fm, que, ex] = MET[T.m], val = memo("t" + T.m, () => { const o = {}; D.codigos.forEach((v) => (o[v] = f(v))); return o; }), ps = D.codigos.filter((v) => val[v] != null).sort((x, y) => val[y] - val[x]), p = T.prov, al = (k) => { T.prov = k; const q = $(".alta"), y = q.scrollTop; pintar(); const z = $(".alta"); z.scrollTop = y; const s = $('[aria-selected="true"]', z); if (s && (s.offsetTop < y || s.offsetTop > y + 460)) z.scrollTop = s.offsetTop - 200; };
    const nac = media(ps.map((v) => val[v]));
    return [h("h2", { text: { cesta: `La misma compra cuesta ${fmt(val[ps[0]] - val[ps[ps.length - 1]], 0)} € más en ${D.PROVINCIAS[ps[0]]} que en ${D.PROVINCIAS[ps[ps.length - 1]]}`, sube: `Los precios ${val[ps[0]] > 0 ? "suben más" : "bajan menos"} en ${D.PROVINCIAS[ps[0]]}`, iva: `Donde menos llegó la rebaja fue en ${D.PROVINCIAS[ps[ps.length - 1]]}`, dif: `Comparar ahorra más en ${D.PROVINCIAS[ps[0]]}` }[T.m] }),
      h("div", { class: "sel" }, h("label", null, "Qué quieres ver", lista("me", Object.entries(MET).map(([k, m]) => [k, m[0]]), T.m, (v) => { T.m = v; pintar(); })), h("label", null, "Provincia", lista("pp", N.provincias(), p, al))), h("p", { class: "sub", style: "margin-top:10px", text: ex }),
      h("div", { class: "terr" }, N.mapa(val, { titulo: t + " por provincia", sel: p, rampa: ["#dbe4f5", "#afc3e8", "#7698d3", "#3f67b1", "#1a3a7a"], que, fmt: fm, corto: fm, al }), h("div", null, h("div", { class: "prov" }, h("h3", { text: D.PROVINCIAS[p] }), h("dl", null, Object.values(MET).map((m) => { const x = m[1](p); return [h("dt", { text: m[0] }), h("dd", { text: x == null ? "No aplica" : m[2](x) })]; }), h("dt", { text: "Cadenas con tienda" }), h("dd", { text: D.enProvincia[p].length }))), h("h3", { text: "Todas las provincias" }), h("div", { class: "alta", tabindex: 0, "aria-label": "Tabla de provincias" }, tabla([t, "", "Frente a la media"], ps.map((v, i) => tr([h("button", { type: "button", text: i + 1 + ". " + D.PROVINCIAS[v], onclick: () => al(v) }), b(fm(val[v])), T.m === "cesta" || T.m === "dif" ? (val[v] >= nac ? "+" : "−") + eur(Math.abs(val[v] - nac), 1) : (val[v] >= nac ? "+" : "−") + fmt(Math.abs(val[v] - nac) * 100, 1) + " puntos"], { "aria-selected": String(v === p) })))), h("button", { class: "bot", style: "margin-top:16px", type: "button", text: "Descargar CSV", onclick: () => N.csv("provincias.csv", [["Provincia", ...Object.values(MET).map((m) => m[0])], ...D.codigos.map((v) => [D.PROVINCIAS[v], ...Object.values(MET).map((m) => { const x = m[1](v); return x == null ? "No aplica" : x; })])]) })))];
  }

  /* ---------- informe ---------- */
  function vInf() {
    const v = I.prov, donde = v ? D.PROVINCIAS[v] : "España", k = cesta(v, HOY), k0 = cesta(v, 0), km = cesta(v, HOY - 30), mv = mueve(), iva = v && D.CANARIAS.includes(v) ? null : llega("", v);
    const nota = h("article", { class: "folio" }, h("div", { class: "sello", text: "Datos simulados" }), h("h2", { text: "Precios de la compra en " + donde }), h("p", { class: "meta", text: "Nota del 15 de diciembre de 2027" }),
      h("p", { text: `La compra mensual de una pareja con dos hijos cuesta ${eur(k)}. En un mes ${mov(k / km - 1)}. Desde abril ${mov(k / k0 - 1)}.` + (v ? ` Es ${eur(Math.abs(k - cesta("", HOY)))} ${k > cesta("", HOY) ? "más" : "menos"} que la media nacional.` : "") }),
      h("p", { style: "margin-top:10px", text: iva == null ? "En Canarias rige el IGIC, así que la rebaja del IVA de octubre no se aplica." : `De cada 100 € de la rebaja del IVA de octubre han llegado al consumidor ${Math.round(iva * 100)}.` }),
      h("h3", { text: "Secciones, media nacional" }), tabla(["Sección", "En un mes", "Desde abril", "Rebaja que llegó"], D.CATEGORIAS.map((c) => tr([c, pct(indice(c, HOY) / indice(c, HOY - 30) - 1, 1), pct(indice(c, HOY) - 1, 1), iva == null || !AFE.includes(c) ? "No aplica" : pc(llega(c, v))]))),
      h("h3", { text: "Productos que conviene vigilar" }), h("p", { text: "Suben más en el último mes: " + mv.slice(-4).reverse().map((m) => `${min(m.r.nombre)} (${pct(m.x, 1)})`).join(", ") + "." }), h("p", { text: "Bajan más: " + mv.slice(0, 4).map((m) => `${min(m.r.nombre)} (${pct(m.x, 1)})`).join(", ") + "." }),
      h("p", { class: "pief", text: `Precios simulados de ${D.REFS.length} productos en ${v ? D.enProvincia[v].length : D.CADENAS.length} cadenas. No describen precios reales ni la conducta de ninguna empresa.` }));
    return [h("h2", { text: "La nota del día, lista para imprimir" }), h("div", { class: "sel" }, h("label", null, "Ámbito", lista("am", [["", "España"], ...N.provincias()], v, (x) => { I.prov = x; pintar(); })), h("button", { class: "bot lleno", type: "button", text: "Imprimir o guardar en PDF", onclick: () => print() }), h("button", { class: "bot", type: "button", text: "Descargar CSV", onclick: () => N.csv("secciones.csv", [["Sección", "En un mes %", "Desde abril %"], ...D.CATEGORIAS.map((c) => [c, (indice(c, HOY) / indice(c, HOY - 30) - 1) * 100, (indice(c, HOY) - 1) * 100])]) })), h("div", { class: "mesa-inf" }, nota)];
  }

  /* ---------- ponerlo en marcha ---------- */
  function vMar() {
    const li = (a, t, p) => h("li", null, h("b", { text: a }), h("div", null, h("h3", { text: t }), h("p", { text: p })));
    return [h("h2", { text: "España ya lo hace con la gasolina" }), h("p", { class: "entr", text: "Desde el año 2000, las gasolineras comunican sus precios por obligación legal (artículo 5 del Real Decreto-ley 6/2000). Cualquiera puede consultarlos gratis. Con la compra se puede hacer lo mismo." }),
      h("ol", { class: "pasos" }, li("Primero", "Un artículo en una norma que ya se vaya a tramitar", "Puede ir en la misma norma que rebaje el IVA de los alimentos o en la reforma de la Ley de la Cadena. Obliga a las grandes cadenas a comunicar sus precios de venta cada día. El pequeño comercio queda fuera."), li("Después", "Un piloto con 50 productos básicos", "Cada cadena envía un fichero al día con código de producto, tienda, precio, cantidad del envase y si está en oferta. Son datos que ya tiene en su sistema de caja."), li("Antes de la rebaja", "Empezar a guardar precios", "Para medir una rebaja hacen falta los precios de antes. Si se empieza a la vez, la medida no se podrá evaluar."), li("Al final", "Datos abiertos para todos", "El Observatorio de la Cadena Alimentaria los publica en un formato que cualquiera pueda usar: consumidores, agricultores, cadenas, investigadores y prensa.")),
      h("div", { class: "aviso" }, h("h3", { text: "El riesgo que hay que vigilar" }), h("p", null, "Publicar precios también puede ayudar a las empresas a no competir. En Chile, publicar los de las gasolineras subió los márgenes un 9 % de media, sobre todo donde la gente comparaba poco. En Israel, publicar los de los supermercados bajó los precios entre un 4 y un 5 %. La diferencia está en que la gente los use. Por eso conviene medir el efecto desde el piloto y contar con la CNMC."), h("p", null, h("a", { href: "https://www.aeaweb.org/articles?id=10.1257%2Fmic.20170110", target: "_blank", rel: "noopener", text: "Estudio de Chile" }), " y ", h("a", { href: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3046703", target: "_blank", rel: "noopener", text: "estudio de Israel" })))];
  }

  const V = [["situacion", "Situación", vSit], ["evaluar", "Evaluar una medida", vEva], ["territorio", "Territorio", vTer], ["informe", "Informe", vInf], ["marcha", "Ponerlo en marcha", vMar]], nav = h("nav", { "aria-label": "Secciones" }), sitio = h("main");
  $("#app").append(h("header", { class: "cab" }, h("div", null, h("h1", { text: "Observatorio de precios abiertos" }), nav)), sitio);
  function pintar() {
    document.body.classList.toggle("informe", vista === "informe");
    nav.replaceChildren(...V.map(([k, t]) => h("button", { type: "button", "aria-current": vista === k ? "page" : null, text: t, onclick: () => { vista = k; pintar(); scrollTo(0, 0); } })));
    const a = $("[aria-current]", nav); nav.scrollLeft += a.getBoundingClientRect().left - nav.getBoundingClientRect().left - 16;
    sitio.replaceChildren(...V.find((x) => x[0] === vista)[2]());
  }
  if (V.some((x) => x[0] === location.hash.slice(1))) vista = location.hash.slice(1);
  pintar(); N.alCambiarAncho(pintar);
})();
