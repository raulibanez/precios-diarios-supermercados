(function () {
  "use strict";
  const { D, HOY, $, h, fmt, eur, pc, foto, logo, tag, plano, media, sum } = N;
  N.barra("consumidor");
  const SEMANA = "leche=6 huevos=1 pan=4 tomate=1 platano=1 patata=1 pechuga=1 merluza=1 yogur=2 macarrones=2 aove=1 cafe=1 galletas=1 papelhig=1".split(" ").map((x) => { const [id, n] = x.split("="); return { id, n: +n, t: "p" }; });
  const basica = (k) => (k === "semana" ? SEMANA : D.COMPRAS[k].items.map((i) => ({ id: i.id, n: i.n, t: "p" })));
  const TIPOS = [["semana", "Una semana"], ["familia", "Familia con hijos, un mes"], ["mayor", "Persona mayor sola, un mes"], ["joven", "Joven que vive solo, un mes"]];
  const S = Object.assign({ prov: "47", lista: D.COMPRAS_MEDIA.semana.map((i) => Object.assign({}, i)), ejemplo: "media:semana", avisos: [{ ref: "aove:p", p: 3.5 }], tienda: null, hechos: [] }, N.leer("compra", {}));
  let vista = "lista", todas = false, texto = "";
  const guardar = () => N.guardar("compra", S);
  const ref = (i) => D.refDe(i.id, i.t), cs = () => D.enProvincia[S.prov];
  const precio = (r, c) => D.precio(r, c, S.prov, HOY);
  const orden = () => cs().map((c) => ({ c, t: sum(S.lista, (i) => i.n * precio(ref(i), c)) })).sort((a, b) => a.t - b.t);
  const nombre = (r) => r.nombre, envase = (r) => { const e = D.ENCOGE.find((x) => x.ref === r.id); return (e ? r.envase.replace(e.antes, e.despues) : r.envase).replace(/(\d) /g, "$1\u00a0"); };

  function poner(id, t, n) {
    S.ejemplo = null;
    const i = S.lista.find((x) => x.id === id && x.t === t);
    if (i) { i.n += n; if (i.n < 1) { S.lista = S.lista.filter((x) => x !== i); S.hechos = S.hechos.filter((x) => x !== id + t); } } else if (n > 0) S.lista.push({ id, t, n });
    guardar();
  }
  const paso = (i) => h("span", { class: "paso" }, h("button", { type: "button", "aria-label": "Quitar uno de " + ref(i).nombre, text: "−", onclick: () => { poner(i.id, i.t, -1); pintar(); } }), h("output", { text: i.n }), h("button", { type: "button", "aria-label": "Añadir uno de " + ref(i).nombre, text: "+", onclick: () => { poner(i.id, i.t, 1); pintar(); } }));

  /* ---------- ficha de producto ---------- */
  function ficha(r) {
    const c = h("div", { class: "ficha" }), es = cs().map((x) => ({ x, p: precio(r, x) })).sort((a, b) => a.p - b.p), g = h("div"), max = es[es.length - 1].p;
    const campo = h("input", { type: "text", inputmode: "decimal", "aria-label": "Precio del aviso en euros", value: fmt(es[0].p * 0.95) }), nota = h("span", { role: "status" });
    const hermana = D.ref[r.base + (r.tipo === "p" ? ":m" : ":p")];
    c.append(h("div", { class: "acc", style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:6px" }, h("button", { class: "sec", type: "button", text: "Añadir a la lista", onclick: (e) => { poner(r.base, r.tipo, 1); e.target.textContent = "Añadido a la lista"; pintar(); } }), hermana ? h("button", { class: "sec", type: "button", text: r.tipo === "p" ? "Ver primera marca" : "Ver marca propia", onclick: () => { d.close(); ficha(hermana); } }) : null),
      h("h3", { text: "Hoy en " + D.PROVINCIAS[S.prov] }), h("ul", { class: "escalera" }, es.map((e) => h("li", null, logo(e.x, 26), h("span", { text: e.x.nombre }), h("i", { style: `width:${(e.p / max) * 100}%` }), h("b", { text: eur(e.p) })))),
      h("h3", { text: "El precio más bajo desde abril" }), g,
      h("h3", { text: "Avísame cuando baje" }), h("div", { class: "pide" }, "Cuando cueste menos de", campo, "€", h("button", { type: "button", text: "Crear aviso", onclick: () => { const v = parseFloat(campo.value.replace(",", ".")); if (!(v > 0)) { nota.textContent = "Escribe un precio, por ejemplo 2,50."; return; } S.avisos = S.avisos.filter((a) => a.ref !== r.id).concat({ ref: r.id, p: v }); guardar(); nota.textContent = "Aviso creado."; pintar(); } }), nota));
    const d = N.hoja(h("div", { class: "ficha-cab" }, foto(r.base, 84), h("div", null, h("h2", { text: nombre(r) }), h("p", { text: (D.ref[r.base + ":m"] ? (r.tipo === "m" ? "Primera marca, " : "Marca propia, ") : "") + envase(r) }))), c);
    const e = D.ENCOGE.find((x) => x.ref === r.id);
    N.lineas(g, { titulo: "Precio más bajo de " + r.nombre, alto: 210, fmt: (v) => eur(v), hitos: e ? [[e.dia, "de " + e.antes + " a " + e.despues, true]] : null, series: [{ n: "el más bajo", c: "var(--marca)", a: 2.5, f: true, fin: "Hoy " + fmt(es[0].p), v: N.serie((q) => Math.min(...cs().map((x) => D.precio(r, x, S.prov, q)))) }] });
  }

  /* ---------- lista ---------- */
  function vLista() {
    const o = orden(), sel = o.find((x) => x.c.id === S.tienda) || o[0], z = o[o.length - 1], P = h("section", { class: "panel" }), n = sum(S.lista, (i) => i.n);
    P.append(h("h2", { text: S.lista.length ? "Tu lista, " + n + (n === 1 ? " artículo" : " artículos") : "Tu lista" }));
    const usar = (it, ej) => { S.lista = it.map((i) => Object.assign({}, i)); S.ejemplo = ej || null; S.hechos = []; S.tienda = null; guardar(); pintar(); };
    const fila = (k, rot, ex, de) => h("div", { class: "ej", role: "group", "aria-label": rot }, h("p", null, h("b", { text: rot }), h("span", { text: ex })), h("div", null, TIPOS.map(([t, nom]) => h("button", { type: "button", "aria-pressed": String(S.ejemplo === k + ":" + t), text: nom, onclick: () => usar(de(t), k + ":" + t) }))));
    P.append(h("div", { class: "ejs" }, fila("basica", "Solo básicos", "Marca propia y frescos corrientes", basica), fila("media", "Compra media", "Con primeras marcas y algún capricho", (t) => D.COMPRAS_MEDIA[t])));
    if (S.lista.length) P.append(h("button", { class: "vaciar", type: "button", text: "Vaciar la lista", onclick: () => usar([]) }));
    if (!S.lista.length) P.append(h("div", { class: "vacia" }, h("b", { text: "Todavía no hay nada" }), "Busca un producto arriba o empieza con una de estas compras."));
    D.CATEGORIAS.forEach((cat) => {
      const it = S.lista.filter((i) => ref(i).cat === cat);
      if (!it.length) return;
      P.append(h("h3", { class: "pasillo", text: cat }), h("ul", null, it.map((i) => { const r = ref(i), dos = D.ref[i.id + ":m"]; return h("li", { class: "it" }, foto(i.id, 44), h("div", null, h("button", { class: "nom", type: "button", text: nombre(r), onclick: () => ficha(r) }), h("small", { text: envase(r) }), dos ? h("button", { class: "cambia", type: "button", title: "Cambiar de marca", text: i.t === "m" ? "Primera marca" : "Marca propia", onclick: () => { const t = i.t === "m" ? "p" : "m", ya = S.lista.find((x) => x.id === i.id && x.t === t); if (ya) { ya.n += i.n; S.lista = S.lista.filter((x) => x !== i); } else i.t = t; S.ejemplo = null; guardar(); pintar(); } }) : null), paso(i), h("span", { class: "p", text: eur(i.n * precio(r, sel.c)) })); })));
    });
    const lado = h("aside", { class: "lado", id: "tiendas" });
    if (S.lista.length) {
      let par = null;
      o.forEach((x, k) => o.slice(k + 1).forEach((y) => { const t = sum(S.lista, (i) => i.n * Math.min(precio(ref(i), x.c), precio(ref(i), y.c))); if (!par || t < par.t) par = { x, y, t }; }));
      lado.append(h("div", { class: "tique" }, h("header", null, logo(sel.c, 52), h("div", null, h("b", { text: sel.c.nombre }), h("span", { text: sel === o[0] ? "Donde menos pagas hoy" : "Pagas " + eur(sel.t - o[0].t) + " más que en " + o[0].c.nombre }))), tag(sel.t),
        h("dl", null, h("dt", { text: "Frente a " + (sel === z ? "la más barata" : z.c.nombre) }), h("dd", { class: sel === z ? "" : "bien", text: sel === z ? "+" + eur(sel.t - o[0].t) : "−" + eur(z.t - sel.t) }), h("dt", { text: "En dos tiendas: " + par.x.c.nombre + " y " + par.y.c.nombre }), h("dd", { text: eur(par.t) })),
        h("button", { class: "gordo", type: "button", text: "Ir a comprar a " + sel.c.nombre, onclick: () => { S.tienda = sel.c.id; guardar(); ir("super"); } })));
      const otra = S.lista.map((i) => { const r = ref(i), m = o.map((x) => ({ c: x.c, p: precio(r, x.c) })).sort((x, y) => x.p - y.p)[0], aqui = precio(r, sel.c); return { i, r, m, aqui, ah: i.n * (aqui - m.p) }; }).filter((x) => x.ah >= 0.1).sort((x, y) => y.ah - x.ah).slice(0, 4);
      if (otra.length) lado.append(h("section", { class: "panel otra" }, h("h2", { text: "Mejor en otra tienda" }), h("p", { text: "Lo que más ahorras si no lo compras en " + sel.c.nombre + "." }), h("ul", null, otra.map((x) => h("li", null, foto(x.r.base, 38), h("div", null, h("button", { class: "nom", type: "button", text: x.r.nombre, onclick: () => ficha(x.r) }), h("small", null, logo(x.m.c, 18), x.m.c.nombre + " a " + eur(x.m.p) + ", aquí a " + eur(x.aqui))), h("b", { text: "−" + eur(x.ah) }))))));
      lado.append(h("section", { class: "panel tiendas" }, h("h2", { text: "En " + D.PROVINCIAS[S.prov], style: "margin-bottom:8px" }), (todas ? o : o.slice(0, 5)).map((x) => h("button", { type: "button", "aria-pressed": String(x === sel), onclick: () => { S.tienda = x.c.id; guardar(); pintar(); } }, logo(x.c), h("span", { text: x.c.nombre }), h("span", null, eur(x.t), h("small", { text: x === o[0] ? "la más barata" : "+" + eur(x.t - o[0].t) })))), o.length > 5 ? h("button", { class: "mas", style: "display:inline;width:auto;border:0;font-weight:600", type: "button", text: todas ? "Ver menos" : "Ver las " + o.length + " cadenas", onclick: () => { todas = !todas; pintar(); } }) : null));
    }
    const f = S.lista.length ? h("button", { class: "fijo", type: "button", onclick: () => $("#tiendas").scrollIntoView({ behavior: "smooth" }) }, logo(sel.c, 30), h("span", { text: sel.c.nombre }), h("b", { text: eur(sel.t) })) : null;
    return [h("main", { class: "cuerpo" }, P, lado), f];
  }

  /* ---------- en el súper ---------- */
  function vSuper() {
    const o = orden(), sel = o.find((x) => x.c.id === S.tienda) || o[0], P = h("section", { class: "panel super" });
    if (!S.lista.length) { P.append(h("div", { class: "vacia" }, h("b", { text: "Tu lista está vacía" }), "Añade productos y vuelve cuando estés en la tienda.")); return [h("main", { class: "cuerpo una" }, P)]; }
    const esta = (i) => S.hechos.includes(i.id + i.t), hechos = S.lista.filter(esta), va = sum(hechos, (i) => i.n * precio(ref(i), sel.c));
    P.append(h("header", { style: "display:flex;gap:14px;align-items:center" }, logo(sel.c, 44), h("div", null, h("h2", { text: "Comprando en " + sel.c.nombre }), h("span", { style: "color:var(--tinta-2)", text: hechos.length + " de " + S.lista.length + " productos en el carro. Al final serán " + eur(sel.t) + "." }))), h("div", { class: "llevas" }, tag(va), h("div", { class: "avance", role: "progressbar", "aria-label": "Productos en el carro", "aria-valuemin": 0, "aria-valuemax": S.lista.length, "aria-valuenow": hechos.length }, h("i", { style: `width:${(hechos.length / S.lista.length) * 100}%` }))));
    D.CATEGORIAS.forEach((cat) => {
      const it = S.lista.filter((i) => ref(i).cat === cat); if (!it.length) return;
      P.append(h("h3", { class: "pasillo", text: cat }), h("ul", null, it.map((i) => { const r = ref(i), id = "c-" + i.id + i.t; return h("li", null, h("label", { class: "it" + (esta(i) ? " hecho" : "") }, h("input", { type: "checkbox", id, checked: esta(i), onchange: () => { S.hechos = esta(i) ? S.hechos.filter((x) => x !== i.id + i.t) : S.hechos.concat(i.id + i.t); guardar(); pintar(); $("#" + id).focus({ preventScroll: true }); } }), foto(i.id, 44), h("span", null, h("span", { class: "nom", text: (i.n > 1 ? i.n + " × " : "") + r.nombre }), h("small", { text: envase(r) + (i.t === "m" ? ", primera marca" : "") })), h("span", { class: "p", text: eur(i.n * precio(r, sel.c)) }))); })));
    });
    if (hechos.length === S.lista.length) P.append(h("button", { class: "gordo", type: "button", text: "Terminar la compra", onclick: () => { S.hechos = []; guardar(); ir("lista"); } }));
    return [h("main", { class: "cuerpo una" }, P)];
  }

  /* ---------- avisos ---------- */
  const mios = () => S.avisos.map((a) => { const r = D.ref[a.ref], b = cs().map((c) => ({ c, p: precio(r, c) })).sort((x, y) => x.p - y.p)[0]; return { a, r, b, ya: b.p <= a.p }; });
  function hallazgos() {
    const f = [];
    S.lista.forEach((i) => {
      const r = ref(i), e = D.ENCOGE.find((x) => x.ref === r.id), m = []; for (let d = 0; d < HOY - 6; d += 7) m.push(D.precioMedio(r, S.prov, d));
      const x = D.precioMedio(r, S.prov, HOY) / media(m) - 1;
      if (e) f.push({ o: 0, r, t: r.nombre + ": el envase ha encogido", p: `De ${e.antes} a ${e.despues} el ${N.diaLargo(e.dia)}, casi al mismo precio. El kilo te sale un ${pc(r.contenido / e.a - 1)} más caro.` });
      else if (x < -0.08) f.push({ o: 1, r, t: r.nombre + ": buen momento", p: `Está un ${pc(x)} más barato que su media desde abril.` });
      else if (x > 0.08) f.push({ o: 2, r, t: r.nombre + ": está caro", p: `Cuesta un ${pc(x)} más que su media desde abril.` });
    });
    D.OFERTAS_FALSAS.forEach((q) => { const r = D.ref[q.ref], c = D.cadenaFalsa(r, S.prov), P = (d) => D.precio(r, c, S.prov, d); f.push({ o: 0.5, r, t: r.nombre + `: cuidado con el «−${Math.round((1 - q.rebaja) * 100)} %»`, p: `Costaba ${eur(P(q.sube - 1))}, subió a ${eur(P(q.oferta - 1))} y ahora la oferta lo deja en ${eur(P(HOY))}. Es un caso inventado en una tienda de ${D.PROVINCIAS[S.prov]}.` }); });
    return f.sort((a, b) => a.o - b.o);
  }
  function vAvisos() {
    const P = h("section", { class: "panel" }, h("h2", { text: "En lo que compras" })), H = hallazgos();
    P.append(h("ul", null, H.map((x) => h("li", { class: "av" }, foto(x.r.base, 56), h("div", null, h("b", { text: x.t }), h("p", { text: x.p }), h("div", { class: "acc" }, h("button", { class: "sec", type: "button", text: "Ver precios", onclick: () => ficha(x.r) })))))));
    const Q = h("section", { class: "panel" }, h("h2", { text: "Tus avisos de precio" })), M = mios();
    if (!M.length) Q.append(h("p", { class: "vacia", text: "Abre un producto y elige a partir de qué precio quieres que te avisemos." }));
    Q.append(h("ul", null, M.map((x) => h("li", { class: "av" }, foto(x.r.base, 56), h("div", null, h("b", { text: x.r.nombre + " por menos de " + eur(x.a.p) }), h("p", { text: x.ya ? "Ya lo tienes: " + eur(x.b.p) + " en " + x.b.c.nombre + "." : "Hoy, el más bajo está a " + eur(x.b.p) + " en " + x.b.c.nombre + "." }), h("div", { class: "acc" }, h("button", { class: "sec", type: "button", text: "Ver precios", onclick: () => ficha(x.r) }), h("button", { class: "sec", type: "button", text: "Borrar aviso", onclick: () => { S.avisos = S.avisos.filter((a) => a !== x.a); guardar(); pintar(); } })))))));
    return [h("main", { class: "cuerpo" }, P, h("div", { class: "lado" }, Q))];
  }

  /* ---------- armazón ---------- */
  const sug = h("div", { class: "suger", hidden: true });
  const entrada = h("input", { type: "search", placeholder: "Añade un producto: leche, tomate, café…", "aria-label": "Buscar un producto para añadirlo", autocomplete: "off", oninput: (e) => { texto = e.target.value; sugerir(); }, onfocus: () => sugerir(), onkeydown: (e) => { if (e.key === "Enter") { const b = $("button", sug); if (b && !sug.hidden) b.click(); } if (e.key === "ArrowDown") { const b = $("button", sug); if (b) { e.preventDefault(); b.focus(); } } if (e.key === "Escape") sug.hidden = true; } });
  sug.addEventListener("keydown", (e) => { const a = document.activeElement, q = e.key === "ArrowDown" ? a.nextElementSibling : e.key === "ArrowUp" ? a.previousElementSibling || entrada : null; if (q) { e.preventDefault(); q.focus(); } if (e.key === "Escape") { sug.hidden = true; entrada.focus(); } });
  function sugerir() {
    const q = plano(texto.trim());
    if (!q) { sug.hidden = true; return; }
    const rs = D.REFS.filter((r) => plano(r.nombre + " " + r.cat).includes(q)).sort((a, b) => (plano(b.nombre).startsWith(q) ? 1 : 0) - (plano(a.nombre).startsWith(q) ? 1 : 0)).slice(0, 12);
    sug.replaceChildren(...(rs.length ? rs.map((r) => h("button", { type: "button", onclick: () => { poner(r.base, r.tipo, 1); texto = entrada.value = ""; sug.hidden = true; vista = "lista"; pintar(); entrada.focus(); sug.hidden = true; } }, foto(r.base, 44), h("span", null, h("b", { text: r.nombre }), h("small", { text: envase(r) + (D.ref[r.base + ":m"] ? (r.tipo === "m" ? ", primera marca" : ", marca propia") : "") })), h("span", { text: "desde " + eur(Math.min(...cs().map((c) => precio(r, c)))) }))) : [h("p", { text: "No hay ningún producto con ese nombre. Prueba con otro más corto." })]));
    sug.hidden = false;
  }
  document.addEventListener("click", (e) => { if (!e.target.closest(".busca")) sug.hidden = true; });
  const pest = h("nav", { class: "pest", "aria-label": "Secciones" }), prov = N.lista("prov", N.provincias(), S.prov, (v) => { S.prov = v; S.tienda = null; guardar(); pintar(); }), sitio = h("div");
  $("#app").append(h("header", { class: "cab" }, h("div", null, h("div", { class: "fila1" }, h("h1", { text: "Mi compra" }), h("label", { class: "donde" }, h("span", { text: "Compro en" }), prov), pest), h("div", { class: "busca" }, entrada, sug))), sitio);
  function ir(v) { vista = v; pintar(); scrollTo(0, 0); }
  function pintar() {
    const n = hallazgos().filter((x) => x.o < 1).length + mios().filter((x) => x.ya).length;
    pest.replaceChildren(...[["lista", "Lista"], ["super", "En el súper"], ["avisos", "Avisos"]].map(([k, t]) => h("button", { type: "button", "aria-current": vista === k ? "page" : null, onclick: () => ir(k) }, t, k === "avisos" && n ? h("span", { class: "n", text: n }) : null)));
    sitio.replaceChildren(...{ lista: vLista, super: vSuper, avisos: vAvisos }[vista]().filter(Boolean));
  }
  pintar();
})();
