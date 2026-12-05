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

function ajustarCanvas() {
    ancho = canvas.width = window.innerWidth;
    alto = canvas.height = window.innerHeight;
}

ajustarCanvas();
window.addEventListener("resize", ajustarCanvas);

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

// ECUACIÓN MATEMÁTICA DEL CORAZÓN

function dentroCorazon(x, y) {
    const resultado =
        Math.pow(x * x + y * y - 1, 3)
        - x * x * Math.pow(y, 3);

    return resultado <= 0;
}

// DISTRIBUCIÓN INTELIGENTE DE FRASES

function generarCorazon() {
    corazon.innerHTML = "";

    const anchoCorazon = corazon.clientWidth;
    const movil = window.innerWidth < 600;
    const tamanoFuente = movil ? 8 : 12;
    const espacio = movil ? 4 : 7;

    const medicion = document.createElement("canvas").getContext("2d");
    medicion.font = `bold ${tamanoFuente}px Arial`;

    const anchos = frases.map(frase =>
        medicion.measureText(frase).width
    );

    const filas = movil ? 42 : 58;
    const yMax = 1.2;
    const yMin = -1.0;
    const rangoY = yMax - yMin;

    for (let i = 0; i < filas; i++) {
        const y = yMax - (i / (filas - 1)) * rangoY;

        let segmentos = [];
        let inicio = null;
        let anterior = -1.3;

        for (let j = 0; j <= 1600; j++) {
            const x = -1.3 + (j / 1600) * 2.6;
            const dentro = dentroCorazon(x, y);

            if (dentro && inicio === null) {
                inicio = x;
            }

            if (!dentro && inicio !== null) {
                segmentos.push({
                    izquierda: inicio,
                    derecha: anterior
                });
                inicio = null;
            }

            anterior = x;
        }

        if (inicio !== null) {
            segmentos.push({
                izquierda: inicio,
                derecha: 1.3
            });
        }

        segmentos.forEach(segmento => {
            const izquierda = segmento.izquierda;
            const derecha = segmento.derecha;

            const posicionIzquierda =
                ((izquierda + 1.3) / 2.6) * 100;

            const posicionDerecha =
                ((derecha + 1.3) / 2.6) * 100;

            const anchoDisponible =
                ((derecha - izquierda) / 2.6) *
                anchoCorazon * 2.6 * 0.96;

            const fila = document.createElement("div");
            fila.className = "fila";
            fila.style.left = `${posicionIzquierda}%`;
            fila.style.width = `${posicionDerecha - posicionIzquierda}%`;
            fila.style.top = `${((yMax - y) / rangoY) * 100}%`;

            let ocupado = 0;
            let contador = 0;

            while (contador < 100) {
                const disponibles = frases
                    .map((frase, indice) => ({
                        frase,
                        ancho: anchos[indice]
                    }))
                    .filter(item =>
                        ocupado + item.ancho +
                        (contador > 0 ? espacio : 0) <= anchoDisponible
                    );

                if (disponibles.length === 0) break;

                const elegido = disponibles[
                    Math.floor(Math.random() * disponibles.length)
                ];

                const palabra = document.createElement("span");
                palabra.className = "frase";
                palabra.textContent = elegido.frase;
                palabra.style.color =
                    colores[Math.floor(Math.random() * colores.length)];
                palabra.style.fontSize = `${tamanoFuente}px`;

                fila.appendChild(palabra);
                ocupado += elegido.ancho + espacio;
                contador++;
            }

            corazon.appendChild(fila);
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
                }, 1000);
            }

        }, indice * 100);
    });
}

// PARTÍCULAS FLOTANTES

const particulas = [];

for (let i = 0; i < 45; i++) {
    particulas.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radio: Math.random() * 2 + 1,
        velocidad: Math.random() * 20 + 8
    });
}

function animarParticulas() {
    ctx.clearRect(0, 0, ancho, alto);

    particulas.forEach(p => {
        p.y -= p.velocidad / 60;

        if (p.y < 0) {
            p.y = alto;
            p.x = Math.random() * ancho;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(100, 35, 50, 0.8)";
        ctx.fill();
    });

    requestAnimationFrame(animarParticulas);
}

animarParticulas();
escribirIntro();x