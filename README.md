# ∑ MatPro · Matemáticas paso a paso

<div align="center">

![MatPro](https://img.shields.io/badge/MatPro-Matem%C3%A1ticas%20paso%20a%20paso-6d28d9?style=for-the-badge&logo=calculator)
![Versión](https://img.shields.io/badge/versi%C3%B3n-1.0-1f9d5f?style=for-the-badge)
![Plataforma](https://img.shields.io/badge/plataforma-Web%20(movil%20y%20escritorio)-0e7ab8?style=for-the-badge)
![Sin dependencias](https://img.shields.io/badge/sin%20dependencias-HTML%20%2B%20CSS%20%2B%20JS-f2a63b?style=for-the-badge)

**MatPro** enseña las cuatro operaciones básicas **como en la libreta**, con todo el procedimiento explicado paso a paso. 📝✨

</div>

## ✨ ¿Qué hace tan genial a esta app?

- ➕ **Suma con llevadas** — de 2 a 6 números apilados, columna por columna, contando cada llevada.
- ➖ **Resta con prestadas** — resta varios números y entiende de dónde "sale" cada prestado.
- ✖️ **Multiplicación a lápiz** — renglones parciales corridos, llevadas de cada renglón con su color y la suma final, exactamente como lo harías con un lápiz.
- ➗ **División larga "a la casita"** — la galera clásica de libreta: divisor afuera, cociente arriba, dígitos bajados y restas en cada paso, con comprobación al final.
- 🎯 **Modo práctica** — escribes tu propia respuesta y la app te dice si es correcta, dando una pista si te equivocas.
- 🎲 **Números al azar** — genera ejercicios según las cifras que elijas (1, 2 o 3), listo para practicar sin pensar en qué poner.
- 📋 **Paso a paso** — cada operación muestra su procedimiento numerado: qué se suma, qué se presta, qué se lleva y por qué.
- ✏️ **Estilo cuaderno** — el tablero se dibuja con líneas de cuaderno azul, como la libreta real. ¡Hace que las matemáticas se vean como lo que son!

## 🚀 Cómo usarla

1. Abre el menú de inicio y elige una operación: **Suma, Resta, Multiplicación o División**.
2. Escribe tus números (o pulsa **🎲 Números al azar**).
3. Elige cuántas **cifras** quieres (1, 2 o 3).
4. Pulsa **✅ Resolver** y mira el procedimiento completo en columnas.
5. Oprime **🎯 Verificar mi respuesta** para practicar: escribe tu resultado y comprueba si acertaste.

## 🛠️ Tecnología

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura y accesibilidad |
| CSS3 | Diseño tipo cuaderno, colores por operación, responsivo |
| JavaScript (vanilla) | Motor de cálculo y render del tablero |

**Cero dependencias, cero frameworks, cero build.** Son 3 archivos que abres en cualquier navegador y funcionan. Ideal para clases, homeschooling o repaso en casa. 🏠

## 📂 Estructura

```
MatPro/
├── index.html   → Estructura: menú de inicio + panel de operación + resultado
├── style.css    → Diseño estilo cuaderno, colores y responsividad
├── app.js       → Motor: sumas, restas, multiplicaciones, divisiones y verificación
└── test.js      → 41 pruebas unitarias del motor de cálculo (node test.js)
```

## ✅ Pruebas

El motor de cálculo tiene 41 pruebas automatizadas (resultados, llevadas, prestadas, parciales y restos):

```bash
node test.js
# 🎉 TODAS LAS PRUEBAS PASAN
```

## 💡 Para quién es

- 👦👧 Niños y niñas aprendiendo operaciones en columna (primaria).
- 🧑‍🏫 Maestros que quieren mostrar el procedimiento sin escribirlo pizarrón.
- 🏠 Familias para practicar en casa sin necesidad de instalar nada.

---

**Hecho con ❤️ para practicar matemáticas · MatPro**
