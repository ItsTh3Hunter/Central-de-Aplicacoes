// ARMAZENAMENTO LOCAL. IndexedDB mantém os avisos e os próprios arquivos no navegador.
// Mantenha o nome do banco para que o navegador continue encontrando os comunicados salvos nele.
const armazenamento = new Promise((resolve, reject) => {
  const pedido = indexedDB.open("central-aplicacoes", 1);
  pedido.onupgradeneeded = () =>
    pedido.result.createObjectStore("comunicados", {
      keyPath: "id",
      autoIncrement: true,
    });
  pedido.onsuccess = () => resolve(pedido.result);
  pedido.onerror = () => reject(pedido.error);
});

async function listarAvisos() {
  const banco = await armazenamento;
  const avisos = await new Promise((resolve, reject) => {
    const pedido = banco
      .transaction("comunicados")
      .objectStore("comunicados")
      .getAll();
    pedido.onsuccess = () => resolve(pedido.result);
    pedido.onerror = () => reject(pedido.error);
  });
  // Mostre primeiro os avisos mais recentes, pelo identificador gerado pelo banco.
  return avisos.reverse();
}

// Envie só os dados para criar. Envie o aviso anterior e os dados para editar, ou só o aviso anterior para excluir.
async function alterarAviso(anterior, dados) {
  const banco = await armazenamento;
  return new Promise((resolve, reject) => {
    const transacao = banco.transaction("comunicados", "readwrite");
    const avisos = transacao.objectStore("comunicados");
    let conflito = false;
    transacao.oncomplete = resolve;
    transacao.onabort = () =>
      reject(
        new Error(
          conflito
            ? "O comunicado foi alterado em outra aba. Feche e reabra o editor."
            : "Falha ao salvar o comunicado no navegador. Confira o espaço de armazenamento disponível.",
        ),
      );
    if (!anterior) {
      avisos.add({ ...dados, versao: 1 });
      return;
    }

    // Compare a versão dentro da mesma transação para detectar edições feitas em outra aba.
    const pedido = avisos.get(anterior.id);
    pedido.onsuccess = () => {
      if (pedido.result?.versao !== anterior.versao) {
        conflito = true;
        transacao.abort();
      } else if (dados) {
        avisos.put({ ...dados, id: anterior.id, versao: anterior.versao + 1 });
      } else {
        avisos.delete(anterior.id);
      }
    };
  });
}
