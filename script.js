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

// 🔧 Escalado para pantallas retina (devicePixelRatio)
function ajustarCanvas() {
    const dpr = window.devicePixelRatio || 1;
    ancho = window.innerWidth;
    alto = window.innerHeight;
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);
    canvas.style.width = ancho + "px";
    canvas.style.height = alto + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

ajustarCanvas();

window.addEventListener("resize", () => {
    ajustarCanvas();

    clearTimeout(timeoutResize);
    timeoutResize = setTimeout(() => {
        if (corazon.style.display !== "none" && intro.style.display === "none") {
            iniciarCorazon(); // reinicia animación + reconstruye
        }
    }, 250);
});

// INTRODUCCIÓN
const textoIntro = "Para ti, en todos los idiomas...";
let indiceTexto = 0;

function escribirIntro() {
    if (indiceTexto < textoIntro.length) {
        indiceTexto++;
        // 🔧 slice en lugar de acumular strings
        mensaje.textContent = textoIntro.slice(0, indiceTexto);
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

// ECUACIÓN DEL CORAZÓN
function dentroCorazon(x, y) {
    // 🔧 a*a*a en lugar de Math.pow(a, 3) (más rápido)
    const a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y <= 0;
}

// 🔧 Medir anchos con un elemento real (usa las mismas reglas CSS que .frase)
function medirAnchos(tamanoFuente) {
    const medidor = document.createElement("span");
    medidor.className = "frase";
    medidor.style.cssText = `
        position: absolute;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
        top: -9999px;
        left: -9999px;
        font-size: ${tamanoFuente}px;
    `;
    document.body.appendChild(medidor);

    const anchos = frases.map(frase => {
        medidor.textContent = frase;
        const cs = getComputedStyle(medidor);
        const w = medidor.getBoundingClientRect().width
            + (parseFloat(cs.marginLeft) || 0)
            + (parseFloat(cs.marginRight) || 0);
        return w;
    });

    document.body.removeChild(medidor);
    return anchos;
}

// GENERAR CORAZÓN
function generarCorazon() {
    if (!corazon) return;

    corazon.innerHTML = "";

    const anchoCorazon = corazon.clientWidth || window.innerWidth * 0.9;
    const movil = window.innerWidth < 600;
    const tamanoFuente = movil ? 9 : 13;
    const espacio = movil ? 5 : 8;

    // 🔧 Anchos medidos con la clase real (.frase) para que coincidan al 100%
    const anchos = medirAnchos(tamanoFuente);

    const filas = movil ? 48 : 64;
    const yMax = 1.25;
    const yMin = -1.05;
    const rangoY = yMax - yMin;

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

            // 🔧 BUG ARREGLADO: normalizar por el rango total (2.8) antes de pasar a px
            const anchoDisponible = ((derecha - izquierda) / 2.8) * anchoCorazon * 0.94;

            const fila = document.createElement("div");
            fila.className = "fila";
            fila.style.left = `${posicionIzquierda}%`;
            fila.style.width = `${posicionDerecha - posicionIzquierda}%`;
            fila.style.top = `${((yMax - y) / rangoY) * 100}%`;

            let ocupado = 0;
            let contador = 0;

            // 🔧 límite elevado solo como salvaguarda anti-bucle-infinito
            while (contador < 500) {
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
    // 🔧 Reinicia la animación CSS (funciona aunque ya estuviera corriendo)
    corazon.style.animation = "none";
    void corazon.offsetWidth;          // fuerza reflow
    corazon.style.animation = "";
    corazon.style.animationPlayState = "paused";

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
        }, indice * 70);
    });
}

// PARTÍCULAS
const particulas = [];

for (let i = 0; i < 55; i++) {
    particulas.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radio: Math.random() * 2.2 + 0.8,
        velocidad: Math.random() * 18 + 7,
        drift: (Math.random() - 0.5) * 0.4
    });
}

function animarParticulas() {
    // Con setTransform ya aplicado, estas coords son CSS px
    ctx.clearRect(0, 0, ancho, alto);

    particulas.forEach(p => {
        p.y -= p.velocidad / 60;
        p.x += p.drift;

        if (p.y < -10) {
            p.y = alto + 10;
            p.x = Math.random() * ancho;
        }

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