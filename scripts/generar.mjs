// Genera las tarjetas SVG del README con la identidad del portafolio (portafolio.entramaes.com).
// GitHub no deja usar CSS ni tipografías en un README: por eso cada tarjeta es una imagen y sus textos van como trazos.
// Uso: npm install && npm run build. Los textos se cambian aquí; los `alt`, en README.md.
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import * as si from "simple-icons";

const letra = (f) => {
  const b = readFileSync(`node_modules/@fontsource/${f}-normal.woff`);
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const F = {
  titulo: letra("playfair-display/files/playfair-display-latin-700"),
  texto: letra("inter/files/inter-latin-400"),
  fuerte: letra("inter/files/inter-latin-600"),
  mono: letra("jetbrains-mono/files/jetbrains-mono-latin-400"),
  monoFuerte: letra("jetbrains-mono/files/jetbrains-mono-latin-600"),
};
const foto = (f) => `data:image/webp;base64,${readFileSync(`fuentes/${f}.webp`).toString("base64")}`;

const temas = {
  claro: {
    fondo: "#f6f1e8", carta: "#ffffff", carta2: "#ece5d8", borde: "#ddd3c2", tinta: "#1a1714", suave: "#5f5850",
    tenue: "#7a7165", acento: "#b5402c", sobreAcento: "#ffffff", ok: "#2f7a4a", term: "#1e1b17",
  },
  oscuro: {
    fondo: "#14120f", carta: "#1e1b17", carta2: "#26221d", borde: "#38322a", tinta: "#f4efe6", suave: "#a99f92",
    tenue: "#8f8679", acento: "#eb9c85", sobreAcento: "#3d140b", ok: "#8fd19e", term: "#0f0d0b",
  },
};
const T = { tinta: "#f4efe6", suave: "#a99f92", acento: "#eb9c85", borde: "#38322a", chip: "#2a2620" };

/* ── Piezas ─────────────────────────────────────────────────────────────────── */
const ancho = (f, t, s, sep = 0) => F[f].getAdvanceWidth(t, s) + sep * t.length;
const texto = (f, t, s, x, y, color, sep = 0) => {
  let d = "";
  if (sep) for (const c of t) { d += F[f].getPath(c, x, y, s).toPathData(1); x += F[f].getAdvanceWidth(c, s) + sep; }
  else d = F[f].getPath(t, x, y, s).toPathData(1);
  return `<path fill="${color}" d="${d}"/>`;
};
/** Parte en líneas; `trozos` = [[letra, color, texto], …]. Devuelve el dibujo y la y de la última línea. */
const parrafo = (trozos, s, x, y, max, alto) => {
  let out = "", cx = x;
  for (const [f, color, t] of trozos)
    for (const p of t.split(" ")) {
      const w = ancho(f, p, s);
      if (cx > x && cx + w > x + max) { cx = x; y += alto; }
      out += texto(f, p, s, cx, y, color);
      cx += w + ancho("texto", " ", s);
    }
  return [out, y];
};
const flecha = (x, y, color, t = 8) =>
  `<path d="M${x} ${y}l${t}-${t}m-${t - 1.5} 0h${t - 1.5}v${t - 1.5}" fill="none" stroke="${color}" stroke-width="1.5"/>`;
const icono = (slug, x, y, t, color) =>
  `<path fill="${color}" transform="translate(${x} ${y}) scale(${t / 24})" d="${si["si" + slug[0].toUpperCase() + slug.slice(1)].path}"/>`;
const punto = (x, y, color) =>
  `<circle class="onda" cx="${x}" cy="${y}" r="4" fill="${color}"/><circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`;

const estilo = `<style>.onda{opacity:0}@media (prefers-reduced-motion:no-preference){.onda{animation:o 2.4s ease-out infinite;transform-box:fill-box;transform-origin:center}.cursor{animation:c 1.1s steps(1) infinite}}@keyframes o{0%{opacity:.5;transform:scale(1)}80%,100%{opacity:0;transform:scale(2.6)}}@keyframes c{50%{opacity:0}}</style>`;
const hoja = (w, h, dentro) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${estilo}${dentro}</svg>\n`;
const marco = (w, h, fondo, borde) =>
  `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${fondo}" stroke="${borde}"/>`;

/** Etiquetas con icono, en varias líneas. */
const etiquetas = (lista, x, y, max, { tinta, borde, fondo = "none", color }, s = 12.5) => {
  let out = "", cx = x;
  const h = s + 15;
  for (const [nombre, slug] of lista) {
    const i = slug ? s + 3 : 0;
    const w = ancho("mono", nombre, s) + 22 + (slug ? i + 7 : 0);
    if (cx > x && cx + w > x + max) { cx = x; y += h + 8; }
    out += `<rect x="${cx}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fondo}" stroke="${borde}"/>`;
    if (slug) out += icono(slug, cx + 11, y + (h - i) / 2, i, color ? color(slug) : tinta);
    out += texto("mono", nombre, s, cx + 11 + (slug ? i + 7 : 0), y + h / 2 + s * 0.35, tinta);
    cx += w + 8;
  }
  return [out, y + h];
};

/* ── Tarjetas ───────────────────────────────────────────────────────────────── */
function portada(c, w) {
  const movil = w < 600, x = movil ? 24 : 40;
  const cifras = [["uptime", "2+ años", "en producción"], ["rol actual", "QA", "en Lãberit"], ["servicios", "3", "en producción"], ["región", "vlc-es", "también en remoto"]];
  let o = "", y = movil ? 42 : 52;
  o += punto(x + 4, y - 4, c.ok) + texto("mono", "lacruz@producción · vlc-es", 13, x + 18, y, c.suave);
  y += movil ? 44 : 50;
  o += texto("mono", "$", 16, x, y, c.acento) + texto("mono", "whoami", 16, x + 20, y, c.suave);
  const s = movil ? 50 : 62;
  y += s * 1.05;
  o += texto("titulo", "Juan Carlos", s, x - 2, y, c.tinta, -0.5);
  y += s * 1.04;
  o += texto("titulo", "Lacruz", s, x - 2, y, c.tinta, -0.5);
  o += `<rect class="cursor" x="${x + ancho("titulo", "Lacruz", s, -0.5) + 8}" y="${y - s * 0.68}" width="${s * 0.09}" height="${s * 0.72}" fill="${c.acento}"/>`;
  const [p, fin] = parrafo([
    ["fuerte", c.tinta, "Desarrollador full stack y QA"],
    ["texto", c.suave, "en Valencia. Dos años construyendo un CRM en producción, ahora en QA, y un producto propio llevado de la base de datos al servidor."],
  ], 17, x, y + 42, movil ? w - 2 * x : 500, 27);
  o += p; y = fin + 36;

  if (!movil) {
    const fw = 212, fh = 282, fx = w - x - fw, fy = 40;
    o += `<clipPath id="f"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="10"/></clipPath><image href="${foto("juan-carlos")}" x="${fx}" y="${fy}" width="${fw}" height="${fh}" preserveAspectRatio="xMidYMid slice" clip-path="url(#f)"/><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="10" fill="none" stroke="${c.borde}"/>`;
    const ew = ancho("mono", "estado: operativo", 12) + 42;
    o += `<rect x="${fx - 24}" y="${fy + fh - 22}" width="${ew}" height="36" rx="7" fill="${c.carta}" stroke="${c.borde}"/>` + punto(fx - 6, fy + fh - 4, c.ok)
      + texto("mono", "estado:", 12, fx + 8, fy + fh, c.suave) + texto("mono", "operativo", 12, fx + 8 + ancho("mono", "estado: ", 12), fy + fh, c.ok);
    y = Math.max(y, fy + fh + 44);
  }
  const col = movil ? 2 : 4, cw = (w - 2 * x) / col, ch = 96, fil = 4 / col;
  o += `<rect x="${x}" y="${y}" width="${w - 2 * x}" height="${ch * fil}" rx="10" fill="${c.carta}" stroke="${c.borde}"/>`;
  for (let i = 1; i < col; i++) o += `<path d="M${x + cw * i} ${y}v${ch * fil}" stroke="${c.borde}"/>`;
  if (fil > 1) o += `<path d="M${x} ${y + ch}h${w - 2 * x}" stroke="${c.borde}"/>`;
  cifras.forEach(([k, v, d], i) => {
    const px = x + cw * (i % col) + 18, py = y + ch * Math.floor(i / col);
    o += texto("mono", k.toUpperCase(), 11, px, py + 26, c.tenue, 1) + texto("titulo", v, 25, px, py + 56, c.acento) + texto("texto", d, 13.5, px, py + 78, c.suave);
  });
  const h = Math.ceil(y + ch * fil + (movil ? 24 : 36));
  // El entramado de la marca, que se desvanece hacia abajo
  const hilos = `<defs><pattern id="h" width="240" height="240" patternUnits="userSpaceOnUse"><g fill="none" stroke="${c.acento}" stroke-width="1.1"><path d="M0 40c40-8 80 8 120 0s80-8 120 0" opacity=".55"/><path d="M0 120c40 8 80-8 120 0s80 8 120 0" opacity=".35"/><path d="M0 200c40-6 80 6 120 0s80-6 120 0" opacity=".5"/><path d="M40 0c-8 40 8 80 0 120s-8 80 0 120" opacity=".45"/><path d="M120 0c8 40-8 80 0 120s8 80 0 120" opacity=".3"/><path d="M200 0c-6 40 6 80 0 120s-6 80 0 120" opacity=".5"/></g></pattern><linearGradient id="g" x2="0" y2="1"><stop offset=".2" stop-color="#fff"/><stop offset=".95" stop-color="#000"/></linearGradient><mask id="m"><rect width="${w}" height="${h}" fill="url(#g)"/></mask></defs>`;
  return hoja(w, h, hilos + marco(w, h, c.fondo, c.borde) + `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="11" fill="url(#h)" mask="url(#m)" opacity=".35"/>` + o);
}

const cabecera = (c, servicio, x, y, der) => {
  const t = "en producción", w = ancho("mono", t, 12.5);
  return texto("mono", servicio, 12.5, x, y, c.tenue) + punto(der - w - 12, y - 4, c.ok) + texto("mono", t, 12.5, der - w, y, c.ok);
};
const enlace = (c, t, x, y) => {
  const w = ancho("monoFuerte", t, 14);
  return texto("monoFuerte", t, 14, x, y, c.acento) + flecha(x + w + 8, y, c.acento) + `<path d="M${x} ${y + 6}h${w + 17}" stroke="${c.acento}"/>`;
};

function sobreio(c, w, tema) {
  const movil = w < 600, x = movil ? 24 : 32, der = movil ? w - x : w - 268;
  const max = der - x;
  let o = cabecera(c, "svc-sobreio", x, 38, der), y = 74;
  o += texto("mono", "PROYECTO PRINCIPAL", 11.5, x, y, c.acento, 1.4);
  y += 46; o += texto("titulo", "Sobre-IO", 42, x, y, c.tinta);
  let p; [p, y] = parrafo([["texto", c.suave, "Presupuesto por sobres para el hogar, en Android y en el navegador. Gratis y sin anuncios."]], 17, x, y + 36, max, 26); o += p;
  y += 10;
  for (const t of ["Un solo código Kotlin para Android y la web.", "El dinero se calcula en PostgreSQL, con pruebas en cada cambio.", "Supabase autoalojado en mi propio servidor."]) {
    y += 28; o += texto("mono", "+", 15, x, y, c.acento);
    [p, y] = parrafo([["texto", c.suave, t]], 15, x + 20, y, max - 20, 22); o += p;
  }
  [p, y] = etiquetas([["Kotlin", "kotlin"], ["Compose", "jetpackcompose"], ["Supabase", "supabase"], ["PostgreSQL", "postgresql"], ["Astro", "astro"]], x, y + 24, max, { tinta: c.suave, borde: c.borde }); o += p;
  y += 38; o += enlace(c, "sobreio.entramaes.com", x, y);
  const h = Math.ceil(y + 30);
  let tel = "";
  if (!movil) {
    const px = w - 236, pw = 236, tw = 172, tx = px + (pw - tw) / 2, th = tw * (1867 / 840);
    tel = `<clipPath id="p"><path d="M${px} 1H${w - 13}a12 12 0 0 1 12 12V${h - 13}a12 12 0 0 1-12 12H${px}z"/></clipPath><clipPath id="q"><rect x="${tx}" y="44" width="${tw}" height="${th}" rx="20"/></clipPath><g clip-path="url(#p)"><rect x="${px}" width="${pw}" height="${h}" fill="${c.carta2}"/><rect x="${tx - 6}" y="38" width="${tw + 12}" height="${th + 12}" rx="26" fill="#0f0d0b"/><image href="${foto("sobreio-" + tema)}" x="${tx}" y="44" width="${tw}" height="${th}" clip-path="url(#q)"/></g>`;
  }
  return hoja(w, h, marco(w, h, c.carta, c.borde) + tel + o);
}

function proyecto(c, { servicio, nombre, frase, pila, url }) {
  const w = 412, h = 290, x = 24;
  let o = cabecera(c, servicio, x, 38, w - x) + texto("titulo", nombre, 31, x, 86, c.tinta);
  o += parrafo([["texto", c.suave, frase]], 16, x, 118, w - 2 * x, 25)[0];
  o += etiquetas(pila, x, 200, w - 2 * x, { tinta: c.suave, borde: c.borde })[0];
  return hoja(w, h, marco(w, h, c.carta, c.borde) + o + enlace(c, url, x, h - 28));
}

const pila = [
  ["frontend", [["TypeScript", "typescript"], ["React", "react"], ["Next.js", "nextdotjs"], ["Tailwind CSS", "tailwindcss"], ["Astro", "astro"]]],
  ["móvil", [["Kotlin", "kotlin"], ["Compose Multiplatform", "jetpackcompose"]]],
  ["backend", [["Node.js", "nodedotjs"], ["NestJS", "nestjs"], ["Express", "express"]]],
  ["datos", [["PostgreSQL", "postgresql"], ["MongoDB", "mongodb"], ["Supabase", "supabase"]]],
  ["calidad", [["Vitest", "vitest"], ["Jest", "jest"], ["pgTAP"], ["Playwright (en curso)"]]],
  ["infra", [["Docker", "docker"], ["Caddy", "caddy"], ["GitHub Actions", "githubactions"], ["Ansible", "ansible"], ["Prometheus", "prometheus"], ["Grafana", "grafana"]]],
  ["ia", [["Claude Code", "claude"], ["revisar lo generado: siempre"]]],
];
/** Color de marca, aclarado hasta que se lea sobre el terminal oscuro; los logos negros van en claro. */
const marca = (slug) => {
  const n = si["si" + slug[0].toUpperCase() + slug.slice(1)].hex;
  let rgb = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  if (Math.max(...rgb) < 60) return T.tinta;
  const luz = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  while (luz(rgb) < 120) rgb = rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.12)));
  return `rgb(${rgb.join(" ")})`;
};
function terminal(c, w) {
  const movil = w < 600, x = movil ? 22 : 28, col = movil ? 0 : 104;
  let o = ["#e0705a", "#e6b06a", "#8fd19e"].map((k, i) => `<circle cx="${x + 6 + i * 18}" cy="23" r="5.5" fill="${k}"/>`).join("");
  o += texto("mono", "lacruz/package.json", 13, x + 66, 27.5, T.suave) + `<path d="M1 46h${w - 2}" stroke="${T.borde}"/>`;
  let y = 68, p;
  for (const [g, lista] of pila) {
    o += texto("mono", `"${g}"`, 14, x, y + 19, T.acento);
    [p, y] = etiquetas(lista, x + col, movil ? y + 30 : y, w - 2 * x - col, { tinta: T.tinta, borde: T.borde, fondo: T.chip, color: marca }, movil ? 13 : 12);
    o += p; y += movil ? 18 : 14;
  }
  const h = Math.ceil(y + 10);
  return hoja(w, h, marco(w, h, c.term, T.borde) + o);
}

function boton(c, t, principal) {
  const w = Math.ceil(ancho("fuerte", t, 15) + (principal ? 44 : 60)), k = principal ? c.sobreAcento : c.tinta;
  return hoja(w, 44, `<rect x=".5" y=".5" width="${w - 1}" height="43" rx="8" fill="${principal ? c.acento : c.carta}" stroke="${principal ? c.acento : c.borde}"/>` + texto("fuerte", t, 15, 22, 27.5, k) + (principal ? "" : flecha(w - 30, 27, k)));
}

for (const [tema, c] of Object.entries(temas)) {
  const guarda = (n, svg) => writeFileSync(`img/${n}-${tema}.svg`, svg);
  for (const [suf, w] of [["", 828], ["-movil", 412]]) {
    guarda("portada" + suf, portada(c, w));
    guarda("sobreio" + suf, sobreio(c, w, tema));
    guarda("tecnologias" + suf, terminal(c, w));
  }
  guarda("entramaes", proyecto(c, { servicio: "svc-entramaes", nombre: "Entramaes", frase: "Mi estudio: webs y aplicaciones a medida para freelancers y pequeños negocios.", pila: [["Astro", "astro"], ["TypeScript", "typescript"], ["Caddy", "caddy"]], url: "entramaes.com" }));
  guarda("portafolio", proyecto(c, { servicio: "svc-portafolio", nombre: "Portafolio", frase: "Mi carrera como un sistema en producción, con una API pública a la que puedes hacer curl.", pila: [["Next.js", "nextdotjs"], ["Tailwind CSS", "tailwindcss"], ["Docker", "docker"]], url: "portafolio.entramaes.com" }));
  guarda("contactar", boton(c, "Contactar", true));
  guarda("linkedin", boton(c, "LinkedIn", false));
  guarda("codigo", boton(c, "Código del portafolio", false));
}
