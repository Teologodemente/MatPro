/* ============================================================
   App de Matemáticas — sumas, restas, multiplicaciones y
   divisiones en columna, con llevadas, prestadas y la casita.
   ============================================================ */

/* ---------- Utilidades ---------- */
const $ = (id) => document.getElementById(id);

function digitos(n) {
  // Devuelve los dígitos de n de unidades hacia arriba:
  // digitos(47) -> [7, 4]
  return String(Math.abs(n)).split("").reverse().map(Number);
}

const VALOR_POS = [1, 10, 100, 1000, 10000, 100000];
function nombrePos(i) {
  return ["unidades", "decenas", "centenas", "unidades de millar", "decenas de millar", "centenas de millar"][i] || `posición ${i}`;
}

/* ---------- SUMA con llevadas (N renglones) ---------- */
function resolverSumaN(nums) {
  const pasos = [];
  const llevadas = [];
  const maxLen = Math.max(...nums.map(n => String(n).length));
  pasos.push(`Acomodamos los números en columnas: unidades con unidades, decenas con decenas…`);
  let acarreo = 0;
  for (let i = 0; i < maxLen; i++) {
    const ds = nums.map(n => digitos(n)[i] || 0);
    const suma = ds.reduce((s, v) => s + v, 0) + acarreo;
    const dig = suma % 10;
    const nueva = Math.floor(suma / 10);
    let txt = `${ds.join(" + ")}`;
    if (acarreo > 0) txt += ` + ${acarreo} (llevada)`;
    txt += ` = ${suma}`;
    if (nueva > 0) {
      pasos.push(`Columna de ${nombrePos(i)}: ${txt}. Escribo el ${dig} y llevo ${nueva} a las ${nombrePos(i + 1)}.`);
      llevadas.push({ pos: i + 1, valor: nueva });
    } else {
      pasos.push(`Columna de ${nombrePos(i)}: ${txt}. Escribo el ${dig}.`);
    }
    acarreo = nueva;
  }
  if (acarreo > 0) {
    pasos.push(`La última llevada (${acarreo}) se escribe al final: ${acarreo}.`);
  }
  const resultado = nums.reduce((s, v) => s + v, 0);
  pasos.push(`Resultado final: ${resultado}. ¡Listo! 🎉`);
  return { resultado, pasos, llevadas, llevadasTexto: "llevadas", sumandos: nums };
}

/* ---------- RESTA con prestadas (N renglones: a − b − c ...) ---------- */
function resolverRestaN(nums) {
  const pasos = [];
  const prestadas = [];

  let actual = nums[0];
  pasos.push(`Empezamos con ${actual} y le vamos restando cada número hacia abajo.`);

  for (let k = 1; k < nums.length; k++) {
    const b = nums[k];
    const da = digitos(actual), db = digitos(b);
    const len = Math.max(da.length, db.length);
    const resDigitos = [];
    let prestamo = 0;

    pasos.push(`— Paso ${k}: restar ${b}. —`);

    for (let i = 0; i < len; i++) {
      let x = (da[i] || 0) - prestamo;
      const y = db[i] || 0;

      if (x < y) {
        prestamo = 1;
        x += 10;
        prestadas.push({ pos: i + 1, valor: 1 });
        pasos.push(`Columna de ${nombrePos(i)}: como ${x - 10} es menor que ${y}, pido prestado 1 a las ${nombrePos(i + 1)}: ahora tengo ${x}.`);
      } else {
        prestamo = 0;
      }

      const dif = x - y;
      resDigitos.push(dif);
      pasos.push(`Columna de ${nombrePos(i)}: ${x} − ${y} = ${dif}. Escribo el ${dif}.`);
    }

    let resultado = parseInt(resDigitos.reverse().join(""), 10);
    if (isNaN(resultado)) resultado = 0;
    actual = resultado;
  }

  return { resultado: actual, pasos, llevadas: prestadas, llevadasTexto: "prestadas", sumandos: nums };
}

/* ---------- MULTIPLICACIÓN (vertical, como a lápiz) ---------- */
function resolverMulti(a, b) {
  const pasos = [];
  const parcial = [];      // números parciales tal cual se escriben (sin correr)
  const shift = [];        // cuántos lugares se corre cada parcial
  const carryRows = [];    // llevadas de cada renglón parcial: {pos, valor}[]
  const da = digitos(a);
  const db = digitos(b);

  pasos.push(`Multiplico el número de arriba por cada dígito del de abajo, empezando por las unidades.`);

  db.forEach((d, i) => {
    if (d === 0) {
      parcial.push(0);
      shift.push(i);
      carryRows.push([]);
      pasos.push(`Dígito ${nombrePos(i)} (0): cualquier número por 0 da 0. Escribo 0.`);
      return;
    }
    let llevo = 0;
    const aux = [];
    const carriesFila = [];
    for (let j = 0; j < da.length; j++) {
      const x = da[j];
      const prod = x * d + llevo;
      const dig = prod % 10;
      const nueva = Math.floor(prod / 10);
      let txt = `${x} × ${d}`;
      if (llevo > 0) txt += ` + ${llevo} (llevada)`;
      txt += ` = ${prod}. `;
      if (nueva > 0) {
        txt += `Escribo el ${dig} y llevo ${nueva}.`;
        carriesFila.push({ pos: j + 1 + i, valor: nueva });
      } else {
        txt += `Escribo el ${dig}.`;
      }
      pasos.push(`(${nombrePos(i)} del multiplicador) ${txt}`);
      aux.push(dig);
      llevo = nueva;
    }
    if (llevo > 0) {
      aux.push(llevo);
      pasos.push(`La última llevada (${llevo}) se escribe al final: ${llevo}.`);
    }
    const p = parseInt(aux.reverse().join(""), 10);
    parcial.push(p);
    shift.push(i);
    carryRows.push(carriesFila);
    if (i > 0) {
      pasos.push(`Renglón ${i + 1}: escribo ${p} corrido ${i} lugar(es) a la izquierda (dejo ${i} casilla(s) vacía(s) a la derecha, como a lápiz).`);
    } else {
      pasos.push(`Primer renglón: ${p}.`);
    }
  });

  const resultado = parcial.reduce((s, v, k) => s + v * VALOR_POS[shift[k]], 0);
  pasos.push(`Sumo los renglones (ya corridos): ${parcial.map((v, k) => v * VALOR_POS[shift[k]]).join(" + ")} = ${resultado}.`);
  return { resultado, pasos, llevadas: [], llevadasTexto: "llevadas", parcial, shift, carryRows };
}

/* ---------- DIVISIÓN (larga, paso a paso, con casita) ---------- */
function resolverDivision(a, b) {
  const pasos = [];
  if (b === 0) {
    return { resultado: null, pasos: ["No se puede dividir entre 0."], llevadas: [], llevadasTexto: "restos", cociente: null, resto: null };
  }
  if (a < b) {
    return {
      resultado: `0 con resto ${a}`,
      pasos: [`${a} es menor que ${b}, así que el cociente es 0 y el resto es ${a}.`],
      llevadas: [], llevadasTexto: "restos", cociente: 0, resto: a
    };
  }

  const s = String(a);
  let resto = 0;
  let cociente = "";
  const trama = []; // pasos para la casita: {num, prod, posFin}
  let numActual = ""; // dígitos considerados hasta ahora

  for (let idx = 0; idx < s.length; idx++) {
    const dig = Number(s[idx]);
    numActual += s[idx];
    const actual = parseInt(numActual, 10);
    if (idx === 0) {
      pasos.push(`Tomamos el primer dígito: ${dig}.`);
    } else {
      pasos.push(`Bajamos el ${dig} y queda ${actual}.`);
    }
    const c = Math.floor(actual / b);
    const r = actual % b;
    cociente += c;
    if (c === 0) {
      pasos.push(`${actual} dividido entre ${b} cabe 0 veces (porque ${actual} < ${b}). Bajamos el siguiente dígito.`);
      trama.push({ num: actual, prod: null, posFin: idx });
    } else {
      pasos.push(`${actual} ÷ ${b} = ${c} (porque ${b} × ${c} = ${b * c}). Restamos: ${actual} − ${b * c} = ${r}.`);
      trama.push({ num: actual, prod: b * c, posFin: idx });
    }
    resto = r;
    numActual = String(r === 0 ? "" : r);
  }

  const coc = parseInt(cociente, 10);
  // cociente crudo dígito por paso ("030" para 123÷4): el 0 del cociente
  // se ESCRIBE en la casita, como a lápiz, para que el niño sepa que no sobra
  const cocRaw = cociente;
  pasos.push(`Ya no quedan dígitos. El cociente es ${coc} y el resto es ${resto}.`);
  pasos.push(`Comprobación: ${b} × ${coc} + ${resto} = ${b * coc + resto} ✅`);
  return {
    resultado: resto === 0 ? String(coc) : `${coc} con resto ${resto}`,
    pasos, llevadas: [], llevadasTexto: "restos", cociente: coc, cocRaw, resto, trama, dividendo: s
  };
}

/* ---------- Estado de la app ---------- */
let operacion = "suma";
let cifras = 2;
let ultimaSolucion = null;

const SIMBOLOS = { suma: "+", resta: "−", multi: "×", div: "÷" };
const NOMBRES = { suma: "Suma", resta: "Resta", multi: "Multiplicación", div: "División" };

/* ---------- DIVISIÓN: galera clásica (DivisionBoard) ----------
   Formato de libreta, como lo hacen los niños:

        1 9 4 6        ← cociente, dígito sobre la columna que lo produjo
      __________
   3  ) 5 8 3 8       ← divisor afuera; dividendo dentro de la galera
        -3             ← producto del paso, alineado por la derecha
        ___
         2 8           ← resto + dígito bajado = nuevo número
        -2 7
        ____
           1 3
          -1 2
          ____
             1 8
            -1 8
            ____
               0        ← resto final bajo la última columna

   Todo con celdas de ancho fijo (una por dígito) para que las
   columnas alineen perfectamente. Componente independiente: no
   comparte estilos ni lógica con suma/resta/multiplicación. */
function renderDivisionBoard(a, b, sol) {
  const board = $("board");
  board.className = "board galera";
  board.innerHTML = "";

  if (!sol.trama) {
    const t = document.createElement("div");
    t.className = "divNote";
    t.textContent = `${a} ÷ ${b}: el cociente es 0 y el resto es ${a}.`;
    board.appendChild(t);
    return;
  }

  const sDiv = sol.dividendo;                     // "5838"
  const nCols = sDiv.length;                      // 4
  const cocTxt = sol.cocRaw || String(sol.cociente); // "1946"

  /* --- wrapper: [divisor + paréntesis] [cuerpo de la galera] --- */
  const wrap = document.createElement("div");
  wrap.className = "galeraWrap";

  const izq = document.createElement("div");
  izq.className = "galeraIzq";
  const divEl = document.createElement("div");
  divEl.className = "galeraDivisor";
  divEl.textContent = b;
  izq.appendChild(divEl);

  const der = document.createElement("div");
  der.className = "galeraDer";

  /* --- fila del cociente: dígito k en la columna trama[k].posFin --- */
  const cocArr = new Array(nCols).fill("");
  cocTxt.split("").forEach((ch, idx) => {
    const fin = sol.trama[idx].posFin;
    if (fin >= 0 && fin < nCols) cocArr[fin] = ch;
  });
  const cocRow = document.createElement("div");
  cocRow.className = "galeraRow galeraCocRow";
  cocArr.forEach(ch => {
    const c = document.createElement("div");
    c.className = "galeraCell" + (ch ? " galeraCoc" : " galeraEmpty");
    c.textContent = ch;
    cocRow.appendChild(c);
  });
  der.appendChild(cocRow);

  /* --- techo (travesaño) + dividendo --- */
  const divRow = document.createElement("div");
  divRow.className = "galeraRow galeraDivRow";
  sDiv.split("").forEach(ch => {
    const c = document.createElement("div");
    c.className = "galeraCell galeraDiv";
    c.textContent = ch;
    divRow.appendChild(c);
  });
  der.appendChild(divRow);

  /* --- pasos: producto + línea + (resto con dígito bajado) --- */
  const mkLinea = (txt, fin, cellCls, rowCls) => {
    const row = document.createElement("div");
    row.className = "galeraRow" + (rowCls ? " " + rowCls : "");
    for (let i = 0; i < nCols; i++) {
      const c = document.createElement("div");
      c.className = "galeraCell" + (cellCls ? " " + cellCls : "");
      row.appendChild(c);
    }
    const st = String(txt);
    for (let k = 0; k < st.length; k++) {
      const col = fin - st.length + 1 + k;
      if (col >= 0 && col < nCols) row.children[col].textContent = st[k];
    }
    return row;
  };

  sol.trama.forEach((paso, idx) => {
    if (paso.prod === null) return; // cabe 0 veces: solo baja dígito
    const fin = paso.posFin;
    // número en juego (resto anterior + dígito bajado)
    der.appendChild(mkLinea(paso.num, fin, "galeraNum", idx > 0 ? "galeraBajada" : ""));
    // producto alineado por la derecha con su columna, con línea de resta
    der.appendChild(mkLinea(paso.prod, fin, "galeraProd", "galeraResta"));
  });

  /* --- resto final (o 0) bajo la última columna --- */
  der.appendChild(mkLinea(String(sol.resto), nCols - 1, "galeraResto", "galeraResta galeraFinal"));

  wrap.appendChild(izq);
  wrap.appendChild(der);
  board.appendChild(wrap);
}

/* ---------- Tablero en columnas (suma/resta/multi) ---------- */
function renderBoard(nums, op, sol) {
  const board = $("board");
  board.className = "board";
  board.innerHTML = "";
  if (op === "div") {
    renderDivisionBoard(nums[0], nums[1], sol);
    return;
  }

  const strs = nums.map(String);

  let resTxt;
  if (op === "div") {
    resTxt = sol.resto === 0 ? String(sol.cociente) : `${sol.cociente} r.${sol.resto}`;
  } else {
    resTxt = String(sol.resultado);
  }

  let width = Math.max(...strs.map(s => s.length), resTxt.length) + 1;
  if (op === "multi" && sol.parcial) {
    sol.parcial.forEach((p, k) => {
      width = Math.max(width, String(p).length + sol.shift[k] + 1);
    });
  }

  // Fila de llevadas/prestadas alineadas encima de la columna correspondiente
  const carryRow = document.createElement("div");
  carryRow.className = "row";
  const carrySpacer = document.createElement("div");
  carrySpacer.className = "carrySpacer";
  carryRow.appendChild(carrySpacer);

  const numCells = width - 1;
  const carryCells = new Array(numCells).fill("");
  if (sol.llevadas && sol.llevadas.length && (op === "suma" || op === "resta")) {
    const cMap = {};
    sol.llevadas.forEach(c => { cMap[c.pos] = (cMap[c.pos] || 0) + c.valor; });
    Object.keys(cMap).forEach(p => {
      const col = numCells - 1 - Number(p);
      if (col >= 0 && col < numCells) {
        const v = cMap[p];
        carryCells[col] = op === "resta" ? "1" : "+" + v;
      }
    });
  }
  carryCells.forEach(txt => {
    const c = document.createElement("div");
    c.className = "carry" + (txt && op === "resta" ? " borrow" : "");
    c.textContent = txt;
    carryRow.appendChild(c);
  });
  board.appendChild(carryRow);

  // Fila genérica: [celda de operacion][digitos alineados a la derecha]
  const mkRow = (txt, opChar, cls) => {
    const row = document.createElement("div");
    row.className = "row" + (cls ? " " + cls : "");
    const oc = document.createElement("div");
    oc.className = "cell opCell";
    oc.textContent = opChar || "";
    row.appendChild(oc);
    const chars = txt.padStart(width - 1, " ").split("");
    chars.forEach(ch => {
      const c = document.createElement("div");
      c.className = "cell";
      c.textContent = ch === " " ? "" : ch;
      row.appendChild(c);
    });
    return row;
  };

  if (op === "multi" && sol.parcial) {
    // Llevadas de cada renglón apiladas ARRIBA del número grande, con colores
    const mkCarryRow = (carriesFila, nivel) => {
      const row = document.createElement("div");
      row.className = "row";
      const spacer = document.createElement("div");
      spacer.className = "carrySpacer";
      row.appendChild(spacer);
      const cells = new Array(numCells).fill("");
      carriesFila.forEach(c => {
        const col = numCells - 1 - c.pos;
        if (col >= 0 && col < numCells) cells[col] = String(c.valor);
      });
      cells.forEach(txt => {
        const c = document.createElement("div");
        c.className = "carry c" + nivel;
        c.textContent = txt;
        row.appendChild(c);
      });
      return row;
    };

    for (let k = sol.carryRows.length - 1; k >= 0; k--) {
      board.appendChild(mkCarryRow(sol.carryRows[k] || [], k));
    }

    board.appendChild(mkRow(strs[0], SIMBOLOS[op]));
    board.appendChild(mkRow(strs[1], SIMBOLOS[op]));
    board.appendChild(mkRow("", "", "line"));

    sol.parcial.forEach((p, k) => {
      const sPar = String(p);
      const conBlancos = sPar + " ".repeat(sol.shift[k]);
      const r = mkRow(conBlancos, "");
      r.classList.add("p" + k);
      board.appendChild(r);
    });

    board.appendChild(mkRow(resTxt, "", "line"));
    return;
  }

  strs.forEach((s, i) => {
    let opChar = "";
    if (op === "suma" || op === "resta") opChar = i === strs.length - 1 ? SIMBOLOS[op] : "";
    else if (i === 1) opChar = SIMBOLOS[op];
    board.appendChild(mkRow(s, opChar));
  });
  board.appendChild(mkRow(resTxt, "", "line"));
}

/* ---------- Render de pasos y llevadas ---------- */
function renderSolution(nums, sol) {
  const tituloNums = operacion === "suma"
    ? nums.join(" + ")
    : `${nums[0]} ${SIMBOLOS[operacion]} ${nums.slice(1).join(` ${SIMBOLOS[operacion]} `)}`;
  $("resultTitle").textContent = `${NOMBRES[operacion]}: ${tituloNums}`;
  renderBoard(nums, operacion, sol);

  const stepsEl = $("steps");
  stepsEl.innerHTML = "";
  sol.pasos.forEach(p => {
    const li = document.createElement("li");
    li.textContent = p;
    stepsEl.appendChild(li);
  });

  const carriesEl = $("carries");
  carriesEl.innerHTML = "";
  if (operacion === "multi" && sol.carryRows) {
    $("carriesTitle").textContent = "✍️ Llevadas de cada renglón";
    const todas = sol.carryRows.flat();
    if (!todas.length) {
      const tag = document.createElement("div");
      tag.className = "carryTag";
      tag.textContent = "Esta multiplicación no tuvo llevadas 🎉";
      carriesEl.appendChild(tag);
    } else {
      sol.carryRows.forEach((fila, k) => {
        if (!fila.length) return;
        const tag = document.createElement("div");
        tag.className = "carryTag t" + k;
        const textos = fila.map(c => `${c.valor} a las ${nombrePos(c.pos)}`).join(", ");
        tag.textContent = `Renglón ${k + 1}: llevo ${textos}`;
        carriesEl.appendChild(tag);
      });
    }
  } else if (operacion === "div") {
    $("carriesTitle").textContent = "ℹ️ Notas de la división";
    const tag = document.createElement("div");
    tag.className = "carryTag";
    tag.textContent = "En la casita: bajamos dígitos y restamos en cada paso.";
    carriesEl.appendChild(tag);
  } else if (sol.llevadas && sol.llevadas.length) {
    $("carriesTitle").textContent = sol.llevadasTexto === "prestadas"
      ? "✍️ Prestadas (pedir prestado)"
      : "✍️ Llevadas";
    sol.llevadas.forEach(c => {
      const tag = document.createElement("div");
      tag.className = "carryTag";
      tag.textContent = sol.llevadasTexto === "prestadas"
        ? `Pedimos prestado 1 de las ${nombrePos(c.pos)}`
        : `Llevada de ${c.valor} a las ${nombrePos(c.pos)}`;
      carriesEl.appendChild(tag);
    });
  } else {
    $("carriesTitle").textContent = "✍️ Llevadas / Prestadas";
    const tag = document.createElement("div");
    tag.className = "carryTag";
    tag.textContent = "Esta operación no tuvo llevadas ni prestadas 🎉";
    carriesEl.appendChild(tag);
  }

  // Respuesta correcta
  const resEl = $("finalAnswer");
  if (operacion === "div") {
    resEl.textContent = sol.resto === 0
      ? `${nums[0]} ÷ ${nums[1]} = ${sol.cociente} (exacta)`
      : `${nums[0]} ÷ ${nums[1]} = ${sol.cociente} con resto ${sol.resto}`;
  } else {
    resEl.textContent = `${tituloNums} = ${sol.resultado}`;
  }
}

/* ---------- Resolver ---------- */
function resolver() {
  const inputs = Array.from(document.querySelectorAll("#numInputs input"));
  const values = inputs.map(i => i.value.trim());
  if (values.some(v => v === "" || isNaN(Number(v)))) {
    alert("Escribe todos los números 🙂");
    return;
  }
  const nums = values.map(Number);
  if (nums.some(n => n < 0)) {
    alert("Usa solo números positivos 🙂");
    return;
  }

  const a = nums[0];
  const b = nums[1];

  if (operacion === "multi" || operacion === "div") {
    if (nums.length > 2) {
      alert("Con " + NOMBRES[operacion].toLowerCase() + " usa solo 2 números. Los renglones extra son para sumas y restas 🙂");
      return;
    }
    if (isNaN(b)) {
      alert("Escribe los dos números 🙂");
      return;
    }
  }
  if (operacion === "resta" && nums.reduce((s, v) => s - v) < 0) {
    alert("En la resta el resultado no puede ser negativo: el total de arriba debe ser mayor o igual a lo que se resta 🙂");
    return;
  }
  if (operacion === "div" && b === 0) {
    alert("No se puede dividir entre 0 🙂");
    return;
  }

  $("resultPanel").hidden = false;
  $("answerRow").hidden = false;
  let sol;
  if (operacion === "suma") sol = resolverSumaN(nums);
  else if (operacion === "resta") sol = resolverRestaN(nums);
  else if (operacion === "multi") sol = resolverMulti(a, b);
  else sol = resolverDivision(a, b);

  ultimaSolucion = { nums, sol };
  renderSolution(nums, sol);
}

/* ---------- Verificar la respuesta del niño ---------- */
function verificar() {
  if (!ultimaSolucion) return;
  const inp = $("userAnswer");
  const val = Number(inp.value.trim());
  const sol = ultimaSolucion.sol;
  if (isNaN(val)) {
    alert("Escribe tu respuesta primero 🙂");
    return;
  }
  const feedback = $("checkResult");
  let esperado;
  if (operacion === "div") {
    esperado = sol.cociente;
    if (val === esperado) {
      feedback.textContent = sol.resto === 0
        ? "¡Correcto! 🎉 La división es exacta."
        : `¡Correcto! 🎉 (y el resto es ${sol.resto})`;
      feedback.className = "ok";
    } else {
      feedback.textContent = `Casi… revisa el procedimiento. Pista: el cociente empieza con ${String(esperado)[0]}.`;
      feedback.className = "mal";
    }
  } else {
    esperado = sol.resultado;
    if (val === esperado) {
      feedback.textContent = "¡Correcto! 🎉";
      feedback.className = "ok";
    } else {
      feedback.textContent = `Casi… vuelve a contar las columnas de la derecha. Pista: la última cifra es ${String(esperado).slice(-1)}.`;
      feedback.className = "mal";
    }
  }
}

/* ---------- UI: menú de inicio ---------- */
function irAlInicio() {
  $("homeMenu").hidden = false;
  $("configPanel").hidden = true;
  $("resultPanel").hidden = true;
  $("answerRow").hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function abrirOperacion(op) {
  operacion = op;
  $("opTitle").textContent = NOMBRES[op] + " — escribe tus números";
  $("homeMenu").hidden = true;
  $("configPanel").hidden = false;
  // multi y div usan solo 2 renglones; suma/resta empiezan con 3
  pintarRenglones((op === "multi" || op === "div") ? 2 : 3);
  $("resultPanel").hidden = true;
  $("answerRow").hidden = true;
  $("checkResult").textContent = "";
  $("userAnswer").value = "";
  // Resetea cifras a 2 para cada nueva operación
  setCifras(2);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setCifras(n) {
  cifras = n;
  document.querySelectorAll(".digitBtn").forEach(b => {
    b.classList.toggle("active", Number(b.dataset.digits) === n);
  });
  $("resultPanel").hidden = true;
}

function randomConCifras(n) {
  const min = Math.pow(10, n - 1);
  return Math.floor(min + Math.random() * (min * 9));
}

function pintarRenglones(n) {
  const cont = $("numInputs");
  cont.innerHTML = "";
  n = Math.max(2, Math.min(6, n));
  for (let i = 0; i < n; i++) {
    const inp = document.createElement("input");
    inp.type = "number";
    inp.min = "0";
    inp.placeholder = i === 0 ? "número grande" : "otro número";
    inp.setAttribute("inputmode", "numeric");
    cont.appendChild(inp);
  }
}

function agregarRenglon() {
  if ((operacion === "multi" || operacion === "div") && document.querySelectorAll("#numInputs input").length >= 2) {
    alert("Los renglones extra funcionan con la SUMA y la RESTA. Para multiplicación y división usa 2 números 🙂");
    return;
  }
  if (document.querySelectorAll("#numInputs input").length >= 6) {
    alert("Máximo 6 renglones 🙂");
    return;
  }
  pintarRenglones(document.querySelectorAll("#numInputs input").length + 1);
  $("resultPanel").hidden = true;
}

function quitarRenglon() {
  if (document.querySelectorAll("#numInputs input").length <= 2) {
    alert("Se necesitan al menos 2 números 🙂");
    return;
  }
  pintarRenglones(document.querySelectorAll("#numInputs input").length - 1);
  $("resultPanel").hidden = true;
}

function numerosAzar() {
  const inputs = Array.from(document.querySelectorAll("#numInputs input"));
  const nums = [];
  let a = randomConCifras(cifras);
  nums.push(a);
  for (let i = 1; i < inputs.length; i++) {
    if (operacion === "resta") {
      nums.push(randomConCifras(cifras));
      const sumaMenores = nums.slice(1).reduce((s, v) => s + v, 0);
      if (sumaMenores >= nums[0]) nums[0] = sumaMenores + randomConCifras(cifras);
    } else if (operacion === "div") {
      const b = cifras >= 2 ? Math.floor(Math.random() * 9) + 2 : Math.floor(Math.random() * 5) + 2;
      a = b * (Math.floor(Math.random() * 20) + 5) + Math.floor(Math.random() * b);
      nums[0] = a;
      nums.push(b);
    } else if (operacion === "multi") {
      nums.push(Math.random() < 0.5 ? Math.floor(Math.random() * 9) + 2 : randomConCifras(2));
    } else {
      nums.push(randomConCifras(cifras));
    }
  }
  inputs.forEach((inp, i) => { inp.value = nums[i]; });
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  // Menú de inicio: cada botón abre su operación
  document.querySelectorAll(".menuBtn").forEach(b => {
    b.addEventListener("click", () => abrirOperacion(b.dataset.op));
  });
  $("btnVolver").addEventListener("click", irAlInicio);
  document.querySelectorAll(".digitBtn").forEach(b => {
    b.addEventListener("click", () => setCifras(Number(b.dataset.digits)));
  });
  $("btnSolve").addEventListener("click", resolver);
  $("btnCheck").addEventListener("click", verificar);
  $("btnRandom").addEventListener("click", numerosAzar);
  $("btnAddRow").addEventListener("click", agregarRenglon);
  $("btnDelRow").addEventListener("click", quitarRenglon);

  // Arranque en el menú de inicio (el panel de configuración queda oculto
  // hasta que el usuario elija una operación)
  irAlInicio();
});

/* Exponer para pruebas (node) */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { resolverSumaN, resolverRestaN, resolverMulti, resolverDivision, digitos, VALOR_POS };
}
