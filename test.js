// Prueba de la lógica de app.js con stubs de DOM
const fakeInput = () => ({
  addEventListener: () => {},
  setAttribute: () => {},
  value: "",
  type: "",
  min: "",
  placeholder: ""
});
global.document = {
  addEventListener: () => {},
  getElementById: () => ({
    addEventListener: () => {},
    value: "",
    textContent: "",
    innerHTML: "",
    className: "",
    hidden: false,
    appendChild: () => {},
    querySelectorAll: () => []
  }),
  createElement: () => Object.assign(
    { className: "", textContent: "", appendChild: () => {} },
    { setAttribute: () => {}, type: "", min: "", placeholder: "", value: "" }
  ),
  querySelectorAll: (sel) => (sel === "#numInputs input" ? [fakeInput(), fakeInput(), fakeInput()] : { forEach: () => {} })
};
global.alert = () => {};

const fs = require("fs");
const code = fs.readFileSync("app.js", "utf8");
eval(code);

let fallos = 0;
function check(nombre, cond) {
  if (!cond) { fallos++; console.log("❌ FALLA:", nombre); }
  else console.log("✅", nombre);
}

// Suma con llevadas
let s = resolverSumaN([346, 258]);
check("suma 346+258 = 604", s.resultado === 604);
check("suma con 2 llevadas", s.llevadas.length === 2);
s = resolverSumaN([999, 999]);
check("suma 999+999 = 1998", s.resultado === 1998);

// Suma de 3, 4 y 5 sumandos
s = resolverSumaN([346, 258, 195]);
check("suma 346+258+195 = 799", s.resultado === 799);
s = resolverSumaN([123, 456, 789, 12]);
check("suma 123+456+789+12 = 1380", s.resultado === 1380);
s = resolverSumaN([999, 999, 999, 999, 999]);
check("suma 5x999 = 4995", s.resultado === 4995);
check("suma 5 sumandos con llevadas", s.llevadas.length > 0);
s = resolverSumaN([500, 500, 500]);
check("suma 500+500+500 = 1500", s.resultado === 1500);
s = resolverSumaN([8, 7, 6, 5, 4, 3, 2, 1]);
check("suma 1..8 = 36", s.resultado === 36);

// Resta con prestadas
let r = resolverRestaN([503, 267]);
check("resta 503-267 = 236", r.resultado === 236);
check("resta con prestadas", r.prestadasComprobadas || r.llevadas.length > 0);
r = resolverRestaN([456, 123]);
check("resta 456-123 = 333", r.resultado === 333);
r = resolverRestaN([300, 158]);
check("resta 300-158 = 142", r.resultado === 142);
r = resolverRestaN([1000, 999]);
check("resta 1000-999 = 1", r.resultado === 1);

// Resta de 3 y 4 renglones
r = resolverRestaN([1000, 250, 125]);
check("resta 1000-250-125 = 625", r.resultado === 625);
r = resolverRestaN([900, 300, 200, 150]);
check("resta 900-300-200-150 = 250", r.resultado === 250);
r = resolverRestaN([503, 267, 100]);
check("resta 503-267-100 = 136", r.resultado === 136);
check("resta N con prestadas", r.llevadas.length > 0);
r = resolverRestaN([500, 120, 80]);
check("resta 500-120-80 = 300", r.resultado === 300);

// Multiplicación
let m = resolverMulti(34, 6);
check("multi 34x6 = 204", m.resultado === 204);
m = resolverMulti(123, 4);
check("multi 123x4 = 492", m.resultado === 492);
m = resolverMulti(23, 45);
check("multi 23x45 = 1035", m.resultado === 1035);
m = resolverMulti(999, 9);
check("multi 999x9 = 8991", m.resultado === 8991);

// Multiplicación con parciales corridos y llevadas por renglón
m = resolverMulti(47, 32);
check("multi 47x32 = 1504", m.resultado === 1504);
check("multi 47x32 parciales [94, 141]", JSON.stringify(m.parcial) === "[94,141]");
check("multi 47x32 shifts [0, 1]", JSON.stringify(m.shift) === "[0,1]");
m = resolverMulti(356, 4);
check("multi 356x4 = 1424", m.resultado === 1424);
check("multi 356x4 llevadas renglón 1 = 3 (2, 2 y 1)", m.carryRows[0].length === 3);
check("multi 356x4 valores de llevada = [2,2,1]", JSON.stringify(m.carryRows[0].map(c=>c.valor)) === "[2,2,1]");
check("multi 356x4 posiciones de llevada = [1,2,3]", JSON.stringify(m.carryRows[0].map(c=>c.pos)) === "[1,2,3]");
m = resolverMulti(823, 74);
check("multi 823x74 = 60902", m.resultado === 60902);
check("multi 823x74 parciales [3292, 5761]", JSON.stringify(m.parcial) === "[3292,5761]");
m = resolverMulti(500, 20);
check("multi 500x20 = 10000", m.resultado === 10000);
m = resolverMulti(123, 405);
check("multi 123x405 = 49815", m.resultado === 49815);
check("multi 123x405 parciales [615, 0, 492]", JSON.stringify(m.parcial) === "[615,0,492]");
check("multi 123x405 shifts [0, 1, 2]", JSON.stringify(m.shift) === "[0,1,2]");

// División
let d = resolverDivision(748, 4);
check("div 748/4 = 187", d.cociente === 187 && d.resto === 0);
d = resolverDivision(945, 5);
check("div 945/5 = 189", d.cociente === 189 && d.resto === 0);
d = resolverDivision(850, 3);
check("div 850/3 = 283 r.1", d.cociente === 283 && d.resto === 1);
check("div comprobación 3x283+1 = 850", 3 * d.cociente + d.resto === 850);
d = resolverDivision(5, 9);
check("div 5/9 = 0 r.5", d.cociente === 0 && d.resto === 5);

console.log(fallos === 0 ? "\n🎉 TODAS LAS PRUEBAS PASAN" : `\n⚠️ ${fallos} fallos`);
process.exit(fallos === 0 ? 0 : 1);
