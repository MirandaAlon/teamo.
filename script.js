const corazon = document.getElementById("corazon");
const intro = document.getElementById("intro");
const mensaje = document.getElementById("mensaje");

const canvas = document.getElementById("particulas");
const ctx = canvas.getContext("2d");

const frases = [
    "Te amo", "I love you", "Ich liebe dich",
    "Ti amo", "Je t'aime", "Eu te amo",
    "愛してる", "사랑해", "我爱你",
    "Я тебя люблю", "Σ' αγαπώ",
    "Ik hou van jou", "Seni seviyorum",
    "Kocham cię", "Jag älskar dig",
    "Aku cinta kamu", "Anh yêu em",
    "ฉันรักเธอ", "Te quiero",
    "Volim te", "Mahal kita",
    "Aishiteru", "Ya tebya lyublyu"
];

const colores = [
    "#ff3b30", "#ff2d55", "#ff6b6b",
    "#ff5e3a", "#dc143c", "#ff8296",
    "#ffb4be"
];

let ancho, alto;
let timeoutResize = null;

// Canvas de medición (se reutiliza)
const canvasMedicion = document.createElement("canvas");
const ctxMedicion = canvasMedicion.getContext("2d");

function ajustarCanvas() {
    ancho = canvas.width = window.innerWidth;
    alto = canvas.height = window.innerHeight;
}

ajustarCanvas();

window.addEventListener("resize", () => {
    ajustarCanvas();

    // Regenerar el corazón solo cuando dejen de redimensionar
    clearTimeout(timeoutResize);
    timeoutResize = setTimeout(() => {
        if (corazon.style.display !== "none" && intro.style.display === "none") {
            generarCorazon();
            // Volver a mostrar las filas
            document.querySelectorAll(".fila").forEach(f => f.classList.add("visible"));
        }
    }, 250);
});

// INTRODUCCIÓN
const textoIntro = "Para ti, en todos los idiomas...";
let indiceTexto = 0;

function escribirIntro() {
    if (indiceTexto < textoIntro.length) {
        mensaje.textContent += textoIntro[indiceTexto];
        indiceTexto++;
        setTimeout(escribirIntro, 65);
    } else {
        setTimeout(() => {
            intro.style.opacity = "0";
            setTimeout(() => {
                intro.style.display = "none";
                iniciarCorazon();
            }, 1200);
        }, 1200);
    }
}

// ECUACIÓN DEL CORAZÓN (ajustada para que se vea más corazón)
function dentroCorazon(x, y) {
    // Versión un poco más "gordita" y definida
    const a = x * x + y * y - 1;
    return Math.pow(a, 3) - x * x * y * y * y <= 0;
}

// GENERAR CORAZÓN
function generarCorazon() {
    if (!corazon) return;

    corazon.innerHTML = "";

    const anchoCorazon = corazon.clientWidth || window.innerWidth * 0.9;
    const movil = window.innerWidth < 600;
    const tamanoFuente = movil ? 9 : 13;
    const espacio = movil ? 5 : 8;

    ctxMedicion.font = `bold ${tamanoFuente}px Arial`;

    const anchos = frases.map(frase => ctxMedicion.measureText(frase).width);

    // Más filas = corazón más definido
    const filas = movil ? 48 : 64;
    const yMax = 1.25;
    const yMin = -1.05;
    const rangoY = yMax - yMin;

    // Menos muestreos = más rápido, suficiente calidad
    const muestras = movil ? 900 : 1100;

    for (let i = 0; i < filas; i++) {
        const y = yMax - (i / (filas - 1)) * rangoY;

        let segmentos = [];
        let inicio = null;
        let anterior = -1.4;

        for (let j = 0; j <= muestras; j++) {
            const x = -1.4 + (j / muestras) * 2.8;
            const dentro = dentroCorazon(x, y);

            if (dentro && inicio === null) {
                inicio = x;
            }

            if ((!dentro || j === muestras) && inicio !== null) {
                segmentos.push({
                    izquierda: inicio,
                    derecha: anterior
                });
                inicio = null;
            }

            anterior = x;
        }

        segmentos.forEach(segmento => {
            const { izquierda, derecha } = segmento;

            const posicionIzquierda = ((izquierda + 1.4) / 2.8) * 100;
            const posicionDerecha = ((derecha + 1.4) / 2.8) * 100;

            // Simplificado y más limpio
            const anchoDisponible = (derecha - izquierda) * anchoCorazon * 0.94;

            const fila = document.createElement("div");
            fila.className = "fila";
            fila.style.left = `${posicionIzquierda}%`;
            fila.style.width = `${posicionDerecha - posicionIzquierda}%`;
            fila.style.top = `${((yMax - y) / rangoY) * 100}%`;

            let ocupado = 0;
            let contador = 0;

            while (contador < 80) {
                const disponibles = frases
                    .map((frase, indice) => ({ frase, ancho: anchos[indice] }))
                    .filter(item => ocupado + item.ancho + (contador > 0 ? espacio : 0) <= anchoDisponible);

                if (disponibles.length === 0) break;

                const elegido = disponibles[Math.floor(Math.random() * disponibles.length)];

                const palabra = document.createElement("span");
                palabra.className = "frase";
                palabra.textContent = elegido.frase;
                palabra.style.color = colores[Math.floor(Math.random() * colores.length)];
                palabra.style.fontSize = `${tamanoFuente}px`;

                fila.appendChild(palabra);
                ocupado += elegido.ancho + espacio;
                contador++;
            }

            if (fila.children.length > 0) {
                corazon.appendChild(fila);
            }
        });
    }
}

// APARICIÓN PROGRESIVA
function iniciarCorazon() {
    generarCorazon();

    const filas = document.querySelectorAll(".fila");

    filas.forEach((fila, indice) => {
        setTimeout(() => {
            fila.classList.add("visible");

            if (indice === filas.length - 1) {
                setTimeout(() => {
                    corazon.style.animationPlayState = "running";
                }, 800);
            }
        }, indice * 70); // un poco más rápido
    });
}

// PARTÍCULAS (un poco más vivas)
const particulas = [];

for (let i = 0; i < 55; i++) {
    particulas.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radio: Math.random() * 2.2 + 0.8,
        velocidad: Math.random() * 18 + 7,
        drift: (Math.random() - 0.5) * 0.4 // se mueven un poquito a los lados
    });
}

function animarParticulas() {
    ctx.clearRect(0, 0, ancho, alto);

    particulas.forEach(p => {
        p.y -= p.velocidad / 60;
        p.x += p.drift;

        if (p.y < -10) {
            p.y = alto + 10;
            p.x = Math.random() * ancho;
        }

        // que no se salgan por los lados
        if (p.x < 0) p.x = ancho;
        if (p.x > ancho) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 80, 100, 0.55)";
        ctx.fill();
    });

    requestAnimationFrame(animarParticulas);
}

animarParticulas();
escribirIntro();