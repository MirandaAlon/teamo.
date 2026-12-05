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
let temporizadorResize;

function ajustarCanvas() {
    const dpr = window.devicePixelRatio || 1;

    ancho = window.innerWidth;
    alto = window.innerHeight;

    canvas.width = ancho * dpr;
    canvas.height = alto * dpr;

    canvas.style.width = ancho + "px";
    canvas.style.height = alto + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

ajustarCanvas();

// INTRODUCCIÓN

const textoIntro = "Para ti, en todos los idiomas...";
let indiceTexto = 0;

function escribirIntro() {
    if (indiceTexto < textoIntro.length) {
        indiceTexto++;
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

// FORMA MATEMÁTICA DEL CORAZÓN

function puntoCorazon(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);

    const y = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
    );

    return { x, y };
}

// CALCULAR LOS EXTREMOS DE CADA FILA

function limitesFila(y) {
    let izquierda = Infinity;
    let derecha = -Infinity;

    const muestras = 2000;

    for (let i = 0; i <= muestras; i++) {
        const t = (i / muestras) * Math.PI * 2;
        const punto = puntoCorazon(t);

        if (punto.y >= y - 0.15 && punto.y <= y + 0.15) {
            izquierda = Math.min(izquierda, punto.x);
            derecha = Math.max(derecha, punto.x);
        }
    }

    if (izquierda === Infinity) return null;

    return { izquierda, derecha };
}

// MEDIR FRASES

function medirFrases(tamano) {
    const medidor = document.createElement("span");

    medidor.style.cssText = `
        position: absolute;
        visibility: hidden;
        white-space: nowrap;
        font-weight: bold;
        font-family: Arial, sans-serif;
        font-size: ${tamano}px;
    `;

    document.body.appendChild(medidor);

    const medidas = frases.map(frase => {
        medidor.textContent = frase;
        return medidor.getBoundingClientRect().width;
    });

    medidor.remove();

    return medidas;
}

// GENERAR CORAZÓN

function generarCorazon() {
    corazon.innerHTML = "";

    const movil = window.innerWidth < 600;

    const anchoCorazon = corazon.clientWidth;
    const altoCorazon = corazon.clientHeight;

    const tamanoFuente = movil ? 9 : 13;
    const separacion = movil ? 5 : 8;

    const medidas = medirFrases(tamanoFuente);

    const filas = movil ? 95 : 125;

    const escalaX = anchoCorazon * (movil ? 0.043 : 0.047);
    const escalaY = altoCorazon * (movil ? 0.82 / 29 : 1 / 29);

    const alturaSuperior = -17;
    const alturaInferior = 12;

    let indiceFrase = Math.floor(Math.random() * frases.length);

    for (let i = 0; i < filas; i++) {
        const y = alturaSuperior +
            (i / (filas - 1)) *
            (alturaInferior - alturaSuperior);

        const limites = limitesFila(y);

        if (!limites) continue;

        const izquierda = anchoCorazon / 2 +
            limites.izquierda * escalaX;

        const derecha = anchoCorazon / 2 +
            limites.derecha * escalaX;

        const anchoDisponible = derecha - izquierda;

        const fila = document.createElement("div");
        fila.className = "fila";

        fila.style.left = izquierda + "px";
        fila.style.top =
            (altoCorazon / 2 + y * escalaY) + "px";

        fila.style.width = anchoDisponible + "px";

        let ocupado = 0;
        let intentos = 0;

        while (intentos < 150) {
            const indice = indiceFrase % frases.length;
            const anchoFrase = medidas[indice];

            const espacioNecesario =
                anchoFrase + (ocupado > 0 ? separacion : 0);

            if (ocupado + espacioNecesario > anchoDisponible) {
                break;
            }

            const palabra = document.createElement("span");

            palabra.className = "frase";
            palabra.textContent = frases[indice];
            palabra.style.fontSize = tamanoFuente + "px";

            palabra.style.color =
                colores[Math.floor(Math.random() * colores.length)];

            fila.appendChild(palabra);

            ocupado += espacioNecesario;
            indiceFrase++;
            intentos++;
        }

        if (fila.children.length > 0) {
            corazon.appendChild(fila);
        }
    }
}

// APARICIÓN PROGRESIVA

function iniciarCorazon() {
    generarCorazon();

    corazon.style.animation = "none";
    void corazon.offsetWidth;
    corazon.style.animation = "";

    corazon.style.animationPlayState = "paused";

    const filas = Array.from(
        corazon.querySelectorAll(".fila")
    );

    filas.forEach((fila, indice) => {
        setTimeout(() => {
            fila.querySelectorAll(".frase").forEach(palabra => {
                palabra.classList.add("visible");
            });

            if (indice === filas.length - 1) {
                setTimeout(() => {
                    corazon.style.animationPlayState = "running";
                }, 800);
            }

        }, indice * 25);
    });
}

// PARTÍCULAS

const particulas = [];

function crearParticulas() {
    particulas.length = 0;

    for (let i = 0; i < 55; i++) {
        particulas.push({
            x: Math.random() * ancho,
            y: Math.random() * alto,
            radio: Math.random() * 2.2 + 0.8,
            velocidad: Math.random() * 18 + 7,
            drift: (Math.random() - 0.5) * 0.4
        });
    }
}

crearParticulas();

function animarParticulas() {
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

// AJUSTAR AL CAMBIAR DE TAMAÑO

window.addEventListener("resize", () => {
    ajustarCanvas();
    crearParticulas();

    clearTimeout(temporizadorResize);

    temporizadorResize = setTimeout(() => {
        if (intro.style.display === "none") {
            iniciarCorazon();
        }
    }, 300);
});

animarParticulas();
escribirIntro();