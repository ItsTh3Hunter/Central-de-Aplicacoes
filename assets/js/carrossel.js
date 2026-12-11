// Exibe os avisos ativos e controla a paginação, a virada e o avanço automático.
function iniciarCarrosselComunicados() {
  // AJUSTE AQUI os tempos em milissegundos do avanço automático e da virada de página.
  const intervaloCarrossel = 5000;
  const duracaoVirada = 620;
  const painelComunicados = document.getElementById("painel-comunicados");
  const paginas = document.getElementById("paginas-comunicado");
  const slide = document.getElementById("slide-comunicado");
  const conteudoComunicado = document.getElementById("conteudo-comunicado");
  const movimentoReduzido = matchMedia("(prefers-reduced-motion: reduce)");
  let comunicadosRecebidos = [];
  let comunicadosAtivos = [];
  let indice = 0;
  let parteAtual = 0;
  let totalPartes = 1;
  let timerExpiracao;
  let idExibido = null;
  let versaoExibida = null;
  let urlsSlide = [];
  let encerrarVirada;
  let pausado = movimentoReduzido.matches;

  function animarVirada(paginaAnterior, urlsAnteriores, passo) {
    // A cópia visual fica por cima do aviso atual enquanto a página vira.
    paginaAnterior.removeAttribute("id");
    for (const elemento of paginaAnterior.querySelectorAll("[id]"))
      elemento.removeAttribute("id");
    paginaAnterior.classList.add("pagina-anterior");
    paginaAnterior.setAttribute("aria-hidden", "true");
    paginaAnterior.inert = true;
    paginas.append(paginaAnterior);

    const origem = passo > 0 ? "left center" : "right center";
    const giro = (graus) => `rotateY(${-passo * graus}deg)`;
    const tempo = {
      duration: duracaoVirada,
      easing: "cubic-bezier(.45, .08, .26, 1)",
    };
    const saida = paginaAnterior.animate(
      [
        {
          transformOrigin: origem,
          transform: giro(0),
          opacity: 1,
          boxShadow: "0 0 0 rgb(18 41 62 / 0%)",
        },
        {
          transformOrigin: origem,
          transform: giro(64),
          opacity: 1,
          boxShadow: "0 4px 18px rgb(18 41 62 / 16%)",
          offset: 0.62,
        },
        {
          transformOrigin: origem,
          transform: giro(90),
          opacity: 0,
          boxShadow: "0 0 0 rgb(18 41 62 / 0%)",
        },
      ],
      { ...tempo, fill: "forwards" },
    );
    const entrada = slide.animate([{ opacity: 0.6 }, { opacity: 1 }], tempo);

    encerrarVirada = () => {
      saida.onfinish = null;
      saida.cancel();
      entrada.cancel();
      paginaAnterior.remove();
      for (const url of urlsAnteriores) URL.revokeObjectURL(url);
      encerrarVirada = null;
    };
    saida.onfinish = encerrarVirada;
  }

  function prepararVirada(passo) {
    encerrarVirada?.();
    return passo && !movimentoReduzido.matches ? slide.cloneNode(true) : null;
  }

  function ajustarImagens() {
    conteudoComunicado.style.removeProperty("--altura-imagem");
    const quantidade = conteudoComunicado.querySelectorAll("img").length;
    if (!quantidade) return;

    // Meça o texto e os links para usar nas imagens todo o espaço que sobrar na mesma tela.
    conteudoComunicado.classList.add("medindo-comunicado");
    const espaco = paginas.clientHeight - conteudoComunicado.offsetHeight;
    conteudoComunicado.classList.remove("medindo-comunicado");
    const altura = Math.floor((espaco - 2) / quantidade);
    if (altura >= Math.min(96, paginas.clientHeight / 3)) {
      conteudoComunicado.style.setProperty("--altura-imagem", `${altura}px`);
    }
  }

  function mostrarParte(parte = parteAtual) {
    // Cada coluna tem a largura do painel e representa uma parte do mesmo aviso.
    const largura = conteudoComunicado.clientWidth;
    totalPartes = largura
      ? Math.max(1, Math.round(conteudoComunicado.scrollWidth / largura))
      : 1;
    parteAtual = Math.max(0, Math.min(parte, totalPartes - 1));
    conteudoComunicado.style.setProperty("--parte-comunicado", parteAtual);

    const limites = paginas.getBoundingClientRect();
    for (const link of conteudoComunicado.querySelectorAll("a")) {
      const posicao = link.getBoundingClientRect();
      link.inert =
        posicao.right <= limites.left + 1 || posicao.left >= limites.right - 1;
    }

    const totalAvisos = comunicadosAtivos.length;
    document.getElementById("carrossel-controles").hidden =
      totalAvisos < 2 && totalPartes < 2;
    const aviso = `Aviso ${indice + 1}/${totalAvisos}`;
    const pagina = `Parte ${parteAtual + 1}/${totalPartes}`;
    document.getElementById("posicao-comunicado").textContent =
      totalAvisos > 1 && totalPartes > 1
        ? `${aviso} · ${pagina}`
        : totalPartes > 1
          ? pagina
          : aviso;
  }

  function mostrarSlide(manual = false, passo = 0) {
    const comunicado = comunicadosAtivos[indice];
    const anexos = document.getElementById("anexos-slide");
    painelComunicados.classList.toggle("sem-comunicados", !comunicado);
    if (
      (comunicado?.id ?? null) === idExibido &&
      (comunicado?.versao ?? null) === versaoExibida &&
      document.getElementById("titulo-slide").textContent
    ) {
      mostrarParte();
      return;
    }

    const paginaAnterior = prepararVirada(passo);
    const urlsAnteriores = urlsSlide;
    urlsSlide = [];

    idExibido = comunicado?.id ?? null;
    versaoExibida = comunicado?.versao ?? null;
    slide.setAttribute("aria-live", manual ? "polite" : "off");
    document.getElementById("titulo-slide").textContent =
      comunicado?.titulo || "Bem-vindo à Central de Aplicações";
    const texto = document.getElementById("texto-slide");
    texto.textContent = comunicado
      ? comunicado.texto
      : "Nenhum comunicado ativo no momento.";
    texto.hidden = !texto.textContent;
    anexos.replaceChildren();
    anexos.hidden = !comunicado?.anexos.length;
    for (const arquivo of comunicado?.anexos || []) {
      const item = document.createElement("li");
      const url = URL.createObjectURL(arquivo);
      urlsSlide.push(url);
      if (ehImagem(arquivo)) {
        const imagem = document.createElement("img");
        imagem.src = url;
        imagem.alt = arquivo.name;
        imagem.className = "imagem-comunicado";
        item.append(imagem);
      }
      const link = document.createElement("a");
      link.href = url;
      link.textContent = arquivo.name;
      link.title = arquivo.name;
      link.download = arquivo.name;
      item.append(link);
      anexos.append(item);
    }

    ajustarImagens();
    mostrarParte(passo < 0 ? Infinity : 0);
    if (paginaAnterior) animarVirada(paginaAnterior, urlsAnteriores, passo);
    else for (const url of urlsAnteriores) URL.revokeObjectURL(url);
  }

  function atualizarComunicados() {
    // Agende a próxima troca por vencimento, inclusive quando o carrossel está pausado.
    clearTimeout(timerExpiracao);
    const agora = Date.now();
    comunicadosAtivos = comunicadosRecebidos.filter(
      (comunicado) => comunicado.expira === null || comunicado.expira > agora,
    );
    const mesmoSlide = comunicadosAtivos.findIndex(
      (comunicado) => comunicado.id === idExibido,
    );
    indice = Math.max(0, mesmoSlide);
    mostrarSlide();
    const proximoPrazo = Math.min(
      ...comunicadosAtivos.map((comunicado) => comunicado.expira ?? Infinity),
    );
    if (Number.isFinite(proximoPrazo))
      timerExpiracao = setTimeout(
        atualizarComunicados,
        Math.min(proximoPrazo - agora, 2147483647),
      );
  }

  function navegarComunicados(passo, manual) {
    const novaParte = parteAtual + passo;
    const mesmoAviso = novaParte >= 0 && novaParte < totalPartes;
    if (mesmoAviso || (comunicadosAtivos.length === 1 && totalPartes > 1)) {
      const paginaAnterior = prepararVirada(passo);
      mostrarParte((novaParte + totalPartes) % totalPartes);
      if (paginaAnterior) animarVirada(paginaAnterior, [], passo);
      return;
    }

    if (comunicadosAtivos.length < 2) return;
    indice =
      (indice + passo + comunicadosAtivos.length) % comunicadosAtivos.length;
    mostrarSlide(manual, passo);
  }

  document
    .getElementById("comunicado-anterior")
    .addEventListener("click", () => navegarComunicados(-1, true));
  document
    .getElementById("comunicado-seguinte")
    .addEventListener("click", () => navegarComunicados(1, true));
  const pausa = document.getElementById("pausar-comunicados");
  pausa.textContent = pausado ? "Retomar" : "Pausar";
  pausa.addEventListener("click", () => {
    pausado = !pausado;
    pausa.textContent = pausado ? "Retomar" : "Pausar";
  });
  movimentoReduzido.addEventListener("change", (evento) => {
    if (evento.matches) encerrarVirada?.();
  });
  new ResizeObserver(() => {
    encerrarVirada?.();
    ajustarImagens();
    mostrarParte();
  }).observe(paginas);
  setInterval(() => {
    if (
      !pausado &&
      !document.hidden &&
      !slide.matches(":hover, :focus-within") &&
      !document.querySelector("dialog[open]")
    )
      navegarComunicados(1, false);
  }, intervaloCarrossel);

  return (avisos) => {
    comunicadosRecebidos = avisos;
    atualizarComunicados();
  };
}
