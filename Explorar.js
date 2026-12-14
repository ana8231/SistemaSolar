// Unidades usadas no modelo: distância em UA, tempo em anos e massas solares
// Com estas unidades, a constante gravitacional fica G = 4π²
const G = 4 * Math.PI * Math.PI;
const massaTerrestreEmMassasSolares = 3.003e-6;

const pagina = document.querySelector(".pagina-explorar");
const cameraSistema = document.querySelector("#camera-sistema");
const campoEstrelado = document.querySelector("#campo-estrelado");
const contextoEstrelado = campoEstrelado.getContext("2d");
const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const painelInformacoes = document.querySelector("#painel-informacoes");
const botaoFecharInformacoes = document.querySelector("#fechar-informacoes");

let estrelas = [];
let larguraDoCampo = 0;
let alturaDoCampo = 0;
let planetaEmZoom = null;
let temporizadorFechoPainel = null;
let temporizadorZoom = null;
let orbitaPausadaParaZoom = false;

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

// Os raios dos planetas são definidos em raios terrestres
// O tamanho em píxeis é ampliado para continuar visível junto ao Sol
const planetaEstilhado = {
    elemento: document.querySelector("#planeta-azul"),
    guia: document.querySelector("#guia-orbita-azul"),

    nome: "Estilhado",
    tipo: "Rochoso fragmentado",
    descricao: "O centro explodiu e restaram ilhas de superfície fragmentada.",
    semiEixoMaior: 1.05, // segunda órbita, em UA
    excentricidade: 0.05,
    anguloInicial: 0, // 0 radianos: começa à direita do Sol, no periélio
    raioEmTerras: 0.9,
    massaEmTerras: 0.45,
    massa: 0.45 * massaTerrestreEmMassasSolares,
    massaDoSol: 1, // M = 1 massa solar

    x: 0,
    y: 0,
    velocidadeX: 0,
    velocidadeY: 0,
    aceleracaoX: 0,
    aceleracaoY: 0
};

const planetaIris = {
    elemento: document.querySelector("#planeta-vermelho"),
    guia: document.querySelector("#guia-orbita-vermelho"),
    nome: "Iris",
    tipo: "Rochoso",
    descricao: "Planeta rochoso coberto por rachaduras coloridas.",
    semiEixoMaior: 0.70,
    excentricidade: 0.02,
    anguloInicial: 1.1,
    raioEmTerras: 0.7,
    massaEmTerras: 0.38,
    massa: 0.38 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaMiral = {
    elemento: document.querySelector("#planeta-laranja"),
    guia: document.querySelector("#guia-orbita-laranja"),
    nome: "Miral",
    tipo: "Oceânico",
    descricao: "Mundo oceânico com ilhas em forma de espiral.",
    semiEixoMaior: 1.50,
    excentricidade: 0.12,
    anguloInicial: 2.3,
    raioEmTerras: 1.45,
    massaEmTerras: 1.6,
    massa: 1.6 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaNimbo = {
    elemento: document.querySelector("#planeta-verde"),
    guia: document.querySelector("#guia-orbita-verde"),
    nome: "Nimbo",
    tipo: "Gasoso",
    descricao: "Planeta gasoso coberto por várias nuvens.",
    semiEixoMaior: 2.05,
    excentricidade: 0.04,
    anguloInicial: 3.6,
    raioEmTerras: 3.2,
    massaEmTerras: 17.0,
    massa: 17.0 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaAro = {
    elemento: document.querySelector("#planeta-roxo"),
    guia: document.querySelector("#guia-orbita-roxo"),
    nome: "Aro",
    tipo: "Rodeado por luas",
    descricao: "Planeta rodeado por um anel.",
    semiEixoMaior: 2.55,
    excentricidade: 0.035,
    anguloInicial: 5.0,
    raioEmTerras: 3.8,
    massaEmTerras: 25.0,
    massa: 25.0 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaErebo = {
    elemento: document.querySelector("#planeta-rosa"),
    guia: document.querySelector("#guia-orbita-rosa"),
    nome: "Érebo",
    tipo: "Órbita muito alongada",
    descricao: "Planeta de órbita muito alongada, que só se torna visível quando passa perto do Sol.",
    semiEixoMaior: 3.60,
    excentricidade: 0.72,
    anguloInicial: 0.8,
    raioEmTerras: 0.45,
    massaEmTerras: 0.05,
    massa: 0.05 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    afetaEscala: false,
    visibilidadeTotalAte: 1.35,
    visibilidadeZeroApos: 1.90,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetas = [
    planetaIris,
    planetaEstilhado,
    planetaMiral,
    planetaNimbo,
    planetaAro,
    planetaErebo
];

// A órbita dura cerca de a^(3/2) anos quando a estrela tem 1 massa solar
// A simulação avança 0,08 anos por segundo real para os movimentos serem visíveis
const anosSimuladosPorSegundo = 0.08;

function prepararPlaneta(planeta) {
    const distanciaInicial = planeta.semiEixoMaior * (1 - planeta.excentricidade);
    /* Periélio: r = a(1 - e)
       Para Estilhado: r = 1,05 × (1 - 0,05) = 0,9975 UA
       Começa a 0,9975 UA do Sol, no ponto mais próximo da sua elipse */

    planeta.x = distanciaInicial * Math.cos(planeta.anguloInicial);
    planeta.y = distanciaInicial * Math.sin(planeta.anguloInicial);
    /* Seno e cosseno convertem a distância e o ângulo em coordenadas horizontal e vertical
       Para Estilhado, x = r cos(0) = 0,9975 × 1 = 0,9975 UA
       y = r sin(0) = 0,9975 × 0 = 0 UA
       Portanto, começa à direita do Sol */

    const velocidadeInicial = Math.sqrt(
        G * (planeta.massaDoSol + planeta.massa) * (1 + planeta.excentricidade) / distanciaInicial
    );
    /* Velocidade no periélio: v = √[GM(1 + e) / r]
       v = √[(39,4784 × 1 × 1,05) / 0,9975]
       ≈ 6,4464 UA/ano para Estilhado
       Esta velocidade é perpendicular à linha que liga o planeta ao Sol */

    planeta.velocidadeX = -velocidadeInicial * Math.sin(planeta.anguloInicial);
    planeta.velocidadeY = velocidadeInicial * Math.cos(planeta.anguloInicial);
    /* Com o ângulo inicial igual a 0 de Estilhado
       vx = -6,4464 × sin(0) = 0 UA/ano
       vy =  6,4464 × cos(0) = 6,4464 UA/ano
       Assim, começa a mover-se para cima no desenho */
}

function calcularAceleracao(planeta) {
    const distanciaAoQuadrado = planeta.x * planeta.x + planeta.y * planeta.y;
    const distancia = Math.sqrt(distanciaAoQuadrado);
    const fatorGravitacional = -G * planeta.massaDoSol / (distancia * distancia * distancia);
    // A estrela fica fixa; a seguir somo a atração de todos os outros planetas.
    /* A aceleração indica como a velocidade do planeta muda devido à gravidade */

    planeta.aceleracaoX = fatorGravitacional * planeta.x;
    planeta.aceleracaoY = fatorGravitacional * planeta.y;
    /* Soma também a atração de todos os outros planetas
       Para cada um, dx e dy apontam do planeta atual para o outro planeta */
    for (const outroPlaneta of planetas) {
        if (outroPlaneta === planeta) {
            continue;
        }

        const distanciaX = outroPlaneta.x - planeta.x;
        const distanciaY = outroPlaneta.y - planeta.y;
        const distanciaEntrePlanetas = Math.sqrt(
            distanciaX * distanciaX + distanciaY * distanciaY
        );
        const puxaoDoOutroPlaneta = G * outroPlaneta.massa
            / (distanciaEntrePlanetas * distanciaEntrePlanetas * distanciaEntrePlanetas);

        planeta.aceleracaoX += puxaoDoOutroPlaneta * distanciaX;
        planeta.aceleracaoY += puxaoDoOutroPlaneta * distanciaY;
    }
    /* A massa do planeta vizinho aparece em G·m/r³
       Assim, planetas mais massivos exercem uma atração maior */
    /* A estrela contribui com a = -GM(x, y) / r³.
       Para Estilhado no início, r = 0,9975 UA e (x, y) = (0,9975, 0):
       fator da estrela = -(39,4784 × 1) / 0,9975³ ≈ -39,7760 ano⁻².
       A estrela sozinha dá ax ≈ -39,6766 e ay = 0 UA/ano².
       Somando os outros planetas, fica aproximadamente:
       ax = -39,6769 e ay = -0,0005 UA/ano².
       O pequeno valor extra vem da atração dos outros planetas. */
}

function moverPlanetas(deltaTempo) {
    // Recalcula todas as interações a partir das posições atuais antes do passo
    for (const planeta of planetas) {
        calcularAceleracao(planeta);
    }

    /*metodo de Euler-Cromer semi-implícito para atualizar a posição e a velocidade dos planetas
    Simula movimento em pequenos passos, gravidade muda velocidade e nova velocidade é usada para atualizar a posição*/
    for (const planeta of planetas) {
        planeta.velocidadeX += planeta.aceleracaoX * deltaTempo;
        planeta.velocidadeY += planeta.aceleracaoY * deltaTempo;
        /* Euler-Cromer semi-implícito — primeiro atualiza a velocidade:
           v nova = v atual + a atual × Δt
           No início de Estilhado, ax ≈ -39,6769 e ay ≈ -0,0005 UA/ano²
           A aceleração da posição atual altera a velocidade durante este passo */

        planeta.x += planeta.velocidadeX * deltaTempo;
        planeta.y += planeta.velocidadeY * deltaTempo;
        /* Depois usa a velocidade nova para atualizar a posição
           x nova = x atual + vx nova × Δt
           y nova = y atual + vy nova × Δt
           É semi-implícito porque a posição usa a velocidade já atualizada */

    }
}

function desenharPlanetas() {
    const largura = pagina.clientWidth;
    const altura = pagina.clientHeight;
    let distanciaMaisLonga = 0;

    for (const planeta of planetas) {
        const distanciaMaxima = planeta.semiEixoMaior * (1 + planeta.excentricidade);
        /* Afélio: r = a(1 + e)
           Érebo chega a 6,192 UA, mas não define a escala da página,
           porque fica invisível durante a maior parte da órbita.
           Aro: 2,55 × (1 + 0,035) = 2,63925 UA. */
        if (planeta.afetaEscala !== false && distanciaMaxima > distanciaMaisLonga) {
            distanciaMaisLonga = distanciaMaxima;
        }
    }

    const escala = Math.min(largura * 0.44, altura * 0.40) / distanciaMaisLonga;
    const centroX = largura / 2;
    const centroY = altura / 2;

    for (const planeta of planetas) {
        const raioMaior = planeta.semiEixoMaior * escala;
        const raioMenor = raioMaior * Math.sqrt(1 - planeta.excentricidade ** 2);
        /* Semi-eixo menor: b = a√(1 - e²)
           Em Estilhado: b = 1,05√(1 - 0,05²) ≈ 1,0487 UA
           A escala converte estes comprimentos de UA para píxeis */

        const deslocamentoDoCentro = planeta.semiEixoMaior * planeta.excentricidade * escala;
        /* O Sol fica num foco, não no centro da elipse
           Em Estilhado: a·e = 1,05 × 0,05 = 0,0525 UA entre o foco e o centro
           Multiplica-se pela escala para obter o deslocamento em píxeis */

        planeta.guia.style.width = `${raioMaior * 2}px`;
        planeta.guia.style.height = `${raioMenor * 2}px`;
        planeta.guia.style.left = `${centroX - deslocamentoDoCentro * Math.cos(planeta.anguloInicial)}px`;
        planeta.guia.style.top = `${centroY + deslocamentoDoCentro * Math.sin(planeta.anguloInicial)}px`;
        planeta.guia.style.transform = `translate(-50%, -50%) rotate(${-planeta.anguloInicial}rad)`;

        planeta.pixelX = centroX + planeta.x * escala;
        planeta.pixelY = centroY - planeta.y * escala;
        planeta.elemento.style.left = `${planeta.pixelX}px`;
        planeta.elemento.style.top = `${planeta.pixelY}px`;
        planeta.elemento.classList.toggle("planeta-selecionado", planeta === planetaEmZoom);
        planeta.elemento.style.width = `${Math.max(10, planeta.raioEmTerras * 14)}px`;
        if (typeof planeta.visibilidadeTotalAte === "number") {
            const distanciaAoSol = Math.sqrt(planeta.x * planeta.x + planeta.y * planeta.y);
            const intervaloDeDesvanecimento = planeta.visibilidadeZeroApos - planeta.visibilidadeTotalAte;
            const opacidade = Math.max(0, Math.min(1,
                1 - (distanciaAoSol - planeta.visibilidadeTotalAte) / intervaloDeDesvanecimento
            ));
            planeta.elemento.style.opacity = `${opacidade}`;
            /* Érebo fica totalmente visível até 1,35 UA e desaparece aos 1,90 UA. */
        }
        /* Converte a posição atual de UA para píxeis
           No ecrã, y é invertido: valores matemáticos positivos ficam para cima
           O tamanho visual usa o raio imaginário em raios terrestres × 14 px
           este aumento mantém planetas distintos e visíveis no ecrã */
    }

    if (planetaEmZoom) {
        const zoom = largura <= 700 ? 3.2 : 5;
        const posicaoEsquerda = largura * (largura <= 700 ? 0.22 : 0.27);
        const deslocamentoX = posicaoEsquerda - planetaEmZoom.pixelX * zoom;
        const deslocamentoY = centroY - planetaEmZoom.pixelY * zoom;
        cameraSistema.style.transform = `translate(${deslocamentoX}px, ${deslocamentoY}px) scale(${zoom})`;
    } else {
        cameraSistema.style.transform = "translate(0, 0) scale(1)";
    }
}

let instanteAnterior = null;

function animar(instanteAtual) {
    if (instanteAnterior === null) {
        instanteAnterior = instanteAtual;
    }

    const segundosReais = Math.min((instanteAtual - instanteAnterior) / 1000, 0.05);
    instanteAnterior = instanteAtual;
    const deltaTempo = segundosReais * anosSimuladosPorSegundo;
    /* Converte o intervalo real entre imagens para tempo da simulação
       O intervalo real é limitado a 0,05 s; depois × 0,08 anos/s */

    if (!orbitaPausadaParaZoom) {
        moverPlanetas(deltaTempo);
    }
    desenharPlanetas();
    desenharEstrelas(instanteAtual);
    requestAnimationFrame(animar);
}

function abrirPainelAro() {
    window.clearTimeout(temporizadorFechoPainel);
    window.clearTimeout(temporizadorZoom);
    planetaEmZoom = planetaAro;
    orbitaPausadaParaZoom = true;
    planetaAro.elemento.setAttribute("aria-expanded", "true");
    cameraSistema.classList.add("camera-ampliar");
    pagina.classList.add("modo-zoom");
    painelInformacoes.hidden = false;
    desenharPlanetas();
    requestAnimationFrame(() => painelInformacoes.classList.add("visivel"));
    temporizadorZoom = window.setTimeout(() => {
        cameraSistema.classList.remove("camera-ampliar");
        orbitaPausadaParaZoom = false;
    }, 900);
}

function fecharPainelAro() {
    if (planetaEmZoom !== planetaAro) {
        return;
    }

    planetaEmZoom = null;
    window.clearTimeout(temporizadorZoom);
    orbitaPausadaParaZoom = false;
    planetaAro.elemento.setAttribute("aria-expanded", "false");
    cameraSistema.classList.add("camera-ampliar");
    pagina.classList.remove("modo-zoom");
    painelInformacoes.classList.remove("visivel");
    desenharPlanetas();

    window.clearTimeout(temporizadorFechoPainel);
    temporizadorFechoPainel = window.setTimeout(() => {
        if (planetaEmZoom === null) {
            painelInformacoes.hidden = true;
            cameraSistema.classList.remove("camera-ampliar");
        }
    }, 900);
}

planetaAro.elemento.addEventListener("click", () => {
    if (planetaEmZoom === planetaAro) {
        fecharPainelAro();
    } else {
        abrirPainelAro();
    }
});

botaoFecharInformacoes.addEventListener("click", () => {
    fecharPainelAro();
    planetaAro.elemento.focus();
});

for (const planeta of planetas) {
    prepararPlaneta(planeta);
}

for (const planeta of planetas) {
    calcularAceleracao(planeta);
}

redimensionarCampoEstrelado();
desenharPlanetas();
desenharEstrelas(0);
requestAnimationFrame(animar);
window.addEventListener("resize", () => {
    redimensionarCampoEstrelado();
    desenharPlanetas();
});
