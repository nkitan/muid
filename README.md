# Markdown WYSIWYG Editor

## How to Build and Run

1. **Install TypeScript** (if not already installed):
   ```pwsh
   npm install -g typescript
   ```
2. **Compile the TypeScript:**
   ```pwsh
   npx tsc
   ```
3. **Open `index.html` in your browser.**
   - No server is required; it works as a static file.

## Project Structure
- `index.html` – Main HTML file, includes Tailwind CSS and Marked.js via CDN.
- `main.ts` – TypeScript logic for two-way Markdown/WYSIWYG binding.
- `main.js` – Compiled JavaScript (auto-generated).
- `tsconfig.json` – TypeScript configuration.

## Design Decisions
- **Two-way binding:** Changes in either the Markdown textarea or the WYSIWYG pane update the other.
- **Markdown parsing:** Uses the `marked` library for Markdown-to-HTML. A simple custom function is used for HTML-to-Markdown (can be improved for more accuracy).
- **No frameworks:** Pure TypeScript and DOM manipulation for simplicity.
- **Styling:** Tailwind CSS via CDN for a clean, responsive UI.

## Known Limitations / Future Improvements
- The HTML-to-Markdown conversion is basic and may not handle all edge cases or complex formatting.
- Toolbar actions use `document.execCommand`, which is deprecated but widely supported. For production, consider a modern rich text editing library.
- No local storage or export features yet.
- No image or table support (can be added).

## Credits
- [Marked.js](https://marked.js.org/) for Markdown parsing.
- [Tailwind CSS](https://tailwindcss.com/) for styling.
