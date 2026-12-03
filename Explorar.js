// Unidades usadas no modelo: distância em UA, tempo em anos e massas solares.
// Com estas unidades, a constante gravitacional fica G = 4π².
const G = 4 * Math.PI * Math.PI;
const massaTerrestreEmMassasSolares = 3.003e-6;

const pagina = document.querySelector(".pagina-explorar");

// Os raios dos planetas imaginários são definidos em raios terrestres.
// O tamanho em píxeis é ampliado para continuar visível junto ao Sol.
const planetaAzul = {
    elemento: document.querySelector("#planeta-azul"),
    guia: document.querySelector("#guia-orbita-azul"),

    semiEixoMaior: 1.30, // a = 1,30 UA.
    excentricidade: 0.05, // órbita quase circular.
    anguloInicial: 0, // 0 radianos: começa à direita do Sol, no periélio.
    raioEmTerras: 1.0, // raio físico imaginário, comparado com o da Terra.
    massaEmTerras: 1.0,
    massa: 1.0 * massaTerrestreEmMassasSolares,
    massaDoSol: 1, // M = 1 massa solar.

    x: 0,
    y: 0,
    velocidadeX: 0,
    velocidadeY: 0,
    aceleracaoX: 0,
    aceleracaoY: 0
};

const planetaVermelho = {
    elemento: document.querySelector("#planeta-vermelho"),
    guia: document.querySelector("#guia-orbita-vermelho"),
    semiEixoMaior: 1.00,
    excentricidade: 0.03,
    anguloInicial: 1.1,
    raioEmTerras: 0.7,
    massaEmTerras: 0.34,
    massa: 0.34 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaLaranja = {
    elemento: document.querySelector("#planeta-laranja"),
    guia: document.querySelector("#guia-orbita-laranja"),
    semiEixoMaior: 1.68,
    excentricidade: 0.02,
    anguloInicial: 2.3,
    raioEmTerras: 1.45,
    massaEmTerras: 3.0,
    massa: 3.0 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaVerde = {
    elemento: document.querySelector("#planeta-verde"),
    guia: document.querySelector("#guia-orbita-verde"),
    semiEixoMaior: 2.12,
    excentricidade: 0.05,
    anguloInicial: 3.6,
    raioEmTerras: 1.1,
    massaEmTerras: 0.9,
    massa: 0.9 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetaRoxo = {
    elemento: document.querySelector("#planeta-roxo"),
    guia: document.querySelector("#guia-orbita-roxo"),
    semiEixoMaior: 2.65,
    excentricidade: 0.035,
    anguloInicial: 5.0,
    raioEmTerras: 2.2,
    massaEmTerras: 8.0,
    massa: 8.0 * massaTerrestreEmMassasSolares,
    massaDoSol: 1,
    x: 0, y: 0, velocidadeX: 0, velocidadeY: 0, aceleracaoX: 0, aceleracaoY: 0
};

const planetas = [
    planetaVermelho,
    planetaAzul,
    planetaLaranja,
    planetaVerde,
    planetaRoxo
];

// A órbita dura cerca de a^(3/2) anos quando a estrela tem 1 massa solar.
// A simulação avança 0,08 anos por segundo real para os movimentos serem visíveis.
const anosSimuladosPorSegundo = 0.08;

function prepararPlaneta(planeta) {
    const distanciaInicial = planeta.semiEixoMaior * (1 - planeta.excentricidade);
    /* Periélio: r = a(1 - e)
       Para o azul: r = 1,30 × (1 - 0,05) = 1,235 UA.
       Começa a 1,235 UA do Sol, no ponto mais próximo da sua elipse. */

    planeta.x = distanciaInicial * Math.cos(planeta.anguloInicial);
    planeta.y = distanciaInicial * Math.sin(planeta.anguloInicial);
    /* Seno e cosseno convertem a distância e o ângulo em coordenadas horizontal e vertical:
       x = r cos(0) = 1,235 × 1 = 1,235 UA.
       y = r sin(0) = 1,235 × 0 = 0 UA.
       Portanto, começa à direita do Sol. */

    const velocidadeInicial = Math.sqrt(
        G * (planeta.massaDoSol + planeta.massa) * (1 + planeta.excentricidade) / distanciaInicial
    );
    /* Velocidade no periélio: v = √[GM(1 + e) / r].
       v = √[(39,4784 × 1 × 1,05) / 1,235]
       ≈ 5,7935 UA/ano.
       Esta velocidade é perpendicular à linha que liga o planeta ao Sol. */

    planeta.velocidadeX = -velocidadeInicial * Math.sin(planeta.anguloInicial);
    planeta.velocidadeY = velocidadeInicial * Math.cos(planeta.anguloInicial);
    /* Com o ângulo inicial igual a 0:
       vx = -5,7935 × sin(0) = 0 UA/ano.
       vy =  5,7935 × cos(0) = 5,7935 UA/ano.
       Assim, o planeta começa a mover-se para cima no desenho. */
}

function calcularAceleracao(planeta) {
    const distanciaAoQuadrado = planeta.x * planeta.x + planeta.y * planeta.y;
    const distancia = Math.sqrt(distanciaAoQuadrado);
    const fatorGravitacional = -G * planeta.massaDoSol / (distancia * distancia * distancia);
    // Nesta etapa, cada planeta sente a gravidade da estrela, que fica fixa;
    // ainda não calculo a atração gravitacional entre os próprios planetas.
    /* A aceleração indica como a velocidade do planeta muda devido à gravidade. */

    planeta.aceleracaoX = fatorGravitacional * planeta.x;
    planeta.aceleracaoY = fatorGravitacional * planeta.y;
    /* Soma também a atração de todos os outros planetas.
       Para cada um, dx e dy apontam do planeta atual para o outro planeta. */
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
    /* A massa do planeta vizinho aparece em G·m/r³.
       Assim, planetas mais massivos exercem uma atração maior. */
    /* A gravidade dá a = -GM(x, y) / r³.
       No início do planeta azul, r = 1,235 UA e (x, y) = (1,235, 0):
       fator = -(39,4784 × 1) / 1,235³ ≈ -20,9584 ano⁻².
       ax = -191,8318 × 0,5904 ≈ -113,2575 UA/ano² (aceleração para a esquerda).
       ay = -20,9584 × 0 = 0 UA/ano².
       O sinal negativo aponta a aceleração para o Sol. */
}

function moverPlanetas(deltaTempo) {
    // Recalcula todas as interações a partir das posições atuais antes do passo.
    for (const planeta of planetas) {
        calcularAceleracao(planeta);
    }

    /*metodo de Euler-Cromer semi-implícito para atualizar a posição e a velocidade dos planetas
    Simula movimento em pequenos passos, gravidade muda velocidade e nova velocidade é usada para atualizar a posição*/
    for (const planeta of planetas) {
        planeta.velocidadeX += planeta.aceleracaoX * deltaTempo;
        planeta.velocidadeY += planeta.aceleracaoY * deltaTempo;
        /* Euler-Cromer semi-implícito — primeiro atualiza a velocidade:
           v nova = v atual + a atual × Δt.
           No início do planeta azul, ax ≈ -25,8837 UA/ano² e ay = 0.
           A aceleração da posição atual altera a velocidade durante este passo. */

        planeta.x += planeta.velocidadeX * deltaTempo;
        planeta.y += planeta.velocidadeY * deltaTempo;
        /* Depois usa a velocidade nova para atualizar a posição:
           x nova = x atual + vx nova × Δt.
           y nova = y atual + vy nova × Δt.
           É semi-implícito porque a posição usa a velocidade já atualizada. */

    }
}

function desenharPlanetas() {
    const largura = pagina.clientWidth;
    const altura = pagina.clientHeight;
    let distanciaMaisLonga = 0;

    for (const planeta of planetas) {
        const distanciaMaxima = planeta.semiEixoMaior * (1 + planeta.excentricidade);
        /* Afélio: r = a(1 + e).
           No planeta roxo: 2,65 × (1 + 0,035) = 2,74275 UA.
           O código procura o maior afélio para ajustar o desenho à página. */
        if (distanciaMaxima > distanciaMaisLonga) {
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
           No planeta azul: b = 1,30√(1 - 0,05²) ≈ 1,2984 UA.
           A escala converte estes comprimentos de UA para píxeis. */

        const deslocamentoDoCentro = planeta.semiEixoMaior * planeta.excentricidade * escala;
        /* O Sol fica num foco, não no centro da elipse:
           No planeta azul: a·e = 1,30 × 0,05 = 0,065 UA entre o foco e o centro.
           Multiplica-se pela escala para obter o deslocamento em píxeis. */

        planeta.guia.style.width = `${raioMaior * 2}px`;
        planeta.guia.style.height = `${raioMenor * 2}px`;
        planeta.guia.style.left = `${centroX - deslocamentoDoCentro * Math.cos(planeta.anguloInicial)}px`;
        planeta.guia.style.top = `${centroY + deslocamentoDoCentro * Math.sin(planeta.anguloInicial)}px`;
        planeta.guia.style.transform = `translate(-50%, -50%) rotate(${-planeta.anguloInicial}rad)`;

        planeta.elemento.style.left = `${centroX + planeta.x * escala}px`;
        planeta.elemento.style.top = `${centroY - planeta.y * escala}px`;
        planeta.elemento.style.width = `${Math.max(10, planeta.raioEmTerras * 14)}px`;
        /* Converte a posição atual de UA para píxeis.
           No ecrã, y é invertido: valores matemáticos positivos ficam para cima.
           O tamanho visual usa o raio imaginário em raios terrestres × 14 px;
           este aumento mantém planetas distintos e visíveis no ecrã. */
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
    /* Converte o intervalo real entre imagens para tempo da simulação.
       O intervalo real é limitado a 0,05 s; depois × 0,08 anos/s. */

    moverPlanetas(deltaTempo);
    desenharPlanetas();
    requestAnimationFrame(animar);
}

for (const planeta of planetas) {
    prepararPlaneta(planeta);
}

for (const planeta of planetas) {
    calcularAceleracao(planeta);
}

desenharPlanetas();
requestAnimationFrame(animar);
window.addEventListener("resize", desenharPlanetas);
