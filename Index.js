const pagina = document.querySelector(".pagina-explorar");
const cameraSistema = document.querySelector("#camera-sistema");
const campoEstrelado = document.querySelector("#campo-estrelado");
const contextoEstrelado = campoEstrelado.getContext("2d");
const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let estrelas = [];
let larguraDoCampo = 0;
let alturaDoCampo = 0;
function redimensionarCampoEstrelado() {
    const proporcaoDePixeis = Math.min(window.devicePixelRatio || 1, 2);
    larguraDoCampo = pagina.clientWidth;
    alturaDoCampo = pagina.clientHeight;

    campoEstrelado.width = Math.round(larguraDoCampo * proporcaoDePixeis);
    campoEstrelado.height = Math.round(alturaDoCampo * proporcaoDePixeis);
    contextoEstrelado.setTransform(proporcaoDePixeis, 0, 0, proporcaoDePixeis, 0, 0);

    const quantidadeDeEstrelas = Math.min(
        1800,
        Math.max(90, Math.floor(larguraDoCampo * alturaDoCampo / 1300))
    );

    estrelas = Array.from({ length: quantidadeDeEstrelas }, () => {
        const escolhaDeTamanho = Math.random();
        let raio;

        if (escolhaDeTamanho < 0.84) {
            raio = 0.35 + Math.random() * 0.5;
        } else if (escolhaDeTamanho < 0.98) {
            raio = 0.85 + Math.random() * 0.7;
        } else {
            raio = 1.55 + Math.random() * 1.1;
        }

        const cores = ["255, 255, 255", "205, 225, 255", "255, 235, 210"];

        return {
            x: Math.random() * larguraDoCampo,
            y: Math.random() * alturaDoCampo,
            raio,
            brilhoBase: 0.24 + Math.random() * 0.58,
            variacao: Math.random() < 0.18 ? 0.95 : 0.3 + Math.random() * 0.45,
            velocidadeDoPiscar: 0.00035 + Math.random() * 0.0015,
            fase: Math.random() * Math.PI * 2,
            cor: cores[Math.floor(Math.random() * cores.length)]
        };
    });
}

function desenharEstrelas(instante) {
    contextoEstrelado.clearRect(0, 0, larguraDoCampo, alturaDoCampo);

    for (const estrela of estrelas) {
        const pulsacao = movimentoReduzido
            ? 0.5
            : (Math.sin(instante * estrela.velocidadeDoPiscar + estrela.fase) + 1) / 2;
        const brilho = Math.min(1, estrela.brilhoBase * (0.55 + estrela.variacao * pulsacao));

        contextoEstrelado.beginPath();
        contextoEstrelado.arc(estrela.x, estrela.y, estrela.raio, 0, Math.PI * 2);
        contextoEstrelado.fillStyle = `rgba(${estrela.cor}, ${brilho})`;
        contextoEstrelado.shadowColor = `rgba(${estrela.cor}, ${brilho})`;
        contextoEstrelado.shadowBlur = estrela.raio > 1.4 ? estrela.raio * 2.5 : 0;
        contextoEstrelado.fill();
    }

    contextoEstrelado.shadowBlur = 0;
}