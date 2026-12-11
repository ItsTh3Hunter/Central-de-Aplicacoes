// EDITOR DE COMUNICADOS
function iniciarEditorComunicados(carregarAvisos) {
  const campo = (formulario, nome) => formulario.elements.namedItem(nome);
  const editor = document.getElementById("comunicados-dialog");
  editor
    .querySelector("[data-fechar]")
    .addEventListener("click", () => editor.close());

  // Texto, prazo e anexos são salvos juntos.
  const comunicadoForm = document.getElementById("comunicado-form");
  const comunicadoSeletor = document.getElementById("selecionar-comunicado");
  const statusEditor = document.getElementById("status-editor");
  const excluir = document.getElementById("excluir-comunicado");
  const anexosEditor = iniciarAnexosComunicados(campo(comunicadoForm, "texto"));
  const formatoPrazo = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  let listaComunicados = [];
  let editando;

  function preencherPrazo(prazo) {
    if (prazo === null || prazo === undefined) return "";
    const partes = Object.fromEntries(
      formatoPrazo.formatToParts(prazo).map(({ type, value }) => [type, value]),
    );
    return `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}`;
  }

  function interpretarPrazo(valor) {
    if (!valor) return null;
    // O campo recebe a hora de Brasília, independentemente do fuso do computador.
    const utc = Date.parse(`${valor}Z`);
    const ajuste = Date.parse(`${preencherPrazo(utc)}Z`) - utc;
    const prazo = utc - ajuste;
    if (preencherPrazo(prazo) !== valor)
      throw new Error("Informe uma data e hora válidas para Brasília.");
    return prazo;
  }

  function selecionarComunicado() {
    editando = listaComunicados.find(
      (comunicado) => comunicado.id === Number(comunicadoSeletor.value),
    );
    campo(comunicadoForm, "titulo").value = editando?.titulo || "";
    campo(comunicadoForm, "texto").value = editando?.texto || "";
    campo(comunicadoForm, "expira").value = preencherPrazo(editando?.expira);
    document.getElementById("salvar-comunicado").textContent = editando
      ? "Salvar alterações"
      : "Salvar comunicado";
    excluir.hidden = !editando;
    anexosEditor.carregar(editando?.anexos || []);
  }

  async function carregarComunicados(selecionado) {
    listaComunicados = await carregarAvisos();
    if (!editor.open) return;
    const agora = Date.now();
    comunicadoSeletor.replaceChildren(new Option("Novo comunicado", ""));
    for (const comunicado of listaComunicados) {
      const expirado = comunicado.expira !== null && comunicado.expira <= agora;
      const rotulo = expirado
        ? `${comunicado.titulo} · expirado`
        : comunicado.titulo;
      comunicadoSeletor.add(new Option(rotulo, comunicado.id));
    }
    comunicadoSeletor.value = selecionado == null ? "" : String(selecionado);
    selecionarComunicado();
    document.getElementById("conteudo-editor").hidden = false;
  }

  document
    .getElementById("abrir-comunicados")
    .addEventListener("click", async () => {
      document.getElementById("conteudo-editor").hidden = true;
      statusEditor.textContent = "Carregando comunicados…";
      editor.showModal();
      try {
        await carregarComunicados();
        statusEditor.textContent = "";
      } catch {
        statusEditor.textContent =
          "Falha ao abrir os comunicados. Confira se o navegador permite armazenamento local.";
      }
    });
  comunicadoSeletor.addEventListener("change", selecionarComunicado);
  editor.addEventListener("close", anexosEditor.limpar);

  async function gravarComunicado(operacao, mensagem, selecionado) {
    // Bloqueie os controles até salvar e recarregar a lista.
    const painel = document.getElementById("conteudo-editor");
    painel.inert = true;
    statusEditor.textContent = "Salvando…";
    try {
      await operacao();
      statusEditor.textContent = mensagem;
      await carregarComunicados(selecionado);
    } catch (erro) {
      statusEditor.textContent = erro.message;
    } finally {
      painel.inert = false;
    }
  }

  comunicadoForm.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const campos = new FormData(comunicadoForm);
    const titulo = campos.get("titulo").trim();
    const texto = campos.get("texto").trim();
    const arquivos = anexosEditor.obterArquivos();
    if (!titulo || (!texto && !arquivos.length)) {
      statusEditor.textContent =
        "Preencha o título e escreva um texto ou acrescente um anexo.";
      return;
    }
    const antigo = editando;
    gravarComunicado(
      () =>
        alterarAviso(antigo, {
          titulo,
          texto,
          expira: interpretarPrazo(campos.get("expira")),
          anexos: arquivos,
        }),
      "Comunicado salvo.",
      antigo?.id,
    );
  });

  excluir.addEventListener("click", () => {
    if (
      !editando ||
      !window.confirm(`Excluir o comunicado “${editando.titulo}”?`)
    )
      return;
    gravarComunicado(() => alterarAviso(editando), "Comunicado excluído.");
  });
}
