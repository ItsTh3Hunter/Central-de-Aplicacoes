# Central de Aplicações

Página estática em HTML, CSS e JavaScript para reunir atalhos de sistemas web e exibir comunicados internos com anexos, prazo e carrossel.

Abra `index.html` no navegador e mantenha a estrutura de pastas ao copiar o projeto.

```text
index.html
README.md
assets/
├── css/styles.css
├── js/
└── img/
```

## JavaScript

| Arquivo em `assets/js/`        | Onde fazer manutenção                                                           |
| ------------------------------ | ------------------------------------------------------------------------------- |
| `atalhos.js`                   | Botões, ícones e endereços dos sistemas.                                        |
| `carrossel.js`                 | Tempo entre avisos, duração da virada e paginação.                              |
| `editor-comunicados.js`        | Formulário, prazos e ações de salvar e excluir.                                 |
| `anexos-comunicados.js`        | Colar, selecionar ou remover arquivos, formatos de prévia e limites de tamanho. |
| `armazenamento-comunicados.js` | Leitura e gravação dos avisos e anexos no IndexedDB.                            |
| `inicializacao.js`             | Inicialização da página e atualização dos avisos ao voltar para a aba.          |

O `index.html` carrega os arquivos com `defer`, na ordem indicada pelas tags `script`. A inicialização fica por último.

## Atalhos

Para adicionar um botão, copie um item da lista `aplicativos` no início de `assets/js/atalhos.js` e preencha o nome, o ícone e o link. A ordem da lista define a ordem dos botões. Para usar uma imagem própria, coloque o arquivo em `assets/img/` e preencha `imagem` com um caminho relativo ao HTML, como `assets/img/sistema.png`. O campo também aceita uma URL. Salve o arquivo e recarregue a página.

O arquivo `assets/css/styles.css` contém as cores e o layout. As variáveis de cor ficam no início do arquivo.

## Comunicados

- Abra **Editar** para adicionar, alterar ou excluir avisos. Cole texto, imagens e arquivos no campo de texto ou selecione arquivos em **Adicionar arquivos**.
- **Exibir até** usa o horário de Brasília. Deixe vazio para exibir sem prazo. Avisos expirados continuam disponíveis no editor.
- Use os controles para navegar pelos avisos e suas partes ou pausar o avanço automático. Ajuste o intervalo no início de `assets/js/carrossel.js`.
- Os comunicados e anexos ficam no armazenamento local do perfil de navegador em que foram salvos. Cada navegador mantém sua própria lista.
