"use strict";
// Sincroniza el teléfono con el sitio y publica cambios usando el código de invitación.
window.PUBLICADOR_EP39 = {"repo":"ema4k789-coder/La-39","branch":"main","entradas":{"FjAqwlh+lutcd2GqG81QeQ==":{"iv":"skPvfUUTG1CuMqWd","blob":"Txf+9KCfwQ6PjYaMpQawru99F/zimDDUXemuHLf+s86zSrkf2m2+EFKe5a8YZh8KJ0RIuOVAIsI="},"7hCc5KsaKyYu/kMYHWOfLA==":{"iv":"Blden1IN8GAucC/N","blob":"7843AwpssR0CAce2Jof300FAL5Hy69Ed4Qy4Kq5jgA5sbIqcosG+vxDf/unnKfiAmnW2Ud2SYcM="},"kuam+FY59lQuCTt2ebie6Q==":{"iv":"s/V4ImjMPZ7r2sZv","blob":"X/nZL+WVapvd5kOAKjMXh83SODeg/kkhyukSvKPuKLMIBD9aAqKZxuVINrjOPE5UE2o95Fw4WFM="},"Csuq8XJe3SENjttLyGCi8g==":{"iv":"adltJCCJrQpAXV+U","blob":"UDiPX0O+1ZEvVE6E3wMhqaEajhzsVEwOayHH2/khbHbyiSS+WCTA+fL+NLwelZOCI4Hk7pEh4sI="},"Y72bIynw3Ltw0DLbdrMk3A==":{"iv":"/XOuzux5ZernNQF9","blob":"jLUIzmfa5QeAOJ4pjsxbi5Zy3lUqXDjk9+IqXBOT1HQJRlNGNe4IT5ZhjubSw3RV2U5wwsLayRE="},"jCaKQgEvrJMIqbP4wv2liQ==":{"iv":"FxhUQLP4A5br8uJ1","blob":"QxfKVWKokhUYrXKD+o4SPAYzBiDACpR1M31Hrpr8GbqKxztg9F4gA8hJI4Gn5W7jh1SdCut97H8="},"StQfYUCuUBMVcVgvmO6ssg==":{"iv":"Z/xAzo8U1k5RiiwQ","blob":"TpQDggU9DebZgbzMCnH9wM9whXDicOnqqmgN26K1D3FbXWzFwqy476nurMI5Ttw5u6qnWrViqIY="},"qk/NTllNW6Np0UMI8DMJ2Q==":{"iv":"ngE95GWyu7MFiXfp","blob":"jyDgJDEL/mWANl8OXrP3it5JGp6Qypl1zYBV4CKkEOj/AuzvUO2r8C8os1GWrxqMQ2JIX5tO4j0="},"KGKRHaGUCobnx+ibJCZk6w==":{"iv":"jGvK739B2vBh71N9","blob":"WsClp9hwhavekmIvf8vLSByEFKALVf0WjnOd7IBnj272yAbZ8WzQlzKzCYs+vhPynzXMxzApIx0="},"1MzWt3dUI0ifR8njZjkC0Q==":{"iv":"hy85ZM9M2QjwWNIE","blob":"rpc4qlhJquHxCrdrWu+DAO0SMCDo4vxHOLE1hukmXJkMFE5qMtPU799XT1nYCYgHg9hQ+ryLFdQ="},"L3Np5ZkduX/bGu7/sjom+Q==":{"iv":"AiSS870PHYM1Mfzs","blob":"jdnTfBiBLfRsqBXGi8P8LTqoCrPucG4f+b5g28hUEH/FJqy1cQf/4TdAEsDCG1aV7g4QZ0/2fN0="}},"generacion":"20261126-6178"};
(function() {
  const CLAVE_ESTADO = "ep39-sitio-sync-v1";
  const CLAVE_ANIO_BASE = "ep39-sitio-anio-base-v1";
  const guardarAnioBase = anio => {
    const valor = Number(anio);
    if (!Number.isInteger(valor) || valor < 2000) return;
    try { localStorage.setItem(CLAVE_ANIO_BASE, String(valor)); } catch (error) {}
  };
  const anioBase = () => {
    try {
      const guardado = Number(localStorage.getItem(CLAVE_ANIO_BASE));
      if (Number.isInteger(guardado) && guardado >= 2000) return guardado;
    } catch (error) {}
    const inicial = window.DATOS_INICIALES && Number(window.DATOS_INICIALES.anio);
    return Number.isInteger(inicial) && inicial >= 2000 ? inicial : null;
  };
  const anioDePayload = payload => {
    const valor = Number(payload && payload.anio);
    return Number.isInteger(valor) && valor >= 2000 ? valor : null;
  };
  const anioDistintoDe = payload => {
    const base = anioBase(), actual = anioDePayload(payload);
    return base && actual && actual !== base ? { base, actual } : null;
  };
  const textoBytes = valor => new TextEncoder().encode(valor);
  const bytesDesdeBase64 = valor => {
    const binario = atob(String(valor || ""));
    const salida = new Uint8Array(binario.length);
    for (let i = 0; i < binario.length; i++) salida[i] = binario.charCodeAt(i);
    return salida;
  };
  const base64DesdeBytes = bytes => {
    const datos = new Uint8Array(bytes);
    let binario = "";
    for (let i = 0; i < datos.length; i++) binario += String.fromCharCode(datos[i]);
    return btoa(binario);
  };
  const hashTexto = valor => {
    let h = 2166136261;
    for (let i = 0; i < valor.length; i++) { h ^= valor.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16) + ":" + valor.length;
  };
  const estable = valor => {
    if (valor === null || typeof valor !== "object") return JSON.stringify(valor);
    if (Array.isArray(valor)) return "[" + valor.map(estable).join(",") + "]";
    return "{" + Object.keys(valor).sort().map(clave => JSON.stringify(clave) + ":" + estable(valor[clave])).join(",") + "}";
  };
  const idDe = f => String((f && f.properties && f.properties.persona_id) || "");
  const huella = f => hashTexto(estable((f && f.properties) || {}) + "|" + estable((f && f.geometry) || null));

  function leerEstadoSync() {
    try {
      const valor = JSON.parse(localStorage.getItem(CLAVE_ESTADO) || "null");
      if (valor && valor.base && typeof valor.base === "object") return valor;
    } catch (error) {}
    return null;
  }

  function guardarEstadoSync(estado) {
    try { localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado)); } catch (error) {}
  }

  function mapaHuellas(features) {
    const mapa = {};
    for (const f of features || []) {
      const id = idDe(f);
      if (id) mapa[id] = huella(f);
    }
    return mapa;
  }

  async function sincronizar(backend) {
    try {
      const llaves = window.LLAVES_EP39 || {};
      const remotoCompleto = window.DATOS_INICIALES;
      const remoto = remotoCompleto && remotoCompleto.datos;
      if (!remoto || !Array.isArray(remoto.features)) return;
      const anioRemoto = anioDePayload(remotoCompleto);
      if (!anioBase() && anioRemoto) guardarAnioBase(anioRemoto);
      const guardado = leerEstadoSync();
      if (guardado && guardado.datosId === llaves.datosId) return;
      const local = await backend.datos();
      if (!local || !local.datos || !Array.isArray(local.datos.features)) return;
      const anioLocal = anioDePayload(local);
      if (anioRemoto && anioLocal && anioLocal !== anioRemoto) return;
      const featuresLocales = local.datos.features;
      const mapaLocal = new Map(), huellasLocales = new Map(), mapaRemoto = new Map();
      for (const f of featuresLocales) {
        const id = idDe(f);
        if (id) { mapaLocal.set(id, f); huellasLocales.set(id, huella(f)); }
      }
      for (const f of remoto.features) {
        const id = idDe(f);
        if (id) mapaRemoto.set(id, f);
      }
      let base;
      if (guardado && guardado.base && typeof guardado.base === "object") {
        base = guardado.base;
      } else {
        base = {};
        for (const [id, h] of huellasLocales) base[id] = h;
      }
      const merged = [], vistas = new Set();
      const agregar = (f, id) => {
        if (id) { if (vistas.has(id)) return; vistas.add(id); }
        merged.push(f);
      };
      for (const [id, rf] of mapaRemoto) {
        if (!id) { merged.push(rf); continue; }
        const lf = mapaLocal.get(id), rh = huella(rf);
        if (!lf) {
          const bh = base[id];
          if (bh !== undefined && bh === rh) continue;
          agregar(rf, id);
        } else {
          const lh = huellasLocales.get(id), bh = base[id];
          const modificadoLocal = bh === undefined || lh !== bh;
          if (modificadoLocal) agregar(lf, id); else agregar(rf, id);
        }
      }
      for (const [id, lf] of mapaLocal) {
        if (id && vistas.has(id)) continue;
        if (id && mapaRemoto.has(id)) continue;
        if (!id) { merged.push(lf); continue; }
        const lh = huellasLocales.get(id), bh = base[id];
        if (bh !== undefined && lh === bh) continue;
        agregar(lf, id);
      }
      let mismas = merged.length === featuresLocales.length;
      if (mismas) {
        for (const f of merged) {
          const id = idDe(f);
          if (!id) continue;
          const lf = mapaLocal.get(id);
          if (!lf || huellasLocales.get(id) !== huella(f)) { mismas = false; break; }
        }
      }
      if (!mismas) {
        const paquete = {
          aplicacion: "escuela39-simple", formato: "actualizacion-datos", version: 2,
          generado: new Date().toISOString(), revision_origen: local.revision,
          anio: Number.isInteger(local.anio) ? local.anio : undefined,
          datos: {
            type: "FeatureCollection", features: merged,
            salidas: Array.isArray(local.datos.salidas) ? local.datos.salidas
              : (Array.isArray(remoto.salidas) ? remoto.salidas : [])
          }
        };
        await backend.importarActualizacion({ revision: local.revision, contenido: JSON.stringify(paquete), fusionar: false });
      }
      guardarEstadoSync({
        datosId: llaves.datosId, base: mapaHuellas(remoto.features),
        revisionSitio: remotoCompleto.revision || 0, fecha: new Date().toISOString()
      });
      if (anioRemoto) guardarAnioBase(anioRemoto);
    } catch (error) {
      console.warn("Sincronización con el sitio:", error);
    }
  }

  async function calcularDelta() {
    const estado = leerEstadoSync();
    const local = await window.ApiApp.get("/api/datos");
    const features = (local && local.datos && local.datos.features) || [];
    const anioDistinto = anioDistintoDe(local);
    if (anioDistinto) {
      return { version: 1, origen: "iphone", agregados: [], modificados: [], eliminados: [], total: 0, anioDistinto };
    }
    if (!estado) {
      return { version: 1, origen: "iphone", agregados: [], modificados: [], eliminados: [], total: 0, sinBase: true };
    }
    const base = estado.base || {};
    const actuales = new Map(), huellasActuales = new Map();
    for (const f of features) {
      const id = idDe(f);
      if (id) { actuales.set(id, f); huellasActuales.set(id, huella(f)); }
    }
    const agregados = [], modificados = [], eliminados = [];
    for (const [id, f] of actuales) {
      if (!Object.prototype.hasOwnProperty.call(base, id)) agregados.push(f);
      else if (base[id] !== huellasActuales.get(id)) {
        modificados.push({ persona_id: id, properties: f.properties, geometry: f.geometry });
      }
    }
    for (const id of Object.keys(base)) {
      if (!actuales.has(id)) eliminados.push(id);
    }
    return { version: 1, origen: "iphone", agregados, modificados, eliminados,
      total: agregados.length + modificados.length + eliminados.length };
  }

  async function marcarPublicado() {
    const local = await window.ApiApp.get("/api/datos");
    const estado = leerEstadoSync() || {};
    const features = (local && local.datos && local.datos.features) || [];
    guardarEstadoSync({
      datosId: estado.datosId, base: mapaHuellas(features),
      revisionSitio: estado.revisionSitio || 0, fecha: new Date().toISOString()
    });
    if (local && Number.isInteger(Number(local.anio)) && Number(local.anio) >= 2000 && !anioBase()) {
      guardarAnioBase(local.anio);
    }
  }

  async function obtenerToken() {
    const pub = window.AccesoApp && typeof window.AccesoApp.publicacion === "function"
      ? window.AccesoApp.publicacion() : null;
    if (!pub || !pub.llave || !pub.etiqueta) throw new Error("Falta validar el código de invitación.");
    const cfg = window.PUBLICADOR_EP39 || {};
    const llaves = window.LLAVES_EP39 || {};
    if (cfg.generacion && llaves.generacion && cfg.generacion !== llaves.generacion) {
      throw new Error("El permiso de publicación no corresponde a esta versión del sitio.");
    }
    const entrada = cfg.entradas && cfg.entradas[pub.etiqueta];
    if (!entrada) throw new Error("Este código no tiene permiso para publicar.");
    const llave = await crypto.subtle.importKey("raw", bytesDesdeBase64(pub.llave), "AES-GCM", false, ["decrypt"]);
    let plano;
    try {
      plano = await crypto.subtle.decrypt({
        name: "AES-GCM", iv: bytesDesdeBase64(entrada.iv),
        additionalData: textoBytes("EP39|publicar|" + llaves.generacion + "|" + pub.etiqueta)
      }, llave, bytesDesdeBase64(entrada.blob));
    } catch (error) {
      throw new Error("No se pudo usar el permiso de publicación con este código.");
    }
    return new TextDecoder().decode(plano);
  }

  async function publicarEnGitHub(delta) {
    const cfg = window.PUBLICADOR_EP39 || {};
    const repo = cfg.repo || "ema4k789-coder/La-39";
    const branch = cfg.branch || "main";
    const token = await obtenerToken();
    const ruta = "cambios/pendientes/cambio-" + Date.now() + ".json";
    const respuesta = await fetch("https://api.github.com/repos/" + repo + "/contents/" + ruta, {
      method: "PUT",
      headers: {
        "Authorization": "Bearer " + token,
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: "Cambio desde iPhone",
        content: base64DesdeBytes(textoBytes(JSON.stringify(delta))),
        branch
      })
    });
    const datos = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) throw new Error(datos.message || ("Error de GitHub (" + respuesta.status + ")"));
    return datos;
  }

  let dialogo = null;
  function crearDialogo() {
    if (dialogo) return dialogo;
    dialogo = document.createElement("dialog");
    dialogo.id = "publicarDialog";
    dialogo.className = "publicar-dialog";
    dialogo.innerHTML =
      '<h2>Publicar en el sitio</h2>' +
      '<p id="publicarResumen" class="publicar-resumen">Revisando cambios…</p>' +
      '<p>Solo se suben las altas, bajas y modificaciones hechas en este teléfono. El sitio se actualiza en 1–2 minutos para todos.</p>' +
      '<label id="publicarCredencial">Código de invitación<input id="publicarCodigo" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Las 6 palabras y los 2 números"></label>' +
      '<p id="publicarNota" class="publicar-nota"></p>' +
      '<p id="publicarEstado" class="publicar-estado"></p>' +
      '<div class="publicar-acciones"><button type="button" id="publicarCerrar">Cerrar</button>' +
      '<button type="button" id="publicarSubir" disabled>Subir cambios</button></div>';
    document.body.appendChild(dialogo);
    dialogo.querySelector("#publicarCerrar").addEventListener("click", () => dialogo.close());
    return dialogo;
  }

  async function abrirDialogo() {
    const dlg = crearDialogo();
    const resumen = dlg.querySelector("#publicarResumen");
    const estado = dlg.querySelector("#publicarEstado");
    const subir = dlg.querySelector("#publicarSubir");
    const credencial = dlg.querySelector("#publicarCredencial");
    const codigoInput = dlg.querySelector("#publicarCodigo");
    const nota = dlg.querySelector("#publicarNota");
    const pub = window.AccesoApp && typeof window.AccesoApp.publicacion === "function"
      ? window.AccesoApp.publicacion() : null;
    codigoInput.value = "";
    estado.textContent = "";
    subir.disabled = true;
    delete subir.dataset.ocupado;
    credencial.hidden = !!pub;
    nota.textContent = pub ? "Código de invitación validado en este teléfono."
      : "Se pide una sola vez para autorizar las publicaciones.";
    resumen.textContent = "Revisando cambios…";
    if (!dlg.open) dlg.showModal();
    try {
      const delta = await calcularDelta();
      if (delta.anioDistinto) {
        resumen.textContent = "El año en curso (" + delta.anioDistinto.actual + ") es distinto del año base del sitio (" + delta.anioDistinto.base + "). Volvé a " + delta.anioDistinto.base + " para publicar cambios.";
        subir.disabled = true;
        subir.onclick = null;
        return;
      }
      if (delta.sinBase) {
        resumen.textContent = "Abrí el sitio con internet una vez para sincronizar antes de publicar.";
        return;
      }
      resumen.textContent = delta.total > 0
        ? "Cambios para subir: " + delta.agregados.length + " altas, " + delta.modificados.length +
          " modificados, " + delta.eliminados.length + " bajas."
        : "No hay cambios nuevos desde la última publicación.";
      subir.disabled = delta.total === 0;
      subir.onclick = async () => {
        if (subir.dataset.ocupado) return;
        subir.dataset.ocupado = "1";
        subir.disabled = true;
        estado.textContent = "Preparando…";
        try {
          if (!(window.AccesoApp && typeof window.AccesoApp.publicacion === "function" && window.AccesoApp.publicacion())) {
            const codigo = codigoInput.value.trim();
            if (!codigo) throw new Error("Escribí tu código de invitación.");
            await window.AccesoApp.activarPublicacion(codigo);
            credencial.hidden = true;
            nota.textContent = "Código de invitación validado en este teléfono.";
          }
          estado.textContent = "Subiendo cambios…";
          await publicarEnGitHub(delta);
          await marcarPublicado();
          estado.textContent = "Publicado. El sitio se actualiza en 1–2 minutos.";
          resumen.textContent = "Listo: se subieron " + delta.total + " cambios.";
          refrescarBoton();
        } catch (error) {
          estado.textContent = "No se pudo publicar: " +
            (error && error.message ? error.message : "error desconocido");
          subir.disabled = false;
          delete subir.dataset.ocupado;
        }
      };
    } catch (error) {
      resumen.textContent = "No se pudieron leer los datos: " + error.message;
    }
  }

  async function refrescarBoton() {
    const boton = document.getElementById("publicarSitio");
    if (!boton || !window.ApiApp) return;
    try {
      const delta = await calcularDelta();
      if (delta.anioDistinto) {
        boton.textContent = "Publicar sitio (año " + delta.anioDistinto.actual + ")";
        boton.dataset.pendientes = "0";
        boton.title = "El año en curso no coincide con el año base del sitio (" + delta.anioDistinto.base + ")";
        return;
      }
      const total = delta.sinBase ? 0 : delta.total;
      boton.title = "Subir al sitio solo los cambios hechos en este teléfono";
      boton.textContent = total > 0 ? "Publicar sitio (" + total + ")" : "Publicar sitio";
      boton.dataset.pendientes = String(total);
    } catch (error) {}
  }

  function instalarBoton() {
    if (document.getElementById("publicarSitio")) return true;
    const tabs = document.querySelector("header .header-tabs");
    if (!tabs) return false;
    const boton = document.createElement("button");
    boton.type = "button";
    boton.id = "publicarSitio";
    boton.className = "publicar-sitio";
    boton.title = "Subir al sitio solo los cambios hechos en este teléfono";
    boton.textContent = "Publicar sitio";
    boton.addEventListener("click", abrirDialogo);
    tabs.insertBefore(boton, tabs.querySelector("#salirApp") || null);
    return true;
  }

  function iniciar() {
    const esperar = setInterval(() => {
      if (!instalarBoton()) return;
      clearInterval(esperar);
      const revisar = setInterval(() => {
        if (!window.ApiApp || !window.PublicadorApp) return;
        clearInterval(revisar);
        refrescarBoton();
      }, 300);
    }, 200);
  }

  window.PublicadorApp = { sincronizar, calcularDelta, refrescarBoton };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
