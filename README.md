# Application Center

Static page in HTML, CSS and JavaScript for bringing together web system shortcuts and displaying internal announcements with attachments, deadlines and a carousel.

**Problem solved:** internal system links and announcements were scattered — this page centralizes the shortcuts and notices in one place.

Open `index.html` in the browser and keep the folder structure when copying the project.

```text
index.html
README.md
assets/
├── css/styles.css
├── js/
└── img/
```

## JavaScript

| File in `assets/js/` | Where to maintain it |
| --- | --- |
| `atalhos.js` | Buttons, icons and system addresses. |
| `carrossel.js` | Time between notices, transition duration and pagination. |
| `editor-comunicados.js` | Form, deadlines and save and delete actions. |
| `anexos-comunicados.js` | Paste, select or remove files, preview formats and size limits. |
| `armazenamento-comunicados.js` | Reading and writing notices and attachments in IndexedDB. |
| `inicializacao.js` | Page initialization and refreshing notices when returning to the tab. |

`index.html` loads the files with `defer`, in the order indicated by the `script` tags. Initialization comes last.

## Shortcuts

To add a button, copy an item from the `aplicativos` list at the beginning of `assets/js/atalhos.js` and fill in the name, icon and link. The order of the list defines the order of the buttons. To use your own image, place the file in `assets/img/` and fill in `imagem` with a path relative to the HTML, such as `assets/img/sistema.png`. The field also accepts a URL. Save the file and reload the page.

The `assets/css/styles.css` file contains the colors and layout. The color variables are at the beginning of the file.

## Announcements

- Open **Edit** to add, change or delete notices. Paste text, images and files into the text field or select files in **Add files**.
- **Display until** uses Brasília time. Leave it empty to display with no deadline. Expired notices remain available in the editor.
- Use the controls to navigate through the notices and their parts or pause automatic advancing. Adjust the interval at the beginning of `assets/js/carrossel.js`.
- Announcements and attachments stay in the local storage of the browser profile where they were saved. Each browser keeps its own list.
