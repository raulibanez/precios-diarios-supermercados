(function () {
  "use strict";
  const { D, HOY, UNI, $, h, fmt, eur, pc, pct, foto, logo, media, min } = N;
  N.barra("agricultor");
  const PLU = { patata: "tus patatas", cebolla: "tus cebollas", tomate: "tus tomates", zanahoria: "tus zanahorias", naranja: "tus naranjas", manzana: "tus manzanas", platano: "tus plátanos", limon: "tus limones", pimiento: "tus pimientos", pepino: "tus pepinos", calabacin: "tus calabacines", champinon: "tus champiñones", pera: "tus peras", pollo: "tu pollo", pechuga: "tu pechuga de pollo", huevos: "tus huevos", leche: "tu leche", aove: "tu aceite" };
  const FASE = { agricultor: "Precio medio al productor", envasado: "Precio medio a la salida de la central de envasado", matadero: "Precio medio a la salida del matadero", almazara: "Precio medio a la salida de la almazara" };
  const COSA = { kg: "kilos", l: "litros", docena: "docenas" }, UNA = { kg: "kilo", l: "litro", docena: "docena" };
  const S = Object.assign({ id: "tomate", prov: "47", cant: 5000, ofertas: {} }, N.leer("campo", {}));
  const guardar = () => N.guardar("campo", S);
  const ids = Object.keys(D.ORIGEN), O = (id) => D.ORIGEN[id].dias, R = (id) => D.ref[id + ":p"], corto = (id) => D.ORIGEN[id].nombre.replace(" golden", "").replace(" conferencia", "").replace(" de Canarias", "").replace(" virgen extra", "").replace(" entera", "").replace(" entero", "");
  const sinIva = (id, d) => N.memo("t" + id + d, () => D.precioMedio(R(id), null, d) / (1 + D.ivaDe(R(id), d)));
  const num = (t) => parseFloat(String(t).replace(/\.(?=\d{3})/g, "").replace(",", "."));
  const flecha = (x) => (Math.abs(x) < 0.005 ? h("span", { text: "igual" }) : h("span", { class: x > 0 ? "sb" : "bj", text: (x > 0 ? "▲ " : "▼ ") + pc(x) }));
  const oferta = () => (S.ofertas[S.id] == null ? Math.round(O(S.id)[HOY] * 92) / 100 : S.ofertas[S.id]);

  const lonja = h("div", { class: "lonja", role: "group", "aria-label": "Elige tu producto" }), sitio = h("main", { class: "cuerpo" });
  $("#app").append(h("header", { class: "cab" }, h("div", null, h("h1", { text: "Precio en origen" }), h("p", { text: "Precio de esta semana y cambio en un mes. Pulsa tu producto." })), lonja), sitio);

  function resultado() {
    const id = S.id, o = O(id), u = R(id).unidad, ref = o[HOY], v = oferta(), dif = v - ref, t = Math.abs(dif) * S.cant, x = dif / ref, vs = o.slice(HOY - 90), lo = Math.min(...vs, v) * 0.96, hi = Math.max(...vs, v) * 1.04, X = (q) => ((q - lo) / (hi - lo)) * 100, lim = (q) => Math.max(16, Math.min(84, q));
    const ok = v > 0 && S.cant > 0;
    if (!ok) return [h("div", { class: "dictamen" }, h("p", { text: "Escribe el precio que te ofrecen y la cantidad." }))];
    const igual = Math.abs(x) < 0.015;
    return [h("div", { class: "dictamen", role: "status" }, h("strong", { class: igual ? "" : dif < 0 ? "malo" : "bueno", text: igual ? "Está en precio" : dif < 0 ? "Pierdes " + eur(t, 0) : "Ganas " + eur(t, 0) + " más" }), h("p", { text: igual ? "Te ofrecen lo mismo que la media de esta semana." : `Te ofrecen un ${pc(x)} ${dif < 0 ? "menos" : "más"} que la media, en ${fmt(S.cant, 0)} ${COSA[u]}.` })),
      h("div", { class: "regleta", "aria-hidden": "true" }, h("div", { class: "via" }), h("div", { class: "m", style: `left:${X(ref)}%` }), h("div", { class: "m o", style: `left:${X(v)}%` }), h("span", { class: "a", style: `left:${lim(X(v))}%`, text: "Tu oferta " + fmt(v) }), h("span", { class: "z", style: `left:${lim(X(ref))}%`, text: "Media " + fmt(ref) }))];
  }

  function hojaNegociar() {
    const id = S.id, o = O(id), r = R(id), u = UNI[r.unidad], v = oferta(), t = sinIva(id, HOY), mejores = D.codigos.map((k) => [k, D.precioMedio(r, k, HOY)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const fila = (a, b) => h("tr", null, h("td", { text: a }), h("td", { text: b }));
    document.body.classList.add("negociar");
    N.hoja("Hoja para negociar: " + min(D.ORIGEN[id].nombre), h("div", { class: "papel" }, h("p", { text: "Datos simulados. 15 de diciembre de 2027." }),
      h("h3", { text: "La oferta" }), h("table", null, fila("Precio ofrecido", fmt(v) + " " + u), fila("Cantidad", fmt(S.cant, 0) + " " + COSA[r.unidad]), fila("Total", eur(v * S.cant, 0))),
      h("h3", { text: "El mercado" }), h("table", null, fila("Media de esta semana", fmt(o[HOY]) + " " + u), fila("Hace un mes", fmt(o[HOY - 30]) + " " + u), fila("Lo más alto desde abril", fmt(Math.max(...o)) + " " + u), fila("Precio en tienda, sin IVA", fmt(t) + " " + u)),
      h("h3", { text: "La diferencia" }), h("table", null, fila("Frente a la media de esta semana", (v < o[HOY] ? "−" : "+") + eur(Math.abs(v - o[HOY]) * S.cant, 0)), fila("De cada euro en la tienda, llegarían aquí", Math.round((v / t) * 100) + " céntimos"), fila("Donde más caro se vende", mejores.map((m) => D.PROVINCIAS[m[0]]).join(", "))),
      h("p", { class: "fin", text: FASE[D.ORIGEN[id].fase] + ". La diferencia con la tienda incluye envasado, transporte, mermas, local, personal y márgenes." }), h("button", { type: "button", text: "Imprimir o guardar en PDF", onclick: () => print() })), () => document.body.classList.remove("negociar"));
  }

  function pintar() {
    lonja.replaceChildren(...ids.slice().sort((a, b) => corto(a).localeCompare(corto(b), "es")).map((k) => { const x = O(k)[HOY] / O(k)[HOY - 30] - 1; return h("button", { type: "button", "aria-pressed": String(k === S.id), onclick: () => { S.id = k; guardar(); pintar(); } }, foto(k, 38), h("span", { text: corto(k) }), h("b", null, fmt(O(k)[HOY]), h("i", { class: Math.abs(x) < 0.005 ? "" : x > 0 ? "s" : "b", text: Math.abs(x) < 0.005 ? "=" : (x > 0 ? "▲" : "▼") + pc(x).replace(/\s/g, "") }))); }));
    const id = S.id, o = O(id), r = R(id), u = UNI[r.unidad], t = sinIva(id, HOY), cts = Math.round((o[HOY] / t) * 100), G = h("div"), G2 = h("div"), res = h("div");
    const act = () => { res.replaceChildren(...resultado()); guardar(); };
    const campo = (rot, val, uni, al) => h("label", null, h("span", { text: rot }), h("span", { class: "mete", style: "display:flex;color:var(--tinta);margin:0" }, h("input", { type: "text", inputmode: "decimal", value: val, onfocus: (e) => e.target.select(), oninput: (e) => { al(num(e.target.value)); act(); } }), h("small", { text: uni })));
    const arriba = h("section", { class: "arriba" }, h("div", { class: "hoy" }, h("h2", { text: FASE[D.ORIGEN[id].fase] }), h("div", { class: "cifra" }, fmt(o[HOY]), h("small", { text: u })), h("div", { class: "cambios" }, [["en una semana", 7], ["en un mes", 30], ["desde abril", HOY]].map(([q, d]) => h("span", null, flecha(o[HOY] / o[HOY - d] - 1), " " + q))), G),
      h("div", { class: "trato" }, h("h2", { text: "¿Cuánto te ofrecen?" }), h("div", { class: "entradas" }, campo("Precio", fmt(oferta()), u, (v) => { S.ofertas[id] = v; }), campo("Cantidad", fmt(S.cant, 0), COSA[r.unidad], (v) => { S.cant = v; })), res, h("button", { type: "button", text: "Preparar la hoja para negociar", onclick: hojaNegociar })));
    act();

    const ps = D.enProvincia[S.prov].map((c) => ({ c, p: D.precio(r, c, S.prov, HOY) / r.contenido })).sort((a, b) => b.p - a.p);
    const val = {}; D.codigos.forEach((v) => (val[v] = D.precioMedio(r, v, HOY)));
    const ms = [...new Set(o.map((_, d) => N.mesDe(d)))].map((m) => ({ m, p: media(o.filter((_, d) => N.mesDe(d) === m)) })), top = Math.max(...ms.map((x) => x.p));
    const elige = () => h("label", { class: "elige" }, "Provincia", N.lista("prov", N.provincias(), S.prov, (v) => { S.prov = v; guardar(); const y = scrollY; pintar(); scrollTo(0, y); }));
    sitio.replaceChildren(arriba,
      h("section", { class: "bloque dos" }, h("div", null, h("h2", { text: `De cada euro en la tienda, ${cts} céntimos llegan ${D.ORIGEN[id].fase === "agricultor" ? "al productor" : "al origen"}` }), h("div", { class: "euro" }, h("div", { style: `width:${cts}%`, text: cts }), h("div", { text: 100 - cts })), h("p", { class: "sub", text: "El resto paga envasado, transporte, mermas, local, personal y márgenes. Precio de tienda sin IVA." }), h("div", { class: "blanco" }, G2)),
        h("div", null, h("h2", { text: "Cuándo se ha pagado mejor" }), h("p", { class: "sub", text: `Media de cada mes en ${u}. El mejor fue ${N.LARGOS[ms.find((x) => x.p === top).m]}.` }), h("div", { class: "blanco" }, h("div", { class: "meses" }, ms.map((x) => h("div", { class: x.p === top ? "mejor" : "" }, h("b", { text: fmt(x.p) }), h("i", { style: `height:${(x.p / top) * 68}%` }), N.MESES[x.m])))))),
      h("section", { class: "bloque dos" }, h("div", null, h("h2", { text: `A cuánto se venden ${PLU[id]} en ${D.PROVINCIAS[S.prov]}`.replace("se venden tu ", "se vende tu ") }), elige(), h("ul", { class: "tienda blanco" }, ps.map((x) => h("li", null, logo(x.c), h("span", { text: x.c.nombre }), h("b", { text: fmt(x.p) }), h("small", { text: `${fmt(x.p / o[HOY], 1)} veces` })))), h("p", { class: "sub", text: "Precio con IVA por " + UNA[r.unidad] + ", y cuántas veces es el precio en origen." })),
        h("div", null, h("h2", { text: "Dónde se vende más caro" }), h("p", { class: "sub", text: "Útil si vendes directamente o a través de tu cooperativa. Pulsa una provincia." }), h("div", { class: "blanco" }, N.mapa(val, { titulo: "Precio en tienda por provincia", sel: S.prov, rampa: ["#e3e9d3", "#bfcba0", "#93a56a", "#64783a", "#33431b"], que: "en tienda", fmt: (x) => fmt(x) + " " + u, corto: (x) => fmt(x), al: (k) => { S.prov = k; guardar(); const y = scrollY; pintar(); scrollTo(0, y); } })))));
    N.lineas(G, { titulo: "Precio en origen", alto: 230, fmt: (x) => fmt(x) + " " + u, series: [{ n: "en origen", v: N.serie((d) => o[d]), c: "var(--marca)", a: 3, f: true }] });
    const c = N.serie((d) => o[d]), ti = N.serie((d) => sinIva(id, d));
    N.lineas(G2, { titulo: "Origen y tienda", alto: 230, cero: true, hueco: [ti, c], fmt: (x) => fmt(x) + " " + u, series: [{ n: "tienda, sin IVA", v: ti, c: "var(--g2)", a: 2.5, fin: "Tienda" }, { n: "origen", v: c, c: "var(--marca)", a: 3, fin: "Origen", f: true }] });
    centrar();
  }
  const centrar = () => { const b = $('[aria-pressed="true"]', lonja); if (b) lonja.scrollLeft += b.getBoundingClientRect().left - lonja.getBoundingClientRect().left - 60; };
  pintar(); if (document.fonts) document.fonts.ready.then(centrar); N.alCambiarAncho(pintar);
})();
