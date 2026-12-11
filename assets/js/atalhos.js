// PARA ADICIONAR MAIS BOTÕES, copie um bloco abaixo e ajuste nome, ícone e link.
// A ordem da lista é a ordem dos botões na tela. Salve este arquivo e recarregue a página.
// Os ícones padrão são ordens, backups, chamados, portal, relatorios e documentos.
const aplicativos = [
  {
    nome: "Ordens de serviço",
    icone: "ordens",
    link: "preencher aqui com o link de Ordens de serviço",
    // imagem: "preencher aqui com assets/img/nome-da-imagem.png ou com a URL da imagem",
  },
  {
    nome: "Backup",
    icone: "backups",
    link: "preencher aqui com o link de Backup",
  },
  {
    nome: "Chamados",
    icone: "chamados",
    link: "preencher aqui com o link de Chamados",
  },
  {
    nome: "Portal Interno",
    icone: "portal",
    link: "preencher aqui com o link do Portal Interno",
  },
  {
    nome: "Relatórios",
    icone: "relatorios",
    link: "preencher aqui com o link de Relatórios",
  },
  {
    nome: "Documentos",
    icone: "documentos",
    link: "preencher aqui com o link de Documentos",
  },
];

function mostrarAtalhos() {
  const grade = document.getElementById("grade-atalhos");
  const modelo = document.getElementById("modelo-atalho");
  const status = document.getElementById("status-atalho");
  grade.hidden = aplicativos.length === 0;
  status.textContent = grade.hidden ? "Nenhum atalho cadastrado." : "";

  for (const aplicativo of aplicativos) {
    const endereco = aplicativo.link.trim();
    // O texto de preenchimento mostra um aviso ao clicar no atalho.
    const configurado = /^https?:\/\//i.test(endereco);
    const atalho = document.createElement(configurado ? "a" : "button");
    atalho.className = "atalho";
    if (configurado) {
      atalho.href = endereco;
      atalho.target = "_blank";
      atalho.rel = "noopener";
    } else {
      atalho.type = "button";
      atalho.addEventListener("click", () => {
        status.textContent = `O atalho “${aplicativo.nome}” ainda não tem um link configurado.`;
      });
    }

    const conteudo = modelo.content.cloneNode(true);
    const imagemAtalho = conteudo.querySelector(".imagem-atalho");
    conteudo.querySelector(".nome-atalho").textContent = aplicativo.nome;
    if (aplicativo.imagem) {
      const imagem = document.createElement("img");
      imagem.src = aplicativo.imagem;
      imagem.alt = "";
      imagemAtalho.append(imagem);
    } else {
      const icone = document.createElement("span");
      icone.classList.add("icone", `icone-${aplicativo.icone || "portal"}`);
      imagemAtalho.append(icone);
    }
    atalho.append(conteudo);
    const item = document.createElement("li");
    item.append(atalho);
    grade.append(item);
  }
}
