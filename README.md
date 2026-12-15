# Markdown WYSIWYG Editor

A beautiful, modern, and themeable Markdown editor built with React, Tailwind CSS, shadcn/ui, and Marked.js. Features live preview, split view, auto-save, keyboard shortcuts, and theme customization.

## Features

- **Live Markdown Preview:** See your Markdown rendered in real time as you type.
- **Split, Editor, and Preview Views:** Toggle between editing, previewing, or both.
- **Auto-Save:** Optionally auto-save your work to local storage.
- **Download & Upload:** Download your Markdown as a `.md` file or upload an existing one.
- **Copy HTML/Markdown:** Copy the rendered HTML or raw Markdown to your clipboard.
- **Word & Character Count:** Live statistics as you write.
- **Sample Content:** Quickly load a sample Markdown document.
- **Theme & Accent Customization:** Choose from multiple color themes and accent colors.
- **Keyboard Shortcuts:**
  - <kbd>Ctrl+S</kbd> to download
  - <kbd>Ctrl+Shift+F</kbd> to toggle fullscreen
- **Responsive & Accessible:** Works great on all devices and supports keyboard navigation.

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/nkitan/muid
   cd muid
   ```
2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```
3. **Start the development server:**
   ```bash
   npm run dev
   # or
   yarn dev
   ```
4. **Open in your browser:**
   Visit [http://localhost:5173](http://localhost:5173) (or the port shown in your terminal).

### Build for Production

```bash
npm run build
# or
yarn build
```
The output will be in the `dist/` folder.

## Project Structure

- `index.html` – Main HTML file (Vite entry).
- `src/main.tsx` – React entry point; mounts `App` inside `ThemeProvider`.
- `src/App.tsx` – Renders the Markdown editor.
- `src/MarkdownEditor.tsx` – The core editor component with all features.
- `src/components/` – UI components (Button, Card, Input, Textarea, ThemeProvider, ThemeSelector).
- `src/theme.css` – Custom theme and accent color variables.
- `src/index.css` – Tailwind CSS input; `src/output.css` is generated from it by `npm run build:css`.
- `tailwind.config.js` – Tailwind theme (colors, typography, animations).
- `vite.config.ts` – Vite configuration for development/build.

## Development

```bash
npm run typecheck   # tsc --noEmit
npm run build:css   # Regenerate src/output.css from src/index.css
npm run build       # build:css + production build into dist/
npm run preview     # Serve the production build
```

## Customization

- **Themes:** Choose from Light, Dark, Sepia, Nord, and Dracula.
- **Accent Colors:** Blue, Purple, Orange, Green, Pink.
- **Easily extendable:** Add more themes or accents in `ThemeProvider.tsx` and `theme.css`.

## Credits
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Marked.js](https://marked.js.org/)

## License

MIT — see [LICENSE](LICENSE).
