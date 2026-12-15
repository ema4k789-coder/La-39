"use strict";
// Aplica los cambios subidos por la app EP39 Edicion sobre la base cifrada del sitio.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const RAIZ = process.cwd();
const PENDIENTES = path.join(RAIZ, "cambios", "pendientes");
const { subtle } = crypto.webcrypto;
const enc = texto => new TextEncoder().encode(texto);
const b64 = bytes => Buffer.from(bytes).toString("base64");

function leerGlobal(texto, nombre) {
  const marca = "window." + nombre;
  const inicio = texto.indexOf(marca);
  if (inicio < 0) throw new Error("No encontre " + marca);
  let cuerpo = texto.slice(texto.indexOf("=", inicio) + 1).trim();
  if (cuerpo.endsWith(";")) cuerpo = cuerpo.slice(0, -1).trim();
  return JSON.parse(cuerpo);
}

function leerLlaves() {
  const texto = fs.readFileSync(path.join(RAIZ, "llaves.js"), "utf8");
  return JSON.parse(texto.slice(texto.indexOf("=") + 1).trim().replace(/;$/, ""));
}

async function descifrar(nombre, llaves, claveCrypto) {
  const archivo = llaves.archivos[nombre];
  const abierto = await subtle.decrypt({
    name: "AES-GCM",
    iv: Buffer.from(archivo.iv, "base64"),
    additionalData: enc(`EP39|archivo|${nombre}|${llaves.generacion}`)
  }, claveCrypto, fs.readFileSync(path.join(RAIZ, archivo.ruta)));
  return JSON.parse(Buffer.from(abierto).toString("utf8"));
}

async function cifrar(texto, nombre, generacion, claveCrypto) {
  const iv = crypto.randomBytes(12);
  const contenido = await subtle.encrypt({
    name: "AES-GCM",
    iv,
    additionalData: enc(`EP39|archivo|${nombre}|${generacion}`)
  }, claveCrypto, enc(texto));
  return { iv: b64(iv), contenido: Buffer.from(contenido) };
}

function aplicarDelta(base, delta) {
  const datos = base.datos;
  const coleccion = datos.datos;
  const features = coleccion.features;
  const porId = new Map(features.map(f => [String(f.properties.persona_id), f]));
  let agregados = 0, modificados = 0, eliminados = 0;
  const quitar = new Set((delta.eliminados || []).map(String));
  if (quitar.size) {
    const antes = features.length;
    coleccion.features = features.filter(f => !quitar.has(String(f.properties.persona_id)));
    eliminados = antes - coleccion.features.length;
  }
  for (const cambio of delta.modificados || []) {
    const id = String(cambio.persona_id);
    const actual = coleccion.features.find(f => String(f.properties.persona_id) === id);
    if (!actual) continue;
    if (cambio.properties) actual.properties = Object.assign({}, actual.properties, cambio.properties);
    if (cambio.geometry) actual.geometry = cambio.geometry;
    modificados++;
  }
  for (const nuevo of delta.agregados || []) {
    const id = String(nuevo && nuevo.properties && nuevo.properties.persona_id);
    if (!id || porId.has(id)) continue;
    if (!coleccion.features.some(f => String(f.properties.persona_id) === id)) {
      coleccion.features.push(nuevo);
      agregados++;
    }
  }
  if (agregados || modificados || eliminados) {
    datos.revision = (Number(datos.revision) || 0) + 1;
  }
  if (delta.anio && Number(delta.anio) !== Number(datos.anio)) datos.anio = Number(delta.anio);
  if (delta.anio_egreso && Number(delta.anio_egreso) !== Number(datos.anio_egreso)) datos.anio_egreso = Number(delta.anio_egreso);
  return { agregados, modificados, eliminados };
}

if (!process.env.EP39_CLAVES) {
  console.log("Falta el secreto EP39_CLAVES; no se aplica nada.");
  process.exit(0);
}
if (!fs.existsSync(PENDIENTES)) {
  console.log("Sin cambios pendientes.");
  process.exit(0);
}
const pendientes = fs.readdirSync(PENDIENTES).filter(f => f.endsWith(".json")).sort();
if (!pendientes.length) {
  console.log("Sin cambios pendientes.");
  process.exit(0);
}

const claves = JSON.parse(process.env.EP39_CLAVES);
const claveCrypto = await subtle.importKey("raw", Buffer.from(claves.clave, "base64"),
  "AES-GCM", false, ["encrypt", "decrypt"]);
const llaves = leerLlaves();
const base = await descifrar("datos-iniciales", llaves, claveCrypto);
let total = { agregados: 0, modificados: 0, eliminados: 0 };
const procesados = [];
for (const archivo of pendientes) {
  const delta = JSON.parse(fs.readFileSync(path.join(PENDIENTES, archivo), "utf8"));
  const r = aplicarDelta(base, delta);
  total.agregados += r.agregados;
  total.modificados += r.modificados;
  total.eliminados += r.eliminados;
  procesados.push({ archivo, ...r });
  fs.unlinkSync(path.join(PENDIENTES, archivo));
}

const cambio = total.agregados || total.modificados || total.eliminados;
if (cambio) {
  const nombre = "datos-iniciales";
  const resultado = await cifrar(JSON.stringify({ global: "DATOS_INICIALES", datos: base.datos }),
    nombre, llaves.generacion, claveCrypto);
  fs.writeFileSync(path.join(RAIZ, "datos-cifrados", nombre + ".bin"), resultado.contenido);
  llaves.archivos[nombre].iv = resultado.iv;
  const padron = await descifrar("padron-inicial", llaves, claveCrypto);
  const datosId = Buffer.from(await subtle.digest("SHA-256",
    enc(JSON.stringify(base) + JSON.stringify(padron)))).toString("hex").slice(0, 16);
  llaves.datosId = datosId;
  fs.writeFileSync(path.join(RAIZ, "llaves.js"),
    "\"use strict\";\n// Generado por acceso/generar.mjs. No editar a mano.\n" +
    "window.LLAVES_EP39 = " + JSON.stringify(llaves, null, 2) + ";\n");
  const sw = fs.readFileSync(path.join(RAIZ, "sw.js"), "utf8");
  const nueva = sw.replace(/-r(\d+)/, (m, n) => "-r" + (Number(n) + 1));
  if (nueva !== sw) fs.writeFileSync(path.join(RAIZ, "sw.js"), nueva);
}
fs.mkdirSync(path.join(RAIZ, "cambios", "resultados"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, "cambios", "resultados", "ultimo.json"),
  JSON.stringify({ ok: true, fecha: new Date().toISOString(), procesados, total, revision: base.datos.revision }, null, 2));
console.log("Cambios aplicados:", JSON.stringify(total), "revision", base.datos.revision);
