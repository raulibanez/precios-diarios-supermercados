(function () {
  "use strict";
  const { D, HOY, UNI, $, h, fmt, eur, pc, pct, logo, foto, media, plano, lista } = N;
  N.barra("supermercado");
  const S = Object.assign({ yo: "gadis", prov: "47", plan: {} }, N.leer("cadena", {}));
  const F = { q: "", cat: "", tipo: "", ver: "", orden: "ind", sen: -1 };
  let vista = "precios", sel = null, rival = "";
  const guardar = () => N.guardar("cadena", S);
  const clave = (id) => S.yo + S.prov + id, enPlan = (id) => S.plan[clave(id)];
  const suya = () => D.enProvincia[S.prov], yo = () => suya().find((c) => c.id === S.yo), rivales = () => suya().filter((c) => c.id !== S.yo);
  const P = (r, c, d) => D.precio(r, c, S.prov, d == null ? HOY : d);
  const envase = (r) => (r.envase + (D.ref[r.base + ":m"] ? (r.tipo === "m" ? ", primera marca" : ", marca propia") : "")).replace(/(\d) /g, "$1\u00a0");
  const ord = (n) => n + ".º";

  function datos(r, mio) {
    const rv = rivales(), ps = rv.map((c) => ({ c, p: P(r, c) })).sort((a, b) => a.p - b.p), p = mio || P(r, yo()), m = media(ps.map((x) => x.p));
    return { r, p, ps, m, ind: p / m - 1, puesto: ps.filter((x) => x.p < p - 1e-9).length + 1, min: ps[0], tot: ps.length + 1 };
  }
  const todo = () => N.memo("d" + S.yo + S.prov, () => D.REFS.map((r) => { const x = datos(r), a = media(rivales().map((c) => P(r, c, HOY - 7))); x.sem = x.m / a - 1; x.his = []; for (let d = HOY - 60; d <= HOY; d += 4) x.his.push(media(rivales().map((c) => P(r, c, d)))); return x; }));
  const indice = (con) => media(todo().map((x) => (con && enPlan(x.r.id) ? enPlan(x.r.id) : x.p) / x.m)) * 100;
  const planes = () => todo().filter((x) => enPlan(x.r.id));
  const cambios = () => N.memo("c" + S.yo + S.prov, () => { const v = []; D.REFS.forEach((r) => rivales().forEach((c) => { const a = P(r, c, HOY - 7), b = P(r, c); if (Math.abs(b / a - 1) > 0.03) v.push({ r, c, a, b, x: b / a - 1 }); })); return v.sort((a, b) => Math.abs(b.x) - Math.abs(a.x)); });
  const desv = (x) => h("span", { class: "desv " + (x > 0.005 ? "caro" : x < -0.005 ? "barato" : "") }, h("i", { class: x > 0 ? "mas" : "menos", style: `--w:${Math.min(50, Math.abs(x) * 250)}%;--c:${x > 0 ? "var(--caro)" : "var(--barato)"}` }), h("b", { text: pct(x, 1) }));
  const abrir = (id) => { sel = id; pintar(); };

  /* ---------- detalle y simulador ---------- */
  function detalle() {
    const r = D.ref[sel], base = datos(r), c = h("aside", { class: "detalle", "aria-label": "Detalle de " + r.nombre }), lo = Math.min(base.ps[0].p, base.p) * 0.8, hi = Math.max(base.ps[base.ps.length - 1].p, base.p) * 1.12;
    let v = enPlan(r.id) || base.p;
    const G = h("div"), dl = h("dl"), esc = h("ul", { class: "esc" }), txt = h("input", { type: "text", inputmode: "decimal", "aria-label": "Tu precio nuevo en euros", value: fmt(v) }), ran = h("input", { type: "range", min: Math.round(lo * 100), max: Math.round(hi * 100), step: 1, value: Math.round(v * 100), "aria-label": "Mover tu precio" });
    const bt = h("button", { class: "bot", type: "button", onclick: () => { if (Math.abs(v - base.p) < 0.005) delete S.plan[clave(r.id)]; else S.plan[clave(r.id)] = v; guardar(); pintar(); } });
    function calc() {
      const n = datos(r, v), t = todo(), i0 = indice(true), viejo = enPlan(r.id) || base.p, i1 = i0 + ((v - viejo) / base.m / t.length) * 100, fila = (a, b, q) => [h("dt", { text: a }), h("dd", { text: b }), h("dd", { text: q })];
      dl.replaceChildren(...[fila("Precio", eur(base.p), eur(v)), fila("Puesto", ord(base.puesto) + " de " + base.tot, ord(n.puesto)), fila("Frente a la media", pct(base.ind, 1), pct(n.ind, 1)), fila("Ingreso por unidad, sin IVA", eur(base.p / (1 + D.ivaDe(r, HOY))), eur(v / (1 + D.ivaDe(r, HOY)))), fila("Índice de toda la cadena", fmt(indice(false), 2), fmt(i1, 2))].flat());
      esc.replaceChildren(...base.ps.concat({ c: yo(), p: v, yo: 1 }).sort((a, b) => a.p - b.p).map((x) => h("li", { class: x.yo ? "yo-soy" : "" }, logo(x.c), h("span", { text: x.c.nombre }), h("b", { text: eur(x.p) }), h("span", { text: x.yo ? "tú" : pct(x.p / v - 1, 1) }))));
      const igual = Math.abs(v - base.p) < 0.005; bt.disabled = igual && !enPlan(r.id); bt.textContent = igual ? (enPlan(r.id) ? "Quitar del plan" : "Mueve el precio para simular") : enPlan(r.id) ? "Actualizar el plan" : "Añadir al plan";
    }
    ran.addEventListener("input", () => { v = ran.value / 100; txt.value = fmt(v); calc(); });
    txt.addEventListener("input", () => { const n = parseFloat(txt.value.replace(",", ".")); if (n > 0) { v = n; ran.value = Math.round(n * 100); calc(); } });
    calc();
    c.append(h("header", null, foto(r.base, 44), h("div", null, h("h2", { text: r.nombre }), h("p", { text: envase(r) })), h("button", { class: "cerrar", type: "button", "aria-label": "Cerrar el detalle", text: "✕", onclick: () => { sel = null; pintar(); } })),
      h("div", { class: "siyo" }, h("h3", { text: "¿Y si lo pongo a…?" }), h("div", { class: "linea" }, txt, ran), dl, bt), h("h3", { text: "Escalera de precios hoy" }), esc, h("h3", { text: "Desde julio" }), h("div", { class: "leyenda" }, h("span", null, h("i", { style: "background:var(--marca)" }), "Tú"), h("span", null, h("i", { style: "background:var(--g2)" }), "Media de los rivales")), G);
    c.pinta = () => { const rv = rivales(); N.lineas(G, { titulo: "Tu precio y la media de los rivales", alto: 170, desde: 91, fmt: (x) => eur(x), hitos: r.medida ? [[D.DIA_IVA, "IVA al 0 %"]] : null, series: [{ n: "media de los rivales", c: "var(--g2)", a: 2, v: N.serie((d) => media(rv.map((q) => P(r, q, d))), 3) }, { n: "tú", c: "var(--marca)", a: 2.4, f: true, v: N.serie((d) => P(r, yo(), d)) }] }); };
    return c;
  }

  /* ---------- vistas ---------- */
  const COL = [["nombre", "Producto", (x) => x.r.nombre], ["p", "Tu precio", (x) => enPlan(x.r.id) || x.p], ["m", "Media rivales", (x) => x.m, "o"], ["ind", "Frente a la media", (x) => (enPlan(x.r.id) || x.p) / x.m], ["puesto", "Puesto", (x) => x.puesto], ["min", "Rival más barato", (x) => x.min.p, "o z"], ["sem", "Rivales, 7 días", (x) => x.sem, "o z"]];
  const filtradas = () => {
    const q = plano(F.q.trim()), col = COL.find((c) => c[0] === F.orden)[2];
    return todo().filter((x) => (!q || plano(x.r.nombre).includes(q)) && (!F.cat || x.r.cat === F.cat) && (!F.tipo || x.r.tipo === F.tipo) && (!F.ver || (F.ver === "caro" ? x.puesto === x.tot : F.ver === "barato" ? x.puesto === 1 : x.ind > 0.05))).sort((a, b) => { const u = col(a), w = col(b); return F.sen * (typeof u === "string" ? w.localeCompare(u, "es") * -1 : u - w); });
  };
  function tabla() {
    const fs = filtradas();
    if (!fs.length) return h("div", { class: "rejilla" }, h("p", { class: "nada", text: "Ningún producto cumple estos filtros. Quita alguno para ver más." }));
    return h("div", { class: "rejilla lista" }, h("table", null, h("thead", null, h("tr", null, COL.map(([k, t, , o]) => h("th", { scope: "col", class: o, "aria-sort": F.orden === k ? (F.sen > 0 ? "ascending" : "descending") : null }, h("button", { type: "button", text: t + (F.orden === k ? (F.sen > 0 ? " ↑" : " ↓") : ""), onclick: () => { F.sen = F.orden === k ? -F.sen : k === "nombre" || k === "puesto" ? 1 : -1; F.orden = k; pintar(); } }))), h("th", { class: "o z" }, h("span", { text: "Rivales, 60 días" })))),
      h("tbody", null, fs.map((x) => { const pl = enPlan(x.r.id), y = pl ? datos(x.r, pl) : x; return h("tr", { "aria-selected": String(x.r.id === sel), onclick: () => abrir(x.r.id) }, h("td", null, h("button", { type: "button", text: x.r.nombre }), h("small", { text: envase(x.r) })), h("td", null, h("b", { class: pl ? "plan" : "", title: pl ? "Precio del plan. Hoy: " + eur(x.p) : null, text: eur(pl || x.p) })), h("td", { class: "o", text: eur(x.m) }), h("td", null, desv(y.ind)), h("td", { text: y.puesto + " de " + x.tot }), h("td", { class: "o z" }, logo(x.min.c), eur(x.min.p)), h("td", { class: "o z", text: pct(x.sem, 1) }), h("td", { class: "o z" }, h("div", { style: "display:flex;justify-content:flex-end" }, N.chispa(x.his, 92, 24)))); }))));
  }
  function matriz() {
    const rv = rivales(), T = todo(), esc = (x) => { const k = Math.min(1, Math.abs(x) / 0.14); return `background:color-mix(in oklab, ${x > 0 ? "#d9622b" : "#12808a"} ${Math.round(k * 100)}%, #eef1f2);color:${x < 0 && k > 0.92 ? "#fff" : "var(--tinta)"}`; };
    return h("div", { class: "rejilla" }, h("p", { class: "pie", text: "Cuánto más cobras que cada rival, de media, en los mismos productos. Pulsa una casilla para ver los productos de esa sección." }), h("table", { class: "matriz" }, h("thead", null, h("tr", null, h("th", { scope: "col" }), rv.map((c) => h("th", { scope: "col" }, logo(c), c.nombre)))),
      h("tbody", null, D.CATEGORIAS.map((cat) => { const xs = T.filter((x) => x.r.cat === cat); return h("tr", null, h("td", { text: cat }), rv.map((c) => { const v = media(xs.map((x) => x.p / x.ps.find((q) => q.c === c).p)) - 1; return h("td", null, h("button", { type: "button", style: esc(v), "aria-label": `${cat} frente a ${c.nombre}: ${pct(v)}`, text: pct(v), onclick: () => { F.cat = cat; F.q = F.ver = F.tipo = ""; F.orden = "ind"; F.sen = -1; ir("precios"); } })); })); }))));
  }
  function mov() {
    const cs = cambios().filter((x) => (!rival || x.c.id === rival) && (!F.cat || x.r.cat === F.cat));
    return h("div", { class: "rejilla lista" }, cs.length ? h("table", null, h("thead", null, h("tr", null, ["Producto", "Rival", "Hace 7 días", "Hoy", "Cambio", "Tú"].map((t, i) => h("th", { scope: "col", class: i === 2 ? "o" : null }, h("span", { style: i ? "" : "padding-left:0", text: t }))))), h("tbody", null, cs.slice(0, 120).map((x) => h("tr", { "aria-selected": String(x.r.id === sel), onclick: () => abrir(x.r.id) }, h("td", null, h("button", { type: "button", text: x.r.nombre }), h("small", { text: envase(x.r) })), h("td", null, logo(x.c), x.c.nombre), h("td", { class: "o", text: eur(x.a) }), h("td", null, h("b", { text: eur(x.b) })), h("td", null, h("b", { text: (x.x > 0 ? "▲ " : "▼ ") + pc(x.x, 1) })), h("td", { text: eur(P(x.r, yo())) }))))) : h("p", { class: "nada", text: "Ningún rival ha movido precios más de un 3 % con estos filtros." }));
  }
  function plan() {
    const xs = planes();
    if (!xs.length) return h("div", { class: "rejilla" }, h("p", { class: "nada" }, "El plan está vacío. Abre un producto, mueve su precio y pulsa «Añadir al plan».", h("br"), h("br"), h("button", { class: "bot lleno", type: "button", text: "Ver mis precios", onclick: () => ir("precios") })));
    return h("div", { class: "rejilla lista" }, h("table", null, h("thead", null, h("tr", null, ["Producto", "Hoy", "Plan", "Cambio", "Puesto", ""].map((t, i) => h("th", { scope: "col" }, h("span", { style: i ? "" : "padding-left:0", text: t }))))), h("tbody", null, xs.map((x) => { const v = enPlan(x.r.id), n = datos(x.r, v); return h("tr", { "aria-selected": String(x.r.id === sel), onclick: () => abrir(x.r.id) }, h("td", null, h("button", { type: "button", text: x.r.nombre }), h("small", { text: envase(x.r) })), h("td", { text: eur(x.p) }), h("td", null, h("b", { class: "plan", text: eur(v) })), h("td", { text: pct(v / x.p - 1, 1) }), h("td", { text: ord(x.puesto) + " a " + ord(n.puesto) }), h("td", null, h("button", { class: "bot", type: "button", text: "Quitar", onclick: (e) => { e.stopPropagation(); delete S.plan[clave(x.r.id)]; guardar(); pintar(); } }))); }))));
  }

  /* ---------- armazón ---------- */
  const lat = h("aside", { class: "lateral" }), kp = h("dl", { class: "kpis" }), ut = h("div", { class: "util" }), me = h("div", { class: "mesa" });
  $("#app").append(h("div", { class: "app" }, lat, h("main", { class: "trabajo" }, kp, ut, me)));
  function ir(v) { vista = v; if (v !== "precios") sel = null; pintar(); }
  const op = (o, v, al, l) => { const s = lista(null, o, v, al); s.setAttribute("aria-label", l); return s; };
  function exportar() {
    const nom = `${S.yo}-${D.PROVINCIAS[S.prov].toLowerCase().replace(/\s/g, "-")}`;
    if (vista === "plan") return N.csv(`plan-${nom}.csv`, [["Producto", "Envase", "Precio hoy", "Precio plan", "Media rivales"], ...planes().map((x) => [x.r.nombre, envase(x.r), x.p, enPlan(x.r.id), x.m])]);
    if (vista === "cambios") return N.csv(`cambios-${nom}.csv`, [["Producto", "Envase", "Rival", "Hace 7 días", "Hoy", "Cambio %"], ...cambios().map((x) => [x.r.nombre, envase(x.r), x.c.nombre, x.a, x.b, x.x * 100])]);
    const rv = rivales(); N.csv(`precios-${nom}.csv`, [["Producto", "Envase", "Sección", yo().nombre, "Media rivales", ...rv.map((c) => c.nombre)], ...filtradas().map((x) => [x.r.nombre, envase(x.r), x.r.cat, x.p, x.m, ...rv.map((c) => x.ps.find((q) => q.c === c).p)])]);
  }
  function utiles() {
    const cat = op([["", "Todas las secciones"], ...D.CATEGORIAS.map((c) => [c, c])], F.cat, (v) => { F.cat = v; pintar(); }, "Sección"), der = h("div", { class: "der" });
    const n = vista === "precios" ? filtradas().length + " productos" : vista === "cambios" ? cambios().filter((x) => (!rival || x.c.id === rival) && (!F.cat || x.r.cat === F.cat)).length + " cambios de más del 3 %" : vista === "plan" ? planes().length + " cambios en el plan" : "";
    der.append(h("span", { text: n }), vista === "matriz" ? "" : h("button", { class: "bot", type: "button", text: "Exportar CSV", onclick: exportar }));
    if (vista === "precios") ut.replaceChildren(h("input", { type: "search", id: "q", placeholder: "Buscar producto", "aria-label": "Buscar producto", value: F.q, oninput: (e) => { F.q = e.target.value; const p = e.target.selectionStart; pintar(); const q = $("#q"); q.focus(); q.setSelectionRange(p, p); } }), cat, op([["", "Todas las marcas"], ["p", "Marca propia y frescos"], ["m", "Primeras marcas"]], F.tipo, (v) => { F.tipo = v; pintar(); }, "Marca"), op([["", "Cualquier posición"], ["alto", "Más de un 5 % sobre la media"], ["caro", "Soy el más caro"], ["barato", "Soy el más barato"]], F.ver, (v) => { F.ver = v; pintar(); }, "Posición"), der);
    else if (vista === "cambios") ut.replaceChildren(op([["", "Todos los rivales"], ...rivales().map((c) => [c.id, c.nombre])], rival, (v) => { rival = v; pintar(); }, "Rival"), cat, der);
    else ut.replaceChildren(der);
    ut.hidden = vista === "matriz";
  }
  function pintar() {
    if (!yo()) S.yo = suya()[0].id;
    const T = todo(), i0 = indice(false), i1 = indice(true), pl = planes(), cam = cambios(), pc1 = T.filter((x) => x.puesto === 1).length, pcz = T.filter((x) => x.puesto === x.tot).length;
    lat.replaceChildren(h("h1", { text: "Posición de precios" }), h("div", { class: "yo" }, logo(yo()), h("label", null, h("span", { class: "solo-lector", text: "Tu cadena" }), lista("yo", D.CADENAS.filter((c) => D.codigos.some((v) => D.enProvincia[v].includes(c))).map((c) => [c.id, c.nombre]).sort((a, b) => a[1].localeCompare(b[1], "es")), S.yo, (v) => { S.yo = v; if (!yo()) S.prov = D.codigos.find((q) => D.enProvincia[q].some((c) => c.id === v)); sel = null; rival = ""; guardar(); pintar(); })), h("label", null, h("span", { class: "solo-lector", text: "Provincia" }), lista("pr", N.provincias().filter(([v]) => D.enProvincia[v].some((c) => c.id === S.yo)), S.prov, (v) => { S.prov = v; sel = null; rival = ""; guardar(); pintar(); }))),
      h("nav", { "aria-label": "Vistas" }, [["precios", "Mis precios"], ["matriz", "Por sección y rival"], ["cambios", "Cambios de los rivales", cam.length], ["plan", "Plan de precios", pl.length || null]].map(([k, t, n]) => h("button", { type: "button", "aria-current": vista === k ? "page" : null, onclick: () => ir(k) }, t, n ? h("b", { text: n }) : null))),
      h("p", { text: "Los datos serían los mismos para todas las cadenas, grandes y pequeñas." }));
    const k = (t, v, s) => h("div", null, h("dt", { text: t }), h("dd", { text: v }), h("small", { text: s }));
    kp.replaceChildren(k("Índice de precios", fmt(i0, 1), "100 es la media de tus rivales"), k("Eres el más barato en", String(pc1), "de " + T.length + " productos"), k("Eres el más caro en", String(pcz), "de " + T.length + " productos"), k("Rivales esta semana", pct(media(T.map((x) => x.sem)), 1), cam.filter((x) => x.x > 0).length + " subidas y " + cam.filter((x) => x.x < 0).length + " bajadas"), k("Índice con tu plan", fmt(i1, 1), pl.length ? pl.length + (pl.length === 1 ? " cambio preparado" : " cambios preparados") : "Sin cambios preparados"));
    utiles();
    const antes = $(".rejilla", me), y = antes && antes.dataset.v === vista ? antes.scrollTop : 0, hoja = { precios: tabla, matriz, cambios: mov, plan }[vista](), d = sel ? detalle() : null;
    hoja.dataset.v = vista; me.className = "mesa" + (d ? " con" : ""); me.replaceChildren(hoja, d || ""); hoja.scrollTop = y; if (d) d.pinta();
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sel && !$("dialog[open]")) { sel = null; pintar(); } });
  if (innerWidth > 1100) sel = "aove:m";
  pintar(); N.alCambiarAncho(pintar);
})();
