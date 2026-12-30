# Precios abiertos

**Qué se podría ver si los precios de los supermercados fueran públicos y diarios.**

Las gasolineras comunican sus precios desde el año 2000 y cualquiera puede compararlos.
Con los alimentos todavía no es posible. Este proyecto propone hacer lo mismo y enseña,
con una demostración, qué ganaría cada uno.

**Web:** https://raulibanez.github.io/precios-diarios-supermercados/

## La demostración

Son cuatro herramientas distintas, una por público. Funcionan de principio a fin, solo
que con precios simulados.

| Herramienta | Para quién | Qué hace |
|---|---|---|
| [Mi compra](consumidor.html) | Consumidor | Lista de la compra (básica o media) con el total en cada cadena, qué conviene comprar en otra tienda, modo para usar en la tienda, avisos de precio, de ofertas falsas y de envases que encogen |
| [Precio en origen](agricultor.html) | Agricultor | Compara la oferta que le hacen con la media, enseña dónde se vende más caro y prepara una hoja para negociar |
| [Posición de precios](supermercado.html) | Supermercado | Compara 188 productos con los rivales, simula un cambio de precio y guarda un plan que se puede exportar |
| [Observatorio](gobierno.html) | Gobierno | Evalúa una rebaja del IVA, compara provincias y prepara un informe imprimible |

> **Los datos de la demostración son simulados.** Representan cómo se vería el 15 de
> diciembre de 2027. Los precios de cada cadena son inventados y no describen lo que
> hace ninguna empresa.

## Lo que se puede hacer hoy

Se probó a reunir los precios de 23 productos básicos en cuatro cadenas. Se puede, pero
hay que ir web por web, elegir productos equivalentes y repetirlo cada día.

## La propuesta

1. **Precios diarios.** Las grandes cadenas comunican cada día el precio que ya está en
   la tienda: producto, código, cantidad, precio y si está en oferta. El precedente es el
   artículo 5 del [Real Decreto-ley 6/2000](https://www.boe.es/buscar/act.php?id=BOE-A-2000-11836),
   para las gasolineras. No se fijan precios ni márgenes.
2. **Trazabilidad.** En una segunda fase, el precio en cada eslabón, del campo a la tienda.

Se puede empezar con un piloto de 50 productos básicos.

**Ya se ha pedido.** En marzo de 2023 se solicitaron estos datos en
[datos.gob.es](https://datos.gob.es/es/solicitud-de-datos/precios-diarios-actualizados-de-los-supermercados).
La petición figura como «no viable»: el Ministerio de Consumo respondió que no era
competencia suya.

**El riesgo que hay que vigilar.** Publicar precios no siempre los baja. En Chile, hacerlo
con las gasolineras [subió los márgenes un 9 % de media](https://www.aeaweb.org/articles?id=10.1257%2Fmic.20170110).
En Israel, hacerlo con los supermercados
[bajó los precios entre un 4 y un 5 %](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3046703).
Por eso la propuesta incluye comparadores fáciles de usar, los mismos datos para todos a
la vez y seguimiento de la autoridad de competencia.

## Cómo funciona

Son páginas estáticas, sin servidor ni instalación: basta con abrir `index.html`.

- `assets/demo-datos.js` genera los precios simulados.
- `assets/nucleo.js` y `assets/nucleo.css` contienen lo común: gráficos, mapa, barra superior y exportación.
- Cada herramienta tiene su página, su `.js` y su `.css` con el mismo nombre.
- `assets/origen-datos.js` guarda los precios en origen de la Comisión Europea, de los que parte la simulación.

## Fuentes y marcas

- Precio en origen: portal de datos agroalimentarios de la Comisión Europea.
- Nivel de precios de cada cadena en la demostración: orientado por el
  [índice de la OCU de 2026](https://www.ocu.org/consumo-familia/supermercados/informe/cadenas-mas-baratas).
- Mapa: [es-atlas](https://github.com/martgnz/es-atlas), con datos del Instituto Geográfico Nacional (CC BY 4.0).
- Ilustraciones de producto: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), de Microsoft (licencia MIT).
- Los nombres e iconos de las cadenas pertenecen a sus empresas y solo sirven para
  identificarlas. Este proyecto no tiene relación con ninguna de ellas.

---

Raúl Ibáñez Peral · Valladolid, España
