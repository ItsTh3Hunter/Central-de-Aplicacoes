// Conecta o editor e o carrossel à mesma leitura dos comunicados salvos.
const mostrarComunicadosNoCarrossel = iniciarCarrosselComunicados();

async function carregarAvisos() {
  const avisos = await listarAvisos();
  mostrarComunicadosNoCarrossel(avisos);
  document.getElementById("status-portal").textContent = "";
  return avisos;
}

async function atualizarAvisosVisiveis() {
  try {
    await carregarAvisos();
  } catch {
    document.getElementById("status-portal").textContent =
      "Falha ao carregar os comunicados salvos neste navegador.";
  }
}

mostrarAtalhos();
iniciarEditorComunicados(carregarAvisos);
document.getElementById("abrir-comunicados").hidden = false;
atualizarAvisosVisiveis();
// Consulte o armazenamento ao voltar para a aba para refletir alterações feitas em outra janela.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) atualizarAvisosVisiveis();
});
