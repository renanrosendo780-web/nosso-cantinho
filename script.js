/* =========================================================
   NOSSO CANTINHO ❤️
   JAVASCRIPT COMPLETO — VERSÃO CORRIGIDA
========================================================= */

"use strict";


/* =========================================================
   1. ELEMENTOS PRINCIPAIS
========================================================= */

const botaoHistoria = document.getElementById("botao-historia");
const conteudo = document.getElementById("conteudo");

const botaoSurpresa = document.getElementById("botao-surpresa");
const surpresaMensagem = document.getElementById("surpresa-mensagem");


/* =========================================================
   2. ENTRAR NO NOSSO MUNDINHO ❤️
========================================================= */

if (botaoHistoria && conteudo) {

    botaoHistoria.addEventListener("click", () => {

        conteudo.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

}


/* =========================================================
   3. NAVEGAÇÃO SUAVE
========================================================= */

const linksMenu = document.querySelectorAll(
    '.cabecalho a[href^="#"]'
);

linksMenu.forEach(link => {

    link.addEventListener("click", evento => {

        const destino = link.getAttribute("href");

        if (!destino || destino === "#") {
            return;
        }

        let elementoDestino;

        try {

            elementoDestino = document.querySelector(destino);

        } catch (erro) {

            console.warn("Destino inválido:", destino);
            return;

        }

        if (!elementoDestino) {
            return;
        }

        evento.preventDefault();

        elementoDestino.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

});


/* =========================================================
   4. CONTADOR DO RELACIONAMENTO ❤️

   Data do início:
   20/04/2026

   Janeiro = 0
   Fevereiro = 1
   Março = 2
   Abril = 3
========================================================= */

const dataInicio = new Date(
    2026,
    3,
    20,
    0,
    0,
    0
);

const elementoDias =
    document.getElementById("dias");

const elementoHoras =
    document.getElementById("horas");

const elementoMinutos =
    document.getElementById("minutos");

const elementoSegundos =
    document.getElementById("segundos");

const totalDias =
    document.getElementById("totalDias");

const totalHoras =
    document.getElementById("totalHoras");

const totalMinutos =
    document.getElementById("totalMinutos");

const totalSegundos =
    document.getElementById("totalSegundos");


function atualizarContador() {

    const agora = new Date();

    let diferenca =
        agora.getTime() -
        dataInicio.getTime();

    if (diferenca < 0) {
        diferenca = 0;
    }

    const segundosTotais =
        Math.floor(diferenca / 1000);

    const dias =
        Math.floor(
            segundosTotais / 86400
        );

    const horas =
        Math.floor(
            (segundosTotais % 86400) / 3600
        );

    const minutos =
        Math.floor(
            (segundosTotais % 3600) / 60
        );

    const segundos =
        segundosTotais % 60;


    /* Contador principal */

    if (elementoDias) {
        elementoDias.textContent = dias;
    }

    if (elementoHoras) {
        elementoHoras.textContent =
            String(horas).padStart(2, "0");
    }

    if (elementoMinutos) {
        elementoMinutos.textContent =
            String(minutos).padStart(2, "0");
    }

    if (elementoSegundos) {
        elementoSegundos.textContent =
            String(segundos).padStart(2, "0");
    }


    /* Contador total */

    if (totalDias) {
        totalDias.textContent = dias;
    }

    if (totalHoras) {
        totalHoras.textContent =
            Math.floor(
                diferenca /
                (1000 * 60 * 60)
            );
    }

    if (totalMinutos) {
        totalMinutos.textContent =
            Math.floor(
                diferenca /
                (1000 * 60)
            );
    }

    if (totalSegundos) {
        totalSegundos.textContent =
            Math.floor(
                diferenca / 1000
            );
    }

}


atualizarContador();

setInterval(
    atualizarContador,
    1000
);


/* =========================================================
   5. CARTA PRINCIPAL 💌
   UMA CARTA PARA VOCÊ
========================================================= */

const abrirCarta =
    document.getElementById("abrirCarta");

const textoCarta =
    document.getElementById("textoCarta");


if (abrirCarta && textoCarta) {

    /* =====================================================
       ESTADO INICIAL
       A carta começa FECHADA
    ===================================================== */

    textoCarta.classList.remove("aberta");

    textoCarta.setAttribute(
        "aria-hidden",
        "true"
    );

    abrirCarta.setAttribute(
        "aria-expanded",
        "false"
    );

    abrirCarta.textContent =
        "Abrir minha carta 💌";


    /* =====================================================
       ABRIR / FECHAR CARTA
    ===================================================== */

    abrirCarta.addEventListener(
        "click",
        evento => {

            evento.preventDefault();

            const cartaAberta =
                textoCarta.classList.contains("aberta");


            /* =============================================
               FECHAR CARTA
            ============================================= */

            if (cartaAberta) {

                textoCarta.classList.remove(
                    "aberta"
                );

                textoCarta.setAttribute(
                    "aria-hidden",
                    "true"
                );

                abrirCarta.setAttribute(
                    "aria-expanded",
                    "false"
                );

                abrirCarta.textContent =
                    "Abrir minha carta 💌";

                return;
            }


            /* =============================================
               ABRIR CARTA
            ============================================= */

            textoCarta.classList.add(
                "aberta"
            );

            textoCarta.setAttribute(
                "aria-hidden",
                "false"
            );

            abrirCarta.setAttribute(
                "aria-expanded",
                "true"
            );

            abrirCarta.textContent =
                "Fechar minha carta 💌";


            /* Chuva de corações */

            criarCoracoes(
                evento.clientX,
                evento.clientY,
                8
            );

        }
    );

}


/* =========================================================
   6. CARTAS ESPECIAIS 💌
========================================================= */

const botoesCartasEspeciais =
    document.querySelectorAll(
        ".abrir-carta-especial"
    );


botoesCartasEspeciais.forEach(botao => {

    botao.addEventListener(
        "click",
        evento => {

            evento.preventDefault();

            const carta =
                botao.parentElement?.querySelector(
                    ".conteudo-carta-especial"
                );

            if (!carta) {
                return;
            }

            const aberta =
                carta.classList.toggle("aberta");


            if (aberta) {

                botao.textContent =
                    "Fechar carta 💌";

                botao.setAttribute(
                    "aria-expanded",
                    "true"
                );

                carta.setAttribute(
                    "aria-hidden",
                    "false"
                );


                criarCoracoes(
                    evento.clientX,
                    evento.clientY,
                    6
                );

            } else {

                botao.textContent =
                    "Abrir carta";

                botao.setAttribute(
                    "aria-expanded",
                    "false"
                );

                carta.setAttribute(
                    "aria-hidden",
                    "true"
                );

            }

        }
    );

});


/* =========================================================
   7. GALERIA / MODAL 📸
========================================================= */

const modalGaleria =
    document.getElementById(
        "modalGaleria"
    );

const fecharGaleria =
    document.getElementById(
        "fecharGaleria"
    );

const fotoAnterior =
    document.getElementById(
        "fotoAnterior"
    );

const proximaFoto =
    document.getElementById(
        "proximaFoto"
    );

const imagemGaleria =
    document.getElementById(
        "imagemGaleria"
    );

const numeroFoto =
    document.getElementById(
        "numeroFoto"
    );

const totalFotosElemento =
    document.getElementById(
        "totalFotos"
    );

const tituloFoto =
    document.getElementById(
        "tituloFoto"
    );

const legendaFoto =
    document.getElementById(
        "legendaFoto"
    );

const dataFoto =
    document.getElementById(
        "dataFoto"
    );

const fotosGaleria =
    Array.from(
        document.querySelectorAll(".foto")
    );

let indiceFotoAtual = 0;


/* =========================================================
   ATUALIZAR GALERIA
========================================================= */

function atualizarGaleria() {

    if (
        !fotosGaleria.length ||
        !imagemGaleria
    ) {
        return;
    }

    if (
        indiceFotoAtual < 0 ||
        indiceFotoAtual >= fotosGaleria.length
    ) {
        indiceFotoAtual = 0;
    }

    const foto =
        fotosGaleria[indiceFotoAtual];

    const imagem =
        foto.querySelector("img");

    if (!imagem) {
        return;
    }


    imagemGaleria.src =
        foto.dataset.imagem ||
        imagem.currentSrc ||
        imagem.src;


    imagemGaleria.alt =
        imagem.alt ||
        "Nossa memória ❤️";


    if (legendaFoto) {

        legendaFoto.textContent =
            foto.dataset.legenda || "";

    }


    if (dataFoto) {

        dataFoto.textContent =
            foto.dataset.data || "";

    }


    if (numeroFoto) {

        numeroFoto.textContent =
            indiceFotoAtual + 1;

    }


    if (totalFotosElemento) {

        totalFotosElemento.textContent =
            fotosGaleria.length;

    }


    if (tituloFoto) {

        tituloFoto.textContent =
            "Nossa memória ❤️";

    }

}


/* =========================================================
   ABRIR GALERIA
========================================================= */

function abrirGaleria(indice) {

    if (
        !modalGaleria ||
        !fotosGaleria.length
    ) {
        return;
    }

    indiceFotoAtual =
        (
            indice +
            fotosGaleria.length
        ) %
        fotosGaleria.length;


    atualizarGaleria();


    modalGaleria.classList.add(
        "ativo"
    );


    modalGaleria.setAttribute(
        "aria-hidden",
        "false"
    );


    document.body.classList.add(
        "modal-aberto"
    );


    document.body.style.overflow =
        "hidden";

}


/* =========================================================
   FECHAR GALERIA
========================================================= */

function fecharModalGaleria() {

    if (!modalGaleria) {
        return;
    }

    modalGaleria.classList.remove(
        "ativo"
    );

    modalGaleria.setAttribute(
        "aria-hidden",
        "true"
    );

    document.body.classList.remove(
        "modal-aberto"
    );

    document.body.style.overflow = "";

}


/* =========================================================
   CLIQUE NAS FOTOS
========================================================= */

fotosGaleria.forEach(
    (foto, indice) => {

        const imagem =
            foto.querySelector("img");

        if (!imagem) {
            return;
        }

        imagem.style.cursor =
            "pointer";

        imagem.addEventListener(
            "click",
            () => {

                abrirGaleria(indice);

            }
        );

    }
);


/* =========================================================
   FOTO ANTERIOR
========================================================= */

if (fotoAnterior) {

    fotoAnterior.addEventListener(
        "click",
        evento => {

            evento.preventDefault();

            abrirGaleria(
                indiceFotoAtual - 1
            );

        }
    );

}


/* =========================================================
   PRÓXIMA FOTO
========================================================= */

if (proximaFoto) {

    proximaFoto.addEventListener(
        "click",
        evento => {

            evento.preventDefault();

            abrirGaleria(
                indiceFotoAtual + 1
            );

        }
    );

}


/* =========================================================
   FECHAR MODAL
========================================================= */

if (fecharGaleria) {

    fecharGaleria.addEventListener(
        "click",
        evento => {

            evento.preventDefault();

            fecharModalGaleria();

        }
    );

}


/* =========================================================
   CLICAR FORA DO MODAL
========================================================= */

if (modalGaleria) {

    modalGaleria.addEventListener(
        "click",
        evento => {

            if (
                evento.target ===
                modalGaleria
            ) {

                fecharModalGaleria();

            }

        }
    );

}


/* =========================================================
   CONTROLES DO TECLADO
========================================================= */

document.addEventListener(
    "keydown",
    evento => {

        if (
            !modalGaleria ||
            !modalGaleria.classList.contains("ativo")
        ) {
            return;
        }


        if (evento.key === "Escape") {

            fecharModalGaleria();

        }


        if (evento.key === "ArrowLeft") {

            abrirGaleria(
                indiceFotoAtual - 1
            );

        }


        if (evento.key === "ArrowRight") {

            abrirGaleria(
                indiceFotoAtual + 1
            );

        }

    }
);


/* =========================================================
   8. ABRA QUANDO... 💌
========================================================= */

const envelopes =
    document.querySelectorAll(
        ".envelope-botao"
    );

const mensagemEnvelope =
    document.getElementById(
        "mensagemEnvelope"
    );


envelopes.forEach(envelope => {

    envelope.addEventListener(
        "click",
        evento => {

            if (!mensagemEnvelope) {
                return;
            }


            const mensagem =
                envelope.dataset.mensagem ||
                "Eu te amo. ❤️";


            mensagemEnvelope.textContent =
                mensagem;


            mensagemEnvelope.classList.add(
                "mostrar"
            );


            mensagemEnvelope.setAttribute(
                "aria-hidden",
                "false"
            );


            criarCoracoes(
                evento.clientX,
                evento.clientY,
                8
            );

        }
    );

});


/* =========================================================
   9. CONTADOR DE ANIVERSÁRIO 🎂

   9 de setembro de 2026

   Janeiro = 0
   Fevereiro = 1
   Março = 2
   Abril = 3
   Maio = 4
   Junho = 5
   Julho = 6
   Agosto = 7
   Setembro = 8
   Outubro = 9
   Novembro = 10
   Dezembro = 11
========================================================= */

const ANIVERSARIO_MES = 8;
const ANIVERSARIO_DIA = 9;
const ANIVERSARIO_HORA = 0;
const ANIVERSARIO_MINUTO = 0;
const ANIVERSARIO_SEGUNDO = 0;


const aniversarioDias =
    document.getElementById(
        "aniversarioDias"
    );

const aniversarioHoras =
    document.getElementById(
        "aniversarioHoras"
    );

const aniversarioMinutos =
    document.getElementById(
        "aniversarioMinutos"
    );

const aniversarioSegundos =
    document.getElementById(
        "aniversarioSegundos"
    );

const mensagemAniversario =
    document.getElementById(
        "mensagemAniversario"
    );


function obterProximoAniversario() {

    const agora = new Date();

    let ano =
        agora.getFullYear();


    let proximoAniversario =
        new Date(
            ano,
            ANIVERSARIO_MES,
            ANIVERSARIO_DIA,
            ANIVERSARIO_HORA,
            ANIVERSARIO_MINUTO,
            ANIVERSARIO_SEGUNDO
        );


    if (
        proximoAniversario.getTime() <=
        agora.getTime()
    ) {

        ano++;


        proximoAniversario =
            new Date(
                ano,
                ANIVERSARIO_MES,
                ANIVERSARIO_DIA,
                ANIVERSARIO_HORA,
                ANIVERSARIO_MINUTO,
                ANIVERSARIO_SEGUNDO
            );

    }


    return proximoAniversario;

}


function atualizarAniversario() {

    const agora =
        new Date();


    const proximoAniversario =
        obterProximoAniversario();


    let diferenca =
        proximoAniversario.getTime() -
        agora.getTime();


    if (diferenca < 0) {
        diferenca = 0;
    }


    const segundosTotais =
        Math.floor(
            diferenca / 1000
        );


    const dias =
        Math.floor(
            segundosTotais / 86400
        );


    const horas =
        Math.floor(
            (segundosTotais % 86400) /
            3600
        );


    const minutos =
        Math.floor(
            (segundosTotais % 3600) /
            60
        );


    const segundos =
        segundosTotais % 60;


    if (aniversarioDias) {

        aniversarioDias.textContent =
            String(dias).padStart(
                2,
                "0"
            );

    }


    if (aniversarioHoras) {

        aniversarioHoras.textContent =
            String(horas).padStart(
                2,
                "0"
            );

    }


    if (aniversarioMinutos) {

        aniversarioMinutos.textContent =
            String(minutos).padStart(
                2,
                "0"
            );

    }


    if (aniversarioSegundos) {

        aniversarioSegundos.textContent =
            String(segundos).padStart(
                2,
                "0"
            );

    }


    /*
       A mensagem aparece somente
       quando o contador realmente chega a zero.
    */

    if (
        mensagemAniversario &&
        diferenca <= 0
    ) {

        mensagemAniversario.classList.add(
            "mostrar"
        );

        mensagemAniversario.setAttribute(
            "aria-hidden",
            "false"
        );

    } else if (mensagemAniversario) {

        mensagemAniversario.classList.remove(
            "mostrar"
        );

        mensagemAniversario.setAttribute(
            "aria-hidden",
            "true"
        );

    }

}


atualizarAniversario();

setInterval(
    atualizarAniversario,
    1000
);


/* =========================================================
   10. ÁREA SECRETA 🔐
========================================================= */

const senhaSecreta =
    document.getElementById(
        "senhaSecreta"
    );

const desbloquearSecreto =
    document.getElementById(
        "desbloquearSecreto"
    );

const bloqueioSecreto =
    document.getElementById(
        "bloqueio-secreto"
    );

const conteudoSecreto =
    document.getElementById(
        "conteudoSecreto"
    );

const erroSecreto =
    document.getElementById(
        "erroSecreto"
    );


/* =========================================================
   ALTERE A RESPOSTA SECRETA AQUI
========================================================= */

const respostaSecreta =
    "23536";


function tentarDesbloquear() {

    if (!senhaSecreta) {
        return;
    }


    const resposta =
        senhaSecreta.value
            .trim()
            .toLowerCase();


    const respostaCorreta =
        respostaSecreta
            .trim()
            .toLowerCase();


    if (
        resposta ===
        respostaCorreta
    ) {

        if (bloqueioSecreto) {

            bloqueioSecreto.style.display =
                "none";

        }


        if (conteudoSecreto) {

            conteudoSecreto.classList.add(
                "mostrar"
            );

            conteudoSecreto.setAttribute(
                "aria-hidden",
                "false"
            );

        }


        if (erroSecreto) {

            erroSecreto.textContent =
                "";

        }


        criarCoracoes(
            window.innerWidth / 2,
            window.innerHeight / 2,
            20
        );


    } else {

        if (erroSecreto) {

            erroSecreto.textContent =
                "Hmm... essa não é a resposta. Tente novamente ❤️";

        }


        senhaSecreta.classList.add(
            "erro"
        );


        setTimeout(
            () => {

                senhaSecreta.classList.remove(
                    "erro"
                );

            },
            500
        );

    }

}


if (desbloquearSecreto) {

    desbloquearSecreto.addEventListener(
        "click",
        evento => {

            evento.preventDefault();

            tentarDesbloquear();

        }
    );

}


if (senhaSecreta) {

    senhaSecreta.addEventListener(
        "keydown",
        evento => {

            if (evento.key === "Enter") {

                evento.preventDefault();

                tentarDesbloquear();

            }

        }
    );

}


/* =========================================================
   11. SURPRESA 🎁
========================================================= */

if (
    botaoSurpresa &&
    surpresaMensagem
) {

    botaoSurpresa.addEventListener(
        "click",
        evento => {

            evento.preventDefault();


            botaoSurpresa.classList.add(
                "abrindo"
            );


            criarCoracoes(
                evento.clientX,
                evento.clientY,
                20
            );


            setTimeout(
                () => {

                    surpresaMensagem.classList.add(
                        "mostrar"
                    );


                    surpresaMensagem.setAttribute(
                        "aria-hidden",
                        "false"
                    );


                    botaoSurpresa.style.display =
                        "none";

                },
                700
            );

        }
    );

}


/* =========================================================
   12. ANIMAÇÕES AO APARECER
========================================================= */

const elementosAnimados =
    document.querySelectorAll(
        ".secao, .momento, .motivo, .foto, " +
        ".timeline-item, .carta-especial, " +
        ".lugar-card, .futuro-grid article, " +
        ".entrada-diario, .curiosidades-grid article"
    );


if (
    "IntersectionObserver" in window
) {

    const observador =
        new IntersectionObserver(
            entradas => {

                entradas.forEach(
                    entrada => {

                        if (
                            entrada.isIntersecting
                        ) {

                            entrada.target.classList.add(
                                "visivel"
                            );


                            observador.unobserve(
                                entrada.target
                            );

                        }

                    }
                );

            },
            {
                threshold: 0.12
            }
        );


    elementosAnimados.forEach(
        elemento => {

            observador.observe(
                elemento
            );

        }
    );


} else {

    elementosAnimados.forEach(
        elemento => {

            elemento.classList.add(
                "visivel"
            );

        }
    );

}


/* =========================================================
   13. CORAÇÕES ❤️
========================================================= */

function criarCoracao(x, y) {

    const coracao =
        document.createElement(
            "span"
        );


    coracao.className =
        "coracao-flutuante";


    coracao.textContent =
        Math.random() > 0.15
            ? "❤️"
            : "✨";


    const tamanho =
        Math.random() * 15 + 12;


    const deslocamentoX =
        Math.random() * 100 - 50;


    const deslocamentoY =
        Math.random() * 50 - 25;


    coracao.style.left =
        `${x + deslocamentoX}px`;


    coracao.style.top =
        `${y + deslocamentoY}px`;


    coracao.style.fontSize =
        `${tamanho}px`;


    document.body.appendChild(
        coracao
    );


    setTimeout(
        () => {

            coracao.remove();

        },
        2200
    );

}


function criarCoracoes(
    x,
    y,
    quantidade = 8
) {

    for (
        let i = 0;
        i < quantidade;
        i++
    ) {

        setTimeout(
            () => {

                criarCoracao(
                    x,
                    y
                );

            },
            i * 70
        );

    }

}


/* =========================================================
   14. CORAÇÃO AO CLICAR NA PÁGINA ❤️
========================================================= */

document.addEventListener(
    "click",
    evento => {

        const interativo =
            evento.target.closest(
                "button, a, video, audio, input, textarea, select"
            );


        if (interativo) {
            return;
        }


        criarCoracao(
            evento.clientX,
            evento.clientY
        );

    }
);


/* =========================================================
   15. MENU ATIVO
========================================================= */

const secoes =
    document.querySelectorAll(
        "section[id]"
    );


const linksNavegacao =
    document.querySelectorAll(
        '.cabecalho nav a[href^="#"]'
    );


if (
    "IntersectionObserver" in window
) {

    const observadorMenu =
        new IntersectionObserver(
            entradas => {

                entradas.forEach(
                    entrada => {

                        if (
                            entrada.isIntersecting
                        ) {

                            const id =
                                entrada.target.id;


                            linksNavegacao.forEach(
                                link => {

                                    link.classList.remove(
                                        "ativo"
                                    );


                                    if (
                                        link.getAttribute(
                                            "href"
                                        ) ===
                                        `#${id}`
                                    ) {

                                        link.classList.add(
                                            "ativo"
                                        );

                                    }

                                }
                            );

                        }

                    }
                );

            },
            {
                threshold: 0.35
            }
        );


    secoes.forEach(
        secao => {

            observadorMenu.observe(
                secao
            );

        }
    );

}


/* =========================================================
   16. BOTÃO VOLTAR AO TOPO
========================================================= */

const botaoTopo =
    document.createElement(
        "button"
    );


botaoTopo.className =
    "botao-topo";


botaoTopo.type =
    "button";


botaoTopo.innerHTML =
    "↑";


botaoTopo.setAttribute(
    "aria-label",
    "Voltar ao topo"
);


document.body.appendChild(
    botaoTopo
);


function atualizarBotaoTopo() {

    if (
        window.scrollY > 500
    ) {

        botaoTopo.classList.add(
            "mostrar"
        );

    } else {

        botaoTopo.classList.remove(
            "mostrar"
        );

    }

}


window.addEventListener(
    "scroll",
    atualizarBotaoTopo,
    {
        passive: true
    }
);


atualizarBotaoTopo();


botaoTopo.addEventListener(
    "click",
    evento => {

        evento.preventDefault();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }
);


/* =========================================================
   17. EFEITO DE DIGITAÇÃO ✨
========================================================= */

const fraseInicial =
    document.querySelector(
        ".texto-digitacao"
    );


if (fraseInicial) {

    const textoOriginal =
        fraseInicial.textContent
            .replace(/\s+/g, " ")
            .trim();


    fraseInicial.textContent =
        "";


    let indiceDigitacao = 0;


    function escreverTexto() {

        if (
            indiceDigitacao <
            textoOriginal.length
        ) {

            fraseInicial.textContent +=
                textoOriginal.charAt(
                    indiceDigitacao
                );


            indiceDigitacao++;


            setTimeout(
                escreverTexto,
                35
            );

        }

    }


    setTimeout(
        escreverTexto,
        500
    );

}


/* =========================================================
   18. EFEITO DE BRILHO NAS FOTOS ✨
========================================================= */

document
    .querySelectorAll(".foto")
    .forEach(foto => {

        foto.addEventListener(
            "mousemove",
            evento => {

                const rect =
                    foto.getBoundingClientRect();


                const x =
                    evento.clientX -
                    rect.left;


                const y =
                    evento.clientY -
                    rect.top;


                foto.style.setProperty(
                    "--mouse-x",
                    `${x}px`
                );


                foto.style.setProperty(
                    "--mouse-y",
                    `${y}px`
                );

            }
        );


        foto.addEventListener(
            "mouseleave",
            () => {

                foto.style.removeProperty(
                    "--mouse-x"
                );


                foto.style.removeProperty(
                    "--mouse-y"
                );

            }
        );

    });


/* =========================================================
   19. PREVENIR ERROS DE IMAGEM 🖼️
========================================================= */

document
    .querySelectorAll("img")
    .forEach(img => {

        img.addEventListener(
            "error",
            () => {

                img.classList.add(
                    "imagem-erro"
                );

            }
        );

    });


/* =========================================================
   20. SUPORTE A ÁUDIOS E VÍDEOS 🎵🎥
========================================================= */

const audios =
    document.querySelectorAll(
        "audio"
    );


const videos =
    document.querySelectorAll(
        "video"
    );


/* =========================================================
   21. PROTEÇÕES EXTRAS
========================================================= */

window.addEventListener(
    "error",
    evento => {

        if (
            evento.target instanceof
            HTMLImageElement
        ) {

            evento.target.classList.add(
                "imagem-erro"
            );

        }

    },
    true
);


/* =========================================================
   22. CONSOLE ❤️
========================================================= */

console.log(
    "❤️ Nosso Cantinho carregado com sucesso!"
);


console.log(
    `📸 ${fotosGaleria.length} fotos encontradas na galeria.`
);


console.log(
    `🎵 ${audios.length} áudios encontrados.`
);


console.log(
    `🎥 ${videos.length} vídeos encontrados.`
);

/* =========================================================
   🔐 PROTEÇÃO DE ENTRADA
========================================================= */

const telaSenha = document.getElementById("telaSenha");
const senhaEntrada = document.getElementById("senhaEntrada");
const botaoEntrar = document.getElementById("botaoEntrar");
const erroSenha = document.getElementById("erroSenha");
const caixaSenha = document.querySelector(".caixa-senha");

const SENHA_SITE = "090909";


function entrarNoSite() {

    if (!senhaEntrada) return;

    const senhaDigitada = senhaEntrada.value.trim();

    if (senhaDigitada === SENHA_SITE) {

        erroSenha.textContent = "Acesso liberado. ❤️";

        if (telaSenha) {
            telaSenha.classList.add("oculta");
        }

        document.body.classList.remove("site-bloqueado");

        try {
            sessionStorage.setItem(
                "nossoCantinhoLiberado",
                "true"
            );
        } catch (erro) {
            console.warn(
                "Não foi possível salvar o acesso:",
                erro
            );
        }

        return;
    }

    erroSenha.textContent =
        "Hmm... essa não é a chave do nosso amor. 🥺❤️";

    if (caixaSenha) {

        caixaSenha.classList.remove("erro");

        void caixaSenha.offsetWidth;

        caixaSenha.classList.add("erro");
    }

    senhaEntrada.value = "";

    senhaEntrada.focus();
}


if (botaoEntrar) {

    botaoEntrar.addEventListener(
        "click",
        entrarNoSite
    );

}


if (senhaEntrada) {

    senhaEntrada.addEventListener(
        "keydown",
        function (evento) {

            if (evento.key === "Enter") {

                evento.preventDefault();

                entrarNoSite();
            }

        }
    );

}


/* Mantém o site bloqueado ao abrir */

try {

    const acessoLiberado =
        sessionStorage.getItem(
            "nossoCantinhoLiberado"
        );

    if (acessoLiberado === "true") {

        if (telaSenha) {
            telaSenha.classList.add("oculta");
        }

    }

} catch (erro) {

    console.warn(
        "Não foi possível verificar o acesso:",
        erro
    );

}