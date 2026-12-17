"use strict";
// Calificaciones de Educación Primaria PBA: escalas, opciones, promedios y
// planilla de exportación compartidas por la app principal y el Padrón.
(function(root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.CalificacionesApp = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function() {
  const AREAS = [
    { id: "practicas_lenguaje", nombre: "Prácticas del Lenguaje", sigla: "PDL" },
    { id: "matematica", nombre: "Matemática", sigla: "MAT" },
    { id: "ciencias_sociales", nombre: "Ciencias Sociales", sigla: "CS" },
    { id: "ciencias_naturales", nombre: "Ciencias Naturales", sigla: "CN" },
    { id: "educacion_artistica", nombre: "Educación Artística", sigla: "EA" },
    { id: "ingles", nombre: "Inglés", sigla: "ING", soloSegundo: true },
    { id: "educacion_fisica", nombre: "Educación Física", sigla: "EF" }
  ];
  const CONCEPTUAL = ["Desaprobado", "Regular", "Bueno", "Muy Bueno", "Sobresaliente"];
  const NUMERICA = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
  const SIGLAS_INTENSIFICACION = [
    { codigo: "PEE", etiqueta: "PEE – Período Extendido de la Enseñanza" },
    { codigo: "AP", etiqueta: "AP – Anticipación y Profundización" },
    { codigo: "SPA", etiqueta: "SPA – Sistema de Promoción Acompañada" },
    { codigo: "I", etiqueta: "I – Intensificación" }
  ];
  const OBSERVACIONES = [
    "Aprobado", "En proceso", "Requiere acompañamiento", "Asistencia irregular", "Destacado",
    "PEE – Período Extendido de la Enseñanza", "AP – Anticipación y Profundización",
    "SPA – Sistema de Promoción Acompañada", "I – Intensificación"
  ];
  const CAMPOS = ["t1", "t2", "t3", "final"];

  function texto(valor) {
    return valor === undefined || valor === null ? "" : String(valor).trim();
  }

  function normalizarComparacion(valor) {
    return texto(valor).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function gradoNumero(grado) {
    const match = String(grado === undefined || grado === null ? "" : grado).match(/[1-6]/);
    return match ? Number(match[0]) : 0;
  }

  function esSegundoCiclo(grado) {
    return gradoNumero(grado) >= 4;
  }

  function areasParaGrado(grado) {
    const segundo = esSegundoCiclo(grado);
    return AREAS.filter(area => !area.soloSegundo || segundo);
  }

  function escalaParaGrado(grado) {
    return esSegundoCiclo(grado) ? NUMERICA : CONCEPTUAL;
  }

  function esNotaNumerica(valor) {
    const limpio = texto(valor);
    return /^(10|[1-9])$/.test(limpio) ? Number(limpio) : NaN;
  }

  function notaConceptual(valor) {
    const clave = normalizarComparacion(valor);
    return CONCEPTUAL.find(opcion => normalizarComparacion(opcion) === clave) || "";
  }

  function normalizarCampo(valor, grado, esFinal) {
    const limpio = texto(valor);
    if (!limpio) return "";
    if (esSegundoCiclo(grado)) {
      if (/^(10|[1-9])$/.test(limpio)) return limpio;
      return esFinal ? limpio.slice(0, 40) : "";
    }
    const conceptual = notaConceptual(limpio);
    if (conceptual) return conceptual;
    return esFinal ? limpio.slice(0, 40) : "";
  }

  function normalizarIntensificacion(valor) {
    const clave = texto(valor).toUpperCase();
    return SIGLAS_INTENSIFICACION.some(opcion => opcion.codigo === clave) ? clave : "";
  }

  function normalizarObservaciones(valor) {
    const lista = Array.isArray(valor) ? valor : texto(valor).split(";");
    const activas = new Set(lista.map(normalizarComparacion).filter(Boolean));
    return OBSERVACIONES.filter(opcion => activas.has(normalizarComparacion(opcion)));
  }

  function registroVacio() {
    const areas = {};
    AREAS.forEach(area => { areas[area.id] = { t1: "", t2: "", t3: "", final: "" }; });
    return { areas, intensificacion: "", observaciones: [] };
  }

  function normalizarRegistro(valor, grado) {
    const origen = valor && typeof valor === "object" && !Array.isArray(valor) ? valor : {};
    const areasOrigen = origen.areas && typeof origen.areas === "object" ? origen.areas : {};
    const areas = {};
    areasParaGrado(grado).forEach(area => {
      const fuente = areasOrigen[area.id] && typeof areasOrigen[area.id] === "object" ? areasOrigen[area.id] : {};
      areas[area.id] = {};
      CAMPOS.forEach(campo => {
        areas[area.id][campo] = normalizarCampo(fuente[campo], grado, campo === "final");
      });
    });
    return {
      areas,
      intensificacion: normalizarIntensificacion(origen.intensificacion),
      observaciones: normalizarObservaciones(origen.observaciones)
    };
  }

  // Valida sin conocer el grado (sirve para años anteriores guardados en la ficha).
  function normalizarRegistroGenerico(valor) {
    const origen = valor && typeof valor === "object" && !Array.isArray(valor) ? valor : {};
    const areasOrigen = origen.areas && typeof origen.areas === "object" ? origen.areas : {};
    const areas = {};
    AREAS.forEach(area => {
      const fuente = areasOrigen[area.id] && typeof areasOrigen[area.id] === "object" ? areasOrigen[area.id] : {};
      areas[area.id] = {};
      CAMPOS.forEach(campo => {
        const limpio = texto(fuente[campo]).slice(0, 40);
        if (!limpio) {
          areas[area.id][campo] = "";
        } else if (notaConceptual(limpio)) {
          areas[area.id][campo] = notaConceptual(limpio);
        } else if (/^(10|[1-9])$/.test(limpio)) {
          areas[area.id][campo] = limpio;
        } else {
          areas[area.id][campo] = campo === "final" ? limpio : "";
        }
      });
    });
    return {
      areas,
      intensificacion: normalizarIntensificacion(origen.intensificacion),
      observaciones: normalizarObservaciones(origen.observaciones)
    };
  }

  function normalizarMapa(valor) {
    if (!valor || typeof valor !== "object" || Array.isArray(valor)) return {};
    const mapa = {};
    Object.keys(valor).forEach(anio => {
      if (!/^\d{4}$/.test(String(anio))) return;
      const registro = normalizarRegistroGenerico(valor[anio]);
      const tieneAlgo = Object.keys(registro.areas).some(id =>
        CAMPOS.some(campo => registro.areas[id][campo])) ||
        registro.intensificacion || registro.observaciones.length;
      if (tieneAlgo) mapa[String(anio)] = registro;
    });
    return mapa;
  }

  function promedioMateriaCrudo(registro, areaId, grado) {
    if (!esSegundoCiclo(grado)) return null;
    const area = registro && registro.areas && registro.areas[areaId];
    if (!area) return null;
    const notas = ["t1", "t2", "t3"].map(campo => esNotaNumerica(area[campo]));
    if (notas.some(nota => !Number.isFinite(nota))) return null;
    return (notas[0] + notas[1] + notas[2]) / 3;
  }

  function promedioMateria(registro, areaId, grado) {
    const bruto = promedioMateriaCrudo(registro, areaId, grado);
    return bruto === null ? null : Math.round(bruto * 100) / 100;
  }

  function promedioGeneral(registro, grado) {
    if (!esSegundoCiclo(grado)) return null;
    const areas = areasParaGrado(grado);
    const promedios = areas.map(area => promedioMateriaCrudo(registro, area.id, grado));
    if (!promedios.length || promedios.some(promedio => promedio === null)) return null;
    const total = promedios.reduce((suma, promedio) => suma + promedio, 0) / promedios.length;
    return Math.round(total * 100) / 100;
  }

  function formatearPromedio(valor) {
    return valor === null || valor === undefined ? "—" : valor.toFixed(2).replace(".", ",");
  }

  function crearElemento(etiqueta, clase, contenido) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (contenido !== undefined && contenido !== null) elemento.textContent = String(contenido);
    return elemento;
  }

  function crearSeccion(opciones) {
    opciones = opciones || {};
    const anio = texto(opciones.anio) || String(new Date().getFullYear());
    let gradoActual = texto(opciones.grado) || "1";
    let registro = normalizarRegistro(opciones.valor, gradoActual);
    const avisar = typeof opciones.onChange === "function" ? opciones.onChange : function() {};
    const raiz = crearElemento("section", "calificaciones");
    const idBase = "cal-" + Math.random().toString(36).slice(2, 8);

    function emitir() {
      avisar(normalizarRegistro(registro, gradoActual));
    }

    function actualizarPromedios() {
      if (!esSegundoCiclo(gradoActual)) return;
      areasParaGrado(gradoActual).forEach(area => {
        const celda = raiz.querySelector('[data-promedio="' + area.id + '"]');
        if (celda) celda.textContent = formatearPromedio(promedioMateria(registro, area.id, gradoActual));
      });
      const general = raiz.querySelector(".cal-general");
      if (general) general.textContent = formatearPromedio(promedioGeneral(registro, gradoActual));
    }

    function crearSelector(areaId, campo, valor, esFinal) {
      const selector = crearElemento("select", "cal-select" + (esFinal ? " cal-final" : ""));
      selector.setAttribute("aria-label", AREAS.find(area => area.id === areaId).nombre + " " +
        (esFinal ? "informe final" : ({ t1: "1° trimestre", t2: "2° trimestre", t3: "3° trimestre" }[campo])));
      selector.appendChild(new Option("—", ""));
      escalaParaGrado(gradoActual).forEach(opcion => selector.appendChild(new Option(opcion, opcion)));
      if (esFinal) selector.appendChild(new Option("Otro (manual)", "__manual__"));
      const opcionesValidas = escalaParaGrado(gradoActual);
      let manual = esFinal && valor && !opcionesValidas.includes(valor);
      selector.value = manual ? "__manual__" : (opcionesValidas.includes(valor) ? valor : "");
      let entradaManual = null;
      if (esFinal) {
        entradaManual = crearElemento("input", "cal-manual");
        entradaManual.type = "text";
        entradaManual.maxLength = 40;
        entradaManual.placeholder = "Nota o concepto";
        entradaManual.value = manual ? valor : "";
        entradaManual.hidden = !manual;
        entradaManual.setAttribute("aria-label", "Informe final manual");
        entradaManual.addEventListener("input", () => {
          registro.areas[areaId].final = entradaManual.value.trim().slice(0, 40);
          emitir();
        });
        selector.addEventListener("change", () => {
          if (selector.value === "__manual__") {
            entradaManual.hidden = false;
            entradaManual.focus();
            registro.areas[areaId].final = entradaManual.value.trim().slice(0, 40);
          } else {
            entradaManual.hidden = true;
            entradaManual.value = "";
            registro.areas[areaId].final = selector.value;
          }
          emitir();
        });
      } else {
        selector.addEventListener("change", () => {
          registro.areas[areaId][campo] = selector.value;
          actualizarPromedios();
          emitir();
        });
      }
      const contenedor = document.createElement("div");
      contenedor.className = "cal-celda";
      contenedor.appendChild(selector);
      if (entradaManual) contenedor.appendChild(entradaManual);
      return contenedor;
    }

    function render() {
      raiz.textContent = "";
      const cabecera = crearElemento("div", "cal-cabecera");
      const titulo = crearElemento("strong", null, "Calificaciones " + anio);
      const escala = crearElemento("span", "cal-escala", esSegundoCiclo(gradoActual)
        ? "Segundo ciclo · escala 1 a 10 · aprueba desde 7"
        : "Primer ciclo · escala conceptual");
      cabecera.append(titulo, escala);
      raiz.appendChild(cabecera);

      const scroll = crearElemento("div", "cal-scroll");
      const tabla = crearElemento("table", "cal-tabla");
      const thead = document.createElement("thead");
      const filaTitulos = document.createElement("tr");
      ["Área", "1° trim.", "2° trim.", "3° trim.", "Informe final", "Prom."].forEach(tituloColumna => {
        filaTitulos.appendChild(crearElemento("th", null, tituloColumna));
      });
      thead.appendChild(filaTitulos);
      tabla.appendChild(thead);

      const tbody = document.createElement("tbody");
      areasParaGrado(gradoActual).forEach(area => {
        const fila = document.createElement("tr");
        fila.appendChild(crearElemento("th", "cal-area", area.nombre));
        ["t1", "t2", "t3", "final"].forEach(campo => {
          const celda = document.createElement("td");
          celda.appendChild(crearSelector(area.id, campo, registro.areas[area.id][campo], campo === "final"));
          fila.appendChild(celda);
        });
        const promedio = crearElemento("td", "cal-prom", "—");
        promedio.dataset.promedio = area.id;
        fila.appendChild(promedio);
        tbody.appendChild(fila);
      });
      tabla.appendChild(tbody);

      const tfoot = document.createElement("tfoot");
      const filaGeneral = document.createElement("tr");
      const tituloGeneral = crearElemento("th", "cal-general-titulo", "Promedio general");
      tituloGeneral.colSpan = 5;
      filaGeneral.appendChild(tituloGeneral);
      filaGeneral.appendChild(crearElemento("td", "cal-general", "—"));
      tfoot.appendChild(filaGeneral);
      tabla.appendChild(tfoot);
      scroll.appendChild(tabla);
      raiz.appendChild(scroll);

      const bloqueObs = crearElemento("div", "cal-obs");
      const labelIntensidad = crearElemento("label", "cal-intensidad");
      labelIntensidad.appendChild(crearElemento("span", null, "Intensificación"));
      const selectIntensidad = document.createElement("select");
      selectIntensidad.setAttribute("aria-label", "Intensificación");
      selectIntensidad.appendChild(new Option("Sin intensificación", ""));
      SIGLAS_INTENSIFICACION.forEach(opcion => selectIntensidad.appendChild(new Option(opcion.etiqueta, opcion.codigo)));
      selectIntensidad.value = registro.intensificacion;
      selectIntensidad.addEventListener("change", () => {
        registro.intensificacion = normalizarIntensificacion(selectIntensidad.value);
        emitir();
      });
      labelIntensidad.appendChild(selectIntensidad);
      bloqueObs.appendChild(labelIntensidad);

      const grupoObs = crearElemento("fieldset", "cal-observaciones");
      grupoObs.appendChild(crearElemento("legend", null, "Observaciones"));
      const listaObs = crearElemento("div", "cal-obs-lista");
      OBSERVACIONES.forEach(opcion => {
        const etiqueta = crearElemento("label", "cal-obs-opcion");
        const casilla = document.createElement("input");
        casilla.type = "checkbox";
        const clave = normalizarComparacion(opcion);
        casilla.checked = registro.observaciones.some(actual => normalizarComparacion(actual) === clave);
        etiqueta.classList.toggle("activa", casilla.checked);
        casilla.addEventListener("change", () => {
          const activas = new Set(registro.observaciones.map(normalizarComparacion));
          if (casilla.checked) activas.add(clave); else activas.delete(clave);
          registro.observaciones = OBSERVACIONES.filter(item => activas.has(normalizarComparacion(item)));
          etiqueta.classList.toggle("activa", casilla.checked);
          emitir();
        });
        etiqueta.append(casilla, crearElemento("span", null, opcion));
        listaObs.appendChild(etiqueta);
      });
      grupoObs.appendChild(listaObs);
      bloqueObs.appendChild(grupoObs);
      raiz.appendChild(bloqueObs);
      raiz.appendChild(crearElemento("p", "cal-ayuda",
        "El informe final se elige de la escala o se escribe a mano. El promedio por materia usa los tres trimestres; el general, las 7 áreas completas."));
      actualizarPromedios();
    }

    render();
    return {
      elemento: raiz,
      anio: anio,
      leer: () => normalizarRegistro(registro, gradoActual),
      cambiarGrado: nuevoGrado => {
        gradoActual = texto(nuevoGrado) || "1";
        registro = normalizarRegistro(registro, gradoActual);
        render();
      }
    };
  }

  function ordenarAlumnos(alumnos) {
    return (alumnos || []).slice().sort((uno, otro) =>
      (gradoNumero(uno.grado) || 99) - (gradoNumero(otro.grado) || 99) ||
      texto(uno.division).localeCompare(texto(otro.division), "es", { sensitivity: "base" }) ||
      texto(uno.nombre).localeCompare(texto(otro.nombre), "es", { sensitivity: "base" }));
  }

  function hojasExcel(alumnos, anio, formatearDni) {
    const anioClave = texto(anio);
    const formatoDni = typeof formatearDni === "function" ? formatearDni : valor => texto(valor);
    const cabeceraDetalle = ["Grado", "División", "Apellido y nombre", "DNI"];
    AREAS.forEach(area => {
      ["1° trim.", "2° trim.", "3° trim.", "Final", "Prom."].forEach(sufijo => {
        cabeceraDetalle.push(area.sigla + " " + sufijo);
      });
    });
    cabeceraDetalle.push("Promedio general", "Intensificación", "Observaciones");
    const cabeceraPromedios = ["Grado", "División", "Apellido y nombre", "DNI"]
      .concat(AREAS.map(area => area.sigla + " Prom."))
      .concat(["Promedio general"]);
    const filasDetalle = [];
    const filasPromedios = [];
    ordenarAlumnos(alumnos).forEach(alumno => {
      const grado = texto(alumno.grado);
      const areasGrado = areasParaGrado(grado);
      const activas = new Set(areasGrado.map(area => area.id));
      const mapa = alumno.calificaciones && typeof alumno.calificaciones === "object" ? alumno.calificaciones : {};
      const registro = normalizarRegistro(mapa[anioClave], grado);
      const filaDetalle = [grado, texto(alumno.division), texto(alumno.nombre), formatoDni(alumno.dni)];
      const filaPromedios = [grado, texto(alumno.division), texto(alumno.nombre), formatoDni(alumno.dni)];
      AREAS.forEach(area => {
        if (!activas.has(area.id)) {
          filaDetalle.push("", "", "", "", "");
          filaPromedios.push("");
          return;
        }
        const notas = registro.areas[area.id] || {};
        const promedio = promedioMateria(registro, area.id, grado);
        filaDetalle.push(notas.t1 || "", notas.t2 || "", notas.t3 || "", notas.final || "",
          promedio === null ? "" : promedio);
        filaPromedios.push(promedio === null ? "" : promedio);
      });
      const general = promedioGeneral(registro, grado);
      filaDetalle.push(general === null ? "" : general, registro.intensificacion,
        registro.observaciones.join("; "));
      filaPromedios.push(general === null ? "" : general);
      filasDetalle.push(filaDetalle);
      filasPromedios.push(filaPromedios);
    });
    return [
      { titulo: "Calificaciones", headers: cabeceraDetalle, filas: filasDetalle },
      { titulo: "Promedios", headers: cabeceraPromedios, filas: filasPromedios }
    ];
  }

  // Edad escolar PBA: se consigna la edad cumplida al 30/6 del ciclo lectivo
  // y se mantiene fija durante todo el año (Res. DGCyE 1057/14; Manual ABC).
  function edadEscolar(nacimiento, anio) {
    let anioNac, mes, dia;
    const texto = String(nacimiento === null || nacimiento === undefined ? "" : nacimiento).trim();
    let m = texto.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
    if (m) {
      anioNac = +m[1]; mes = +m[2]; dia = +m[3];
    } else {
      m = texto.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/);
      if (m) {
        dia = +m[1]; mes = +m[2]; anioNac = +m[3];
      } else {
        m = texto.match(/^(\d{1,2})[-\/.](\d{4})$/);
        if (!m) return null;
        dia = 1; mes = +m[1]; anioNac = +m[2];
      }
      if (anioNac < 100) anioNac += 2000;
    }
    if (anioNac < 1900 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
    const fecha = new Date(Date.UTC(anioNac, mes - 1, dia));
    if (fecha.getUTCFullYear() !== anioNac || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) return null;
    const cicloNum = Number(anio);
    const ciclo = Number.isInteger(cicloNum) && cicloNum >= 1900 && cicloNum <= 2200 ? cicloNum : new Date().getFullYear();
    if (anioNac > ciclo || (anioNac === ciclo && (mes > 6 || (mes === 6 && dia > 30)))) return null;
    const edad = ciclo - anioNac - ((mes > 6 || (mes === 6 && dia > 30)) ? 1 : 0);
    return edad >= 0 && edad <= 30 ? edad : null;
  }

  function etiquetaEdad(nacimiento, anio) {
    const edad = edadEscolar(nacimiento, anio);
    return edad === null ? "" : edad + (edad === 1 ? " año" : " años");
  }

  // Sobreedad PBA: edad escolar esperada correlativa por grado (1° = 6 años ...
  // 6° = 11 años al 30/6; Res. DGCyE 1057/14 y Decreto 9813/67).
  function gradoEscolar(grado) {
    const texto = String(grado === null || grado === undefined ? "" : grado).trim();
    const m = texto.match(/^([1-6])(?:[°\s-]|$)/);
    return m ? +m[1] : null;
  }

  function edadEsperada(grado) {
    const n = gradoEscolar(grado);
    return n === null ? null : 5 + n;
  }

  function aniosSobreedad(nacimiento, grado, anio) {
    const edad = edadEscolar(nacimiento, anio);
    const esperada = edadEsperada(grado);
    if (edad === null || esperada === null) return null;
    const diferencia = edad - esperada;
    return diferencia > 0 ? diferencia : 0;
  }

  function etiquetaSobreedad(nacimiento, grado, anio) {
    const anios = aniosSobreedad(nacimiento, grado, anio);
    if (anios === null) return "";
    return anios > 0 ? "Sobreedad: " + anios + (anios === 1 ? " año" : " años") : "Sin sobreedad";
  }

  return {
    AREAS, CONCEPTUAL, NUMERICA, SIGLAS_INTENSIFICACION, OBSERVACIONES,
    esSegundoCiclo, areasParaGrado, escalaParaGrado,
    normalizarRegistro, normalizarMapa, registroVacio,
    promedioMateria, promedioGeneral, formatearPromedio,
    crearSeccion, hojasExcel, edadEscolar, etiquetaEdad,
    gradoEscolar, edadEsperada, aniosSobreedad, etiquetaSobreedad
  };
});
