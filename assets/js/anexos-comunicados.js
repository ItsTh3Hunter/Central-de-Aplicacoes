// Formatos com prévia no editor e no carrossel. Os demais arquivos ficam disponíveis para download.
const tiposImagem = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]);

function ehImagem(arquivo) {
  return tiposImagem.has(arquivo.type);
}

function iniciarAnexosComunicados(campoTexto) {
  // AJUSTE AQUI os limites dos anexos. Os tamanhos são em MB.
  const limitePorArquivo = 5;
  const limiteTotal = 20;
  const limiteDeArquivos = 12;
  const megabyte = 1024 * 1024;
  const arquivosInput = document.getElementById("arquivos-comunicado");
  const lista = document.getElementById("editor-anexos");
  const statusEditor = document.getElementById("status-editor");
  let anexos = [];

  function prepararAnexo(arquivo) {
    return {
      arquivo,
      visualizacao: ehImagem(arquivo) ? URL.createObjectURL(arquivo) : null,
    };
  }

  function mostrarAnexos() {
    lista.replaceChildren();
    lista.hidden = anexos.length === 0;
    for (const anexo of anexos) {
      const item = document.createElement("li");
      if (anexo.visualizacao) {
        const imagem = document.createElement("img");
        imagem.src = anexo.visualizacao;
        imagem.alt = "";
        item.append(imagem);
      }
      const nome = document.createElement("span");
      nome.textContent = anexo.arquivo.name;
      const remover = document.createElement("button");
      remover.type = "button";
      remover.className = "botao";
      remover.textContent = "Remover";
      remover.setAttribute("aria-label", `Remover ${anexo.arquivo.name}`);
      remover.addEventListener("click", () => {
        if (anexo.visualizacao) URL.revokeObjectURL(anexo.visualizacao);
        anexos = anexos.filter((item) => item !== anexo);
        mostrarAnexos();
      });
      item.append(nome, remover);
      lista.append(item);
    }
  }

  function limpar() {
    // Solte as URLs de prévia ao trocar de aviso ou fechar o editor.
    for (const anexo of anexos) {
      if (anexo.visualizacao) URL.revokeObjectURL(anexo.visualizacao);
    }
    anexos = [];
  }

  function adicionarArquivos(arquivos) {
    statusEditor.textContent = "";
    let tamanho = anexos.reduce(
      (total, anexo) => total + anexo.arquivo.size,
      0,
    );
    for (const arquivo of arquivos) {
      if (
        !arquivo.size ||
        arquivo.size > limitePorArquivo * megabyte ||
        tamanho + arquivo.size > limiteTotal * megabyte ||
        anexos.length >= limiteDeArquivos
      ) {
        statusEditor.textContent = `O arquivo “${arquivo.name}” não foi anexado. Use até ${limiteDeArquivos} arquivos de ${limitePorArquivo} MB, somando até ${limiteTotal} MB.`;
        continue;
      }
      anexos.push(prepararAnexo(arquivo));
      tamanho += arquivo.size;
    }
    mostrarAnexos();
  }

  // O seletor e a colagem passam pela mesma validação de anexos.
  arquivosInput.addEventListener("change", () => {
    adicionarArquivos(arquivosInput.files);
    arquivosInput.value = "";
  });
  campoTexto.addEventListener("paste", (evento) => {
    const arquivos = evento.clipboardData?.files;
    if (!arquivos?.length) return;
    if (!evento.clipboardData.getData("text/plain")) evento.preventDefault();
    adicionarArquivos(arquivos);
  });

  return {
    carregar(arquivos) {
      limpar();
      anexos = arquivos.map(prepararAnexo);
      arquivosInput.value = "";
      mostrarAnexos();
    },
    obterArquivos: () => anexos.map((anexo) => anexo.arquivo),
    limpar,
  };
}
