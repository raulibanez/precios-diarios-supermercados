/*
 * Simulador de la demostración (index.html). TODOS LOS PRECIOS SON INVENTADOS.
 *
 * Imagina que los precios se abrieron el 1 de abril de 2027 y que hoy es 15 de
 * diciembre de 2027. Cada precio sale de una función determinista: el mismo
 * producto, cadena, provincia y día dan siempre el mismo valor.
 * El precio en el campo parte de la serie real de 2026 (assets/origen-datos.js),
 * desplazada un año.
 */
const DEMO = (function () {
  "use strict";
  const INICIO = Date.UTC(2027, 3, 1);
  const DIA = 864e5;
  const HOY = 258; // 15 de diciembre de 2027
  const DIA_IVA = 183; // 1 de octubre de 2027: IVA al 0 % simulado
  const fecha = (d) => new Date(INICIO + d * DIA);

  function azar(a, b, c, d) {
    let x = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 5, 1103515245) ^ Math.imul(d + 3, 1274126177);
    x = Math.imul(x ^ (x >>> 13), 1274126177);
    x = Math.imul(x ^ (x >>> 16), 2246822519);
    return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
  }
  /* Ruido suave entre -1 y 1, con un nudo cada k días */
  function ruido(semilla, d, k) {
    const i = Math.floor(d / k);
    const t = (1 - Math.cos(((d % k) / k) * Math.PI)) / 2;
    return (azar(semilla, i, 91, 0) * (1 - t) + azar(semilla, i + 1, 91, 0) * t) * 2 - 1;
  }

  /* ---------- provincias ---------- */
  const PROVINCIAS = { "01": "Álava", "02": "Albacete", "03": "Alicante", "04": "Almería", "05": "Ávila", "06": "Badajoz", "07": "Illes Balears", "08": "Barcelona", "09": "Burgos", 10: "Cáceres", 11: "Cádiz", 12: "Castellón", 13: "Ciudad Real", 14: "Córdoba", 15: "A Coruña", 16: "Cuenca", 17: "Girona", 18: "Granada", 19: "Guadalajara", 20: "Gipuzkoa", 21: "Huelva", 22: "Huesca", 23: "Jaén", 24: "León", 25: "Lleida", 26: "La Rioja", 27: "Lugo", 28: "Madrid", 29: "Málaga", 30: "Murcia", 31: "Navarra", 32: "Ourense", 33: "Asturias", 34: "Palencia", 35: "Las Palmas", 36: "Pontevedra", 37: "Salamanca", 38: "Santa Cruz de Tenerife", 39: "Cantabria", 40: "Segovia", 41: "Sevilla", 42: "Soria", 43: "Tarragona", 44: "Teruel", 45: "Toledo", 46: "Valencia", 47: "Valladolid", 48: "Bizkaia", 49: "Zamora", 50: "Zaragoza" };
  const CANARIAS = ["35", "38"]; // sin IVA: tienen IGIC
  const codigos = Object.keys(PROVINCIAS).sort();

  /* ---------- cadenas ----------
   * f: nivel de precios respecto a Mercadona, orientado por el índice de la OCU de septiembre de 2026.
   * si / no: provincias donde está; la implantación es aproximada.
   */
  const lista = (s) => new Set(s.split(" "));
  const CADENAS = [
    { id: "mercadona", nombre: "Mercadona", f: 1 },
    { id: "carrefour", nombre: "Carrefour", f: 1.03 },
    { id: "lidl", nombre: "Lidl", f: 0.995 },
    { id: "dia", nombre: "Dia", f: 1.065 },
    { id: "aldi", nombre: "Aldi", f: 1.015, no: lista("32 42 44 49 34 05") },
    { id: "alcampo", nombre: "Alcampo", f: 0.978, si: lista("28 08 50 47 09 15 36 33 26 12 46 03 30 04 18 41 11 23 45 07 35 38 05 40 42 44 22 31 37 24") },
    { id: "corteingles", nombre: "El Corte Inglés", f: 1.24, si: lista("28 08 46 03 30 41 29 14 11 18 04 06 47 24 37 15 36 33 39 48 01 31 26 50 07 35 38 12 02 45 19 21 23") },
    { id: "eroski", nombre: "Eroski", f: 1.075, si: lista("01 20 48 31 26 39 33 15 27 32 36 07 09") },
    { id: "consum", nombre: "Consum", f: 1.018, si: lista("46 03 12 30 02 04 08 17 43 44 16 18 23") },
    { id: "ahorramas", nombre: "Ahorramás", f: 1.09, si: lista("28 45 19 16 13") },
    { id: "gadis", nombre: "Gadis", f: 1.04, si: lista("15 27 32 36 24 47 34 49 37 09 40 05") },
    { id: "froiz", nombre: "Froiz", f: 1.055, si: lista("15 27 32 36 47 24 37 49 34 40 05 45 28") },
    { id: "lupa", nombre: "Lupa", f: 1.067, si: lista("39 47 34 09 24 37 49 26") },
    { id: "alimerka", nombre: "Alimerka", f: 1.02, si: lista("33 24 27 47 49 34 09") },
    { id: "bm", nombre: "BM", f: 1.18, si: lista("20 48 01 31 26 39 28") },
    { id: "caprabo", nombre: "Caprabo", f: 1.12, si: lista("08 17 25 43") },
    { id: "bonpreu", nombre: "Bonpreu", f: 1.1, si: lista("08 17 25 43") },
    { id: "condis", nombre: "Condis", f: 1.165, si: lista("08 17 43 28") },
    { id: "masymas", nombre: "Masymas", f: 1.063, si: lista("03 46 30") },
    { id: "familycash", nombre: "Family Cash", f: 0.972, si: lista("46 12 03 30 02 45 28 44") },
    { id: "mas", nombre: "MAS", f: 1.028, si: lista("41 21 11 14 29 06 10") },
    { id: "supeco", nombre: "Supeco", f: 0.982, si: lista("41 11 14 29 18 28 46") },
    { id: "spar", nombre: "Spar", f: 1.046, si: lista("35 38 11 21 41 08 17") },
    { id: "hiperdino", nombre: "HiperDino", f: 1.072, si: lista("35 38") },
  ];
  CADENAS.forEach((c, i) => (c.i = i));
  const enProvincia = {};
  codigos.forEach((v) => (enProvincia[v] = CADENAS.filter((c) => (c.si ? c.si.has(v) : !(c.no && c.no.has(v))))));

  /* ---------- productos ----------
   * id | nombre | envase | contenido | unidad | precio marca propia | IVA | primera marca (× precio) | serie en origen
   */
  const TEXTO = {
    "Fruta y verdura": `
patata|Patata|malla 3 kg|3|kg|2.95|4||patata
cebolla|Cebolla|malla 1 kg|1|kg|1.46|4||cebolla
tomate|Tomate|1 kg|1|kg|2.2|4||tomate
zanahoria|Zanahoria|bolsa 1 kg|1|kg|1.2|4||zanahoria
naranja|Naranja|malla 3 kg|3|kg|3.05|4||naranja
manzana|Manzana golden|1 kg|1|kg|1.8|4||manzana-golden
platano|Plátano de Canarias|1 kg|1|kg|2.95|4||platano
limon|Limón|malla 1 kg|1|kg|2.45|4||limon
pimiento|Pimiento|1 kg|1|kg|2.95|4||pimiento
pepino|Pepino|1 kg|1|kg|1.9|4||pepino
calabacin|Calabacín|1 kg|1|kg|1.95|4||calabacin
champinon|Champiñón|bandeja 300 g|0.3|kg|1.4|4||champinon
pera|Pera conferencia|1 kg|1|kg|2.65|4||pera
lechuga|Lechuga iceberg|unidad|1|ud|1.05|4||
ajo|Ajo|malla 250 g|0.25|kg|1.45|4||
aguacate|Aguacate|1 kg|1|kg|5.3|4||
kiwi|Kiwi|1 kg|1|kg|3.3|4||
brocoli|Brócoli|500 g|0.5|kg|1.35|4||
espinacas|Espinacas|bolsa 300 g|0.3|kg|1.3|4||
puerro|Puerro|manojo 500 g|0.5|kg|1.45|4||`,
    Carne: `
pollo|Pollo entero|1 kg|1|kg|3.55|10||pollo
pechuga|Pechuga de pollo|1 kg|1|kg|6.6|10||pechuga
muslos|Muslos de pollo|1 kg|1|kg|4.15|10||
picada|Carne picada mixta|1 kg|1|kg|8.4|10||
lomo|Lomo de cerdo|1 kg|1|kg|6.95|10||
costilla|Costilla de cerdo|1 kg|1|kg|5.95|10||
ternera|Filetes de ternera|1 kg|1|kg|15.9|10||
jamoncocido|Jamón cocido|lonchas 200 g|0.2|kg|2.3|10|1.55|
pavo|Pechuga de pavo|lonchas 200 g|0.2|kg|2.2|10|1.5|
serrano|Jamón serrano|lonchas 100 g|0.1|kg|2.25|10|1.5|
chorizo|Chorizo|sarta 250 g|0.25|kg|2.1|10|1.6|
salchichas|Salchichas|paquete 200 g|0.2|kg|0.95|10|1.7|`,
    Pescado: `
merluza|Filetes de merluza|congelado 400 g|0.4|kg|4.2|10|1.5|
salmon|Salmón|1 kg|1|kg|14.9|10||
sardina|Sardina|1 kg|1|kg|4.95|10||
dorada|Dorada|1 kg|1|kg|10.9|10||
gambas|Gambas peladas|congelado 400 g|0.4|kg|5.6|10|1.4|
varitas|Varitas de merluza|congelado 300 g|0.3|kg|2.1|10|1.7|
calamar|Anillas de calamar|congelado 400 g|0.4|kg|3.6|10|1.4|`,
    "Huevos y lácteos": `
huevos|Huevos|docena|1|docena|2.65|4||huevos-suelo
leche|Leche entera|brik 1 l|1|l|0.96|4|1.3|leche
lechesemi|Leche semidesnatada|brik 1 l|1|l|0.91|4|1.3|
yogur|Yogur natural|6 × 125 g|0.75|kg|1|4|1.75|
quesorallado|Queso rallado|bolsa 200 g|0.2|kg|1.85|4|1.4|
quesocuna|Queso semicurado|cuña 250 g|0.25|kg|2.95|4|1.5|
quesofresco|Queso fresco|250 g|0.25|kg|1.55|4|1.5|
mozzarella|Mozzarella|125 g|0.125|kg|0.95|4|1.6|
mantequilla|Mantequilla|250 g|0.25|kg|2.35|10|1.35|
nata|Nata para cocinar|200 ml|0.2|l|0.85|10|1.5|
avena|Bebida de avena|brik 1 l|1|l|0.95|10|1.7|`,
    "Pan y desayuno": `
pan|Pan, barra|250 g|0.25|kg|0.55|4||
panmolde|Pan de molde|700 g|0.7|kg|1|4|2.1|
harina|Harina de trigo|1 kg|1|kg|0.65|4|1.7|
galletas|Galletas María|800 g|0.8|kg|1.65|10|1.7|
cereales|Cereales|500 g|0.5|kg|1.65|10|1.9|
cafe|Café molido|250 g|0.25|kg|2.95|10|1.45|
cacao|Cacao soluble|800 g|0.8|kg|4.3|10|1.5|
azucar|Azúcar|1 kg|1|kg|0.92|10|1.35|
mermelada|Mermelada|350 g|0.35|kg|1.35|10|1.6|
magdalenas|Magdalenas|350 g|0.35|kg|1.55|10|1.7|`,
    Despensa: `
aove|Aceite de oliva virgen extra|1 l|1|l|4.15|4|1.3|aove
girasol|Aceite de girasol|1 l|1|l|1.74|10|1.25|
arroz|Arroz redondo|1 kg|1|kg|1.15|4|1.6|
macarrones|Macarrones|500 g|0.5|kg|0.6|10|1.9|
espagueti|Espagueti|500 g|0.5|kg|0.6|10|1.9|
lentejas|Lentejas|1 kg|1|kg|1.8|4|1.4|
garbanzos|Garbanzos|1 kg|1|kg|2.05|4|1.4|
tomatefrito|Tomate frito|brik 390 g|0.39|kg|0.45|10|2|
mayonesa|Mayonesa|450 ml|0.45|l|1.35|10|1.8|
caldo|Caldo de pollo|brik 1 l|1|l|0.98|10|2.1|
patatasfritas|Patatas fritas|bolsa 150 g|0.15|kg|1.05|10|1.8|
frutossecos|Nueces|bolsa 200 g|0.2|kg|2.2|10|1.4|
pizza|Pizza congelada|350 g|0.35|kg|2.1|10|1.7|`,
    Conservas: `
atun|Atún en aceite|3 latas de 80 g|0.24|kg|2.15|10|1.6|
mejillones|Mejillones|lata 110 g|0.11|kg|1.65|10|1.6|
sardinillas|Sardinillas|lata 90 g|0.09|kg|1.15|10|1.6|
maiz|Maíz dulce|3 latas de 140 g|0.42|kg|1.35|10|1.6|
garbanzococido|Garbanzos cocidos|tarro 400 g|0.4|kg|0.65|10|1.5|
alubiacocida|Alubias cocidas|tarro 400 g|0.4|kg|0.68|10|1.5|
triturado|Tomate triturado|lata 800 g|0.8|kg|0.88|10|1.5|
aceitunas|Aceitunas|lata 350 g|0.35|kg|1.05|10|1.7|`,
    Bebidas: `
agua|Agua mineral|6 × 1,5 l|9|l|1.75|10|1.9|
zumo|Zumo de naranja|1 l|1|l|1.4|10|1.5|
cola|Refresco de cola|2 l|2|l|0.82|21|2.3|
cerveza|Cerveza|6 × 33 cl|1.98|l|1.8|21|1.9|
vino|Vino tinto|75 cl|0.75|l|1.95|21|1.8|`,
    "Limpieza e higiene": `
detergente|Detergente|40 lavados|40|lavado|5.2|21|1.9|
suavizante|Suavizante|60 lavados|60|lavado|1.6|21|1.9|
lavavajillas|Lavavajillas a mano|1 l|1|l|1.15|21|2|
lejia|Lejía|2 l|2|l|1.2|21|1.5|
papelhig|Papel higiénico|12 rollos|12|rollo|3.6|21|1.7|
papelcocina|Papel de cocina|4 rollos|4|rollo|2.2|21|1.7|
champu|Champú|400 ml|0.4|l|1.6|21|2.2|
gel|Gel de ducha|750 ml|0.75|l|1.35|21|2.2|
dentifrico|Dentífrico|75 ml|0.075|l|0.9|21|2.4|
panales|Pañales talla 4|44 unidades|44|ud|6.5|21|1.6|`,
  };
  const CATEGORIAS = Object.keys(TEXTO);
  const BASICAS_POR_CATEGORIA = new Set(["Carne", "Pescado", "Conservas"]);
  const REFS = [];
  const ref = {};
  let nBase = 0;
  CATEGORIAS.forEach((cat, ci) =>
    TEXTO[cat].trim().split("\n").forEach((l) => {
      const [id, nombre, envase, cont, unidad, precio, iva, marca, origen] = l.split("|");
      const comun = { base: id, nb: nBase++, nombre, envase, contenido: +cont, unidad, cat, ci, iva: +iva / 100, origen: origen || null, medida: +iva === 4 || BASICAS_POR_CATEGORIA.has(cat), fresco: cat === "Fruta y verdura" || (!marca && (cat === "Carne" || cat === "Pescado")) };
      const alta = (tipo, p) => { const r = Object.assign({}, comun, { id: id + ":" + tipo, tipo, precio: p, i: REFS.length }); REFS.push(r); ref[r.id] = r; };
      alta("p", +precio);
      if (marca) alta("m", +precio * +marca);
    })
  );
  /* Productos que no son básicos. Van al final para no mover el azar de los demás. */
  `
Fruta y verdura|arandanos|Arándanos|tarrina 125 g|0.125|kg|1.95|4|
Carne|entrecot|Entrecot de vacuno|1 kg|1|kg|21.9|10|
Carne|jamoniberico|Jamón ibérico de cebo|lonchas 100 g|0.1|kg|5.4|10|1.45
Pescado|salmonahumado|Salmón ahumado|100 g|0.1|kg|3.1|10|1.55
Huevos y lácteos|quesocurado|Queso curado de oveja|cuña 250 g|0.25|kg|4.4|4|1.4
Pan y desayuno|capsulas|Cápsulas de café|10 unidades|10|ud|1.95|10|1.8
Pan y desayuno|cremacacao|Crema de cacao|400 g|0.4|kg|1.95|10|1.95
Despensa|chocolate|Chocolate negro 70 %|tableta 100 g|0.1|kg|1.65|10|1.6
Despensa|hummus|Hummus|200 g|0.2|kg|1.15|10|1.8
Despensa|gazpacho|Gazpacho|brik 1 l|1|l|1.6|10|1.8
Despensa|tortilla|Tortilla de patatas|600 g|0.6|kg|2.3|10|1.4
Despensa|helado|Helado de vainilla|1 l|1|l|2.2|10|2.1
Bebidas|crianza|Vino tinto crianza|75 cl|0.75|l|3.9|21|1.6
Limpieza e higiene|pastillas|Pastillas de lavavajillas|30 unidades|30|ud|4.1|21|2.3
Limpieza e higiene|desodorante|Desodorante|200 ml|0.2|l|1.3|21|2.4`.trim().split("\n").forEach((l) => {
    const [cat, id, nombre, envase, cont, unidad, precio, iva, marca] = l.split("|");
    const comun = { base: id, nb: nBase++, nombre, envase, contenido: +cont, unidad, cat, ci: CATEGORIAS.indexOf(cat), iva: +iva / 100, origen: null, medida: +iva === 4 || BASICAS_POR_CATEGORIA.has(cat), fresco: !marca };
    const alta = (tipo, p) => { const r = Object.assign({}, comun, { id: id + ":" + tipo, tipo, precio: p, i: REFS.length }); REFS.push(r); ref[r.id] = r; };
    alta("p", +precio);
    if (marca) alta("m", +precio * +marca);
  });
  const nombreRef = (r) => r.nombre + (r.tipo === "m" ? ", primera marca" : ref[r.base + ":m"] ? ", marca propia" : "");

  /* ---------- precio en el campo: serie real de 2026, un año después ---------- */
  const ORIGEN = {};
  REFS.filter((r) => r.origen && r.tipo === "p").forEach((r) => {
    const s = ORIGEN_UE.series.find((x) => x.id === r.origen);
    const factor = r.origen === "aove" ? 0.916 : 1; // de kilo a litro
    const pts = s.puntos.map(([f, v]) => [(Date.parse(f) - Date.UTC(2026, 3, 1)) / DIA, v * factor]);
    const dias = [];
    for (let d = 0; d <= HOY; d++) {
      const sem = Math.floor(d / 7) * 7;
      let a = pts[0], b = null;
      pts.forEach((p) => { if (p[0] <= sem) a = p; else if (!b) b = p; });
      const base = b && b[0] > a[0] ? a[1] + ((b[1] - a[1]) * (sem - a[0])) / (b[0] - a[0]) : a[1];
      dias.push(base * (1.02 + 0.03 * ruido(r.nb + 500, sem, 35)));
    }
    ORIGEN[r.base] = { dias, fase: s.fase, serie: s.id, nombre: r.nombre };
  });

  /* ---------- tendencia en tienda, sin IVA ni ofertas ---------- */
  const TENDENCIA = [];
  REFS.forEach((r) => {
    if (TENDENCIA[r.nb]) return;
    const t = new Float64Array(HOY + 1);
    const o = ORIGEN[r.base];
    if (o) {
      // Sube deprisa cuando sube el campo y baja despacio cuando baja
      const media = o.dias.reduce((a, x) => a + x, 0) / o.dias.length;
      const sinIva = r.precio / r.contenido / (1 + r.iva);
      const meta = (d) => 1 + (0.8 * (o.dias[Math.max(0, d - 9)] - media)) / sinIva;
      let x = meta(0), suma = 0;
      for (let d = 0; d <= HOY; d++) { const m = meta(d); x += (m - x) * (m > x ? 0.12 : 0.014); t[d] = x; suma += x; }
      for (let d = 0; d <= HOY; d++) t[d] /= suma / (HOY + 1);
    } else {
      const anual = r.fresco ? 0.02 : -0.005 + 0.06 * azar(r.nb, 1, 2, 3);
      for (let d = 0; d <= HOY; d++) t[d] = 1 + (anual * d) / 365 + (r.fresco ? 0.07 * ruido(r.nb + 900, d, 40) : 0.012 * ruido(r.nb + 900, d, 70));
    }
    TENDENCIA[r.nb] = t;
  });

  /* ---------- episodios preparados para enseñar los avisos ---------- */
  const OFERTAS_FALSAS = [
    { ref: "detergente:m", sube: 226, oferta: 243, alza: 1.24, rebaja: 0.8 },
    { ref: "aove:m", sube: 229, oferta: 247, alza: 1.17, rebaja: 0.85 },
  ];
  const ENCOGE = [
    { ref: "cafe:m", dia: 201, a: 0.225, antes: "250 g", despues: "225 g" },
    { ref: "galletas:m", dia: 158, a: 0.72, antes: "800 g", despues: "720 g" },
    { ref: "patatasfritas:m", dia: 176, a: 0.13, antes: "150 g", despues: "130 g" },
  ];
  const falsaDe = {}, encogeDe = {};
  OFERTAS_FALSAS.forEach((o) => (falsaDe[ref[o.ref].i] = o));
  ENCOGE.forEach((o) => (encogeDe[ref[o.ref].i] = o));
  const cadenaFalsa = (r, v) => { const cs = enProvincia[v]; return cs[Math.floor(azar(r.i, +v, 77, 1) * cs.length)]; };
  const contenido = (r, d) => { const e = encogeDe[r.i]; return e && d >= e.dia ? e.a : r.contenido; };

  /* ---------- cuánto de la bajada del IVA llega al precio ---------- */
  const TRASLADO = { "Fruta y verdura": 0.92, Carne: 0.83, Pescado: 0.7, "Huevos y lácteos": 0.96, "Pan y desayuno": 0.94, Despensa: 0.91, Conservas: 0.62 };
  function traslado(cat, v, c, d) {
    const nv = v == null ? 0 : (azar(+v, 31, CATEGORIAS.indexOf(cat), 9) - 0.5) * 0.12 + (azar(+v, 32, 1, 1) - 0.5) * 0.1 + Math.max(-0.06, Math.min(0.06, (enProvincia[v].length - 9) * 0.015));
    const nc = c == null ? 0 : (azar(c.i, 33, 2, 2) - 0.5) * 0.16;
    const k = d - DIA_IVA;
    const erosion = cat === "Pescado" || cat === "Conservas" ? Math.max(0, k - 14) * 0.0012 : 0;
    return Math.max(0.3, Math.min(1, TRASLADO[cat] + nv + nc)) * (0.8 + 0.2 * Math.min(1, k / 10)) - erosion;
  }

  const F_PROV = {};
  codigos.forEach((v) => (F_PROV[v] = 1 + (azar(+v, 41, 0, 0) - 0.5) * 0.055 + (CANARIAS.includes(v) ? 0.05 : v === "07" ? 0.04 : 0) - (enProvincia[v].length - 9) * 0.004));

  /*
   * Precio del envase. v = provincia o null (sin efecto provincial).
   * modo: undefined = lo que se ve; 0 = sin bajada de IVA; 1 = bajada íntegra.
   */
  function precio(r, c, v, d, modo) {
    const ciclo = r.fresco ? 7 : r.origen ? 14 : 28;
    const fase = Math.floor(azar(r.i, c.i, 51, 0) * ciclo);
    const dr = Math.max(0, Math.floor((d - fase) / ciclo) * ciclo + fase);
    const amplitud = r.fresco ? 0.07 : r.tipo === "m" ? 0.05 : 0.03;
    let p = r.precio * c.f * (1 + (azar(c.i, r.ci, 52, 0) - 0.5) * 0.07) * (1 + (azar(r.i, c.i, 53, 0) - 0.5) * amplitud) * TENDENCIA[r.nb][dr];
    if (v != null) p *= F_PROV[v] * (1 + (azar(r.i, c.i, 54, +v) - 0.5) * 0.02);
    // ofertas de dos semanas
    // Primeras marcas: frecuencia y rebaja media (17 %) parecidas a las vistas en dos tiendas online el 30-12-2026
    const fp = Math.floor(azar(r.i, c.i, 55, 0) * 14), tanda = Math.floor((d + fp) / 14);
    if (azar(r.i, c.i, 56, tanda) < (r.tipo === "m" ? 0.12 : r.fresco ? 0.04 : 0.012)) p *= r.tipo === "m" ? 0.93 - 0.28 * azar(r.i, c.i, 57, tanda) ** 1.6 : 0.85;
    const f = falsaDe[r.i];
    if (f && v != null && c === cadenaFalsa(r, v)) p = r.precio * c.f * F_PROV[v] * (d >= f.sube ? f.alza : 1) * (d >= f.oferta ? f.rebaja : 1);
    if (r.medida && d >= DIA_IVA && modo !== 0 && !(v != null && CANARIAS.includes(v))) {
      const entera = r.iva / (1 + r.iva);
      p *= 1 - entera * (modo === 1 ? 1 : traslado(r.cat, v, c, d));
    }
    return Math.round(p * 100) / 100;
  }
  const media = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length;
  /* Precio medio por kilo, litro… de una referencia: en una provincia o en España */
  const precioMedio = (r, v, d) => media((v == null ? CADENAS : enProvincia[v]).map((c) => precio(r, c, v, d))) / contenido(r, d);
  const ivaDe = (r, d) => (r.medida && d >= DIA_IVA ? 0 : r.iva);

  /* ---------- compras tipo, en envases al mes ---------- */
  const leer = (s) => s.trim().split(/\s+/).map((x) => { const [id, n] = x.split("="); return { id, n: +n }; });
  const COMPRAS = {
    familia: { nombre: "Familia con hijos", items: leer("patata=2 cebolla=2 tomate=5 zanahoria=2 naranja=3 manzana=4 platano=5 calabacin=2 lechuga=4 pechuga=3 muslos=2 picada=2 lomo=1 jamoncocido=4 merluza=3 varitas=2 salmon=1 huevos=4 leche=24 yogur=8 quesorallado=2 quesocuna=2 pan=24 panmolde=3 galletas=2 cereales=2 cafe=2 cacao=1 aove=2 arroz=2 macarrones=4 lentejas=1 garbanzos=1 tomatefrito=6 atun=4 pizza=3 agua=4 zumo=4 detergente=1 papelhig=2 champu=1 gel=1 panales=2") },
    pareja: { nombre: "Pareja", items: leer("patata=1 cebolla=1 tomate=3 naranja=2 manzana=2 platano=2 aguacate=1 lechuga=3 pechuga=2 lomo=1 ternera=1 jamoncocido=2 merluza=2 salmon=1 huevos=2 leche=10 yogur=4 quesocuna=2 pan=14 panmolde=1 cereales=1 cafe=2 aove=1 arroz=1 macarrones=2 lentejas=1 tomatefrito=2 atun=3 cerveza=3 vino=2 agua=2 detergente=1 papelhig=1 champu=1") },
    mayor: { nombre: "Persona mayor sola", items: leer("patata=1 cebolla=1 tomate=2 zanahoria=1 naranja=2 manzana=2 platano=2 calabacin=1 pollo=1 pechuga=1 merluza=2 sardina=1 huevos=1 leche=8 yogur=4 quesofresco=3 pan=14 galletas=1 cafe=1 aove=1 arroz=1 lentejas=1 caldo=3 atun=2 agua=2 papelhig=1 gel=1") },
    joven: { nombre: "Joven que vive solo", items: leer("tomate=1 manzana=1 platano=2 espinacas=2 pechuga=2 picada=1 pavo=2 huevos=2 lechesemi=6 avena=2 yogur=4 mozzarella=3 pan=8 panmolde=1 cereales=2 cafe=1 aove=1 arroz=1 macarrones=3 espagueti=2 tomatefrito=4 atun=3 pizza=4 patatasfritas=2 garbanzococido=3 cerveza=2 detergente=1 papelhig=1 gel=1") },
  };
  /* Compras con primeras marcas y caprichos, para el consumidor. «:m» = primera marca */
  const leerMedia = (s) => leer(s).map((x) => { const [id, t] = x.id.split(":"); return { id, n: x.n, t: t || "p" }; });
  const COMPRAS_MEDIA = {
    familia: leerMedia("patata=2 cebolla=2 tomate=5 zanahoria=2 naranja=3 manzana=4 platano=5 aguacate=2 arandanos=2 lechuga=4 pechuga=3 entrecot=1 picada=2 lomo=1 jamoncocido:m=3 jamoniberico=2 merluza:m=2 salmon=2 salmonahumado:m=1 gambas:m=1 huevos=4 leche:m=18 yogur:m=6 quesocurado:m=1 quesorallado:m=2 pan=20 panmolde:m=3 galletas:m=3 cereales:m=2 capsulas:m=5 cacao:m=1 cremacacao:m=1 aove:m=2 arroz:m=1 macarrones:m=3 lentejas=1 tomatefrito:m=5 patatasfritas:m=3 pizza:m=3 helado:m=1 hummus:m=2 chocolate:m=3 atun:m=4 aceitunas:m=2 agua=4 zumo:m=4 cola:m=3 cerveza:m=3 crianza:m=1 detergente:m=1 suavizante:m=1 pastillas:m=1 papelhig:m=2 champu:m=1 gel:m=1 dentifrico:m=2 desodorante:m=1 panales:m=2"),
    mayor: leerMedia("patata=1 cebolla=1 tomate=2 zanahoria=1 naranja=2 manzana=2 platano=2 calabacin=1 pechuga=1 ternera=1 jamoncocido:m=2 jamoniberico=1 merluza:m=2 salmon=1 huevos=1 leche:m=6 yogur:m=4 quesofresco:m=2 quesocurado:m=1 pan=14 galletas:m=2 cafe:m=1 mermelada:m=1 aove:m=1 arroz:m=1 lentejas=1 caldo:m=3 chocolate:m=1 atun:m=2 agua=2 crianza:m=1 detergente:m=1 papelhig:m=1 gel:m=1 dentifrico:m=1"),
    joven: leerMedia("tomate=1 manzana=1 platano=2 aguacate=2 arandanos=1 espinacas=2 pechuga=2 picada=1 pavo:m=2 salmon=1 huevos=2 avena:m=4 yogur:m=4 mozzarella:m=3 pan=6 panmolde:m=1 cereales:m=2 capsulas:m=4 aove:m=1 arroz:m=1 macarrones:m=2 espagueti:m=1 tomatefrito:m=2 hummus:m=3 gazpacho:m=2 pizza:m=4 tortilla:m=2 patatasfritas:m=2 chocolate:m=2 helado:m=1 atun:m=3 garbanzococido:m=2 cola:m=2 cerveza:m=3 crianza:m=1 detergente:m=1 papelhig:m=1 gel:m=1 champu:m=1 desodorante:m=1"),
    semana: leerMedia("tomate=1 platano=1 patata=1 aguacate=1 pechuga=1 jamoniberico=1 merluza:m=1 salmonahumado:m=1 leche:m=6 huevos=1 yogur:m=2 quesocurado:m=1 pan=4 capsulas:m=2 galletas:m=1 aove:m=1 macarrones:m=1 pizza:m=1 chocolate:m=1 cola:m=1 crianza:m=1 pastillas:m=1 papelhig:m=1"),
  };
  const refDe = (id, tipo) => (tipo === "m" && ref[id + ":m"]) || ref[id + ":p"];

  return { INICIO, HOY, DIA_IVA, fecha, PROVINCIAS, codigos, CANARIAS, CADENAS, enProvincia, CATEGORIAS, REFS, ref, nombreRef, ORIGEN, OFERTAS_FALSAS, ENCOGE, cadenaFalsa, contenido, traslado, precio, precioMedio, ivaDe, media, COMPRAS, COMPRAS_MEDIA, refDe, azar };
})();
