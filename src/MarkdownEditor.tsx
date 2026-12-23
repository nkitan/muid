import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "./components/Button";
import { Textarea } from "./components/Textarea";
import { Card, CardContent } from "./components/Card";
import { Input } from "./components/Input";
import { ThemeSelector } from "./components/ThemeSelector";
import { countText, renderMarkdown } from "./utils/markdown";
import {
  getBrowserStorage,
  readStorage,
  removeStorage,
  writeStorage,
} from "./utils/theme";

const CONTENT_STORAGE_KEY = "markdown-editor-content";
const AUTOSAVE_STORAGE_KEY = "markdown-editor-autosave";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type ViewMode = "split" | "editor" | "preview";
type CopyTarget = "html" | "markdown";

const VIEW_OPTIONS: { id: ViewMode; label: string }[] = [
  { id: "editor", label: "Editor" },
  { id: "split", label: "Split View" },
  { id: "preview", label: "Preview" },
];

const SAMPLE_MARKDOWN = `# Sample Markdown

## Formatting

**Bold** and *italic* and ~~strikethrough~~

## Blockquotes

> This is a blockquote with a very important message that spans multiple lines to demonstrate how blockquotes are styled in our custom theme.

## Lists

### Unordered List
- List item 1
- List item 2
  - Nested item 2.1
  - Nested item 2.2
- List item 3

### Ordered List
1. First item
2. Second item
   1. Nested item 2.1
   2. Nested item 2.2
3. Third item

## Links and Images

[Link to Example](https://example.com)

![Image Alt Text](https://via.placeholder.com/150)

## Code

Inline \`code\` example

\`\`\`javascript
// Code block example
function greet(name) {
  console.log(\`Hello, \${name}!\`);
}
greet('World');
\`\`\`

## Tables

| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |

## Horizontal Rule

---

## Task Lists

- [x] Completed task
- [ ] Incomplete task
- [ ] Another task

## Custom HTML (if supported)

<div style="padding: 1rem; background-color: #f8f9fa; border-radius: 0.5rem;">
  This is custom HTML content
</div>
`;

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the legacy copy path below.
    }
  }

  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  let succeeded = false;
  try {
    succeeded = document.execCommand("copy");
  } finally {
    document.body.removeChild(helper);
  }
  if (!succeeded) {
    throw new Error("Clipboard access is unavailable");
  }
}

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = useState(() => {
    const storage = getBrowserStorage();
    if (readStorage(storage, AUTOSAVE_STORAGE_KEY) === "false") {
      return "";
    }
    return readStorage(storage, CONTENT_STORAGE_KEY) ?? "";
  });
  const [fileName, setFileName] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [view, setView] = useState<ViewMode>("split");
  const [isAutoSave, setIsAutoSave] = useState(() => {
    const storage = getBrowserStorage();
    const preference = readStorage(storage, AUTOSAVE_STORAGE_KEY);
    if (preference === "true" || preference === "false") {
      return preference === "true";
    }
    return Boolean(readStorage(storage, CONTENT_STORAGE_KEY));
  });
  const [copiedTarget, setCopiedTarget] = useState<CopyTarget | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const textStats = useMemo(() => countText(markdown), [markdown]);
  const renderedHtml = useMemo(() => {
    try {
      return renderMarkdown(markdown);
    } catch {
      return "";
    }
  }, [markdown]);

  // Auto-save content while enabled (and clear saved content when the editor is empty)
  useEffect(() => {
    if (!isAutoSave) {
      return;
    }
    const storage = getBrowserStorage();
    if (!markdown) {
      removeStorage(storage, CONTENT_STORAGE_KEY);
      setStorageWarning(null);
      return;
    }
    const saved = writeStorage(storage, CONTENT_STORAGE_KEY, markdown);
    setStorageWarning(saved ? null : "Auto-save failed: browser storage is unavailable.");
  }, [markdown, isAutoSave]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isFullscreen) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isFullscreen]);

  const showCopied = useCallback((target: CopyTarget) => {
    setCopiedTarget(target);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => setCopiedTarget(null), 2000);
  }, []);

  const handleMarkdownChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMarkdown(e.target.value);
  }, []);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    // Reset the input so selecting the same file again still triggers onChange.
    input.value = "";

    if (file.size > MAX_FILE_SIZE) {
      setActionError("File is too large. Please choose a Markdown file under 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result;
      if (typeof result !== "string") {
        setActionError("Could not read the selected file.");
        return;
      }
      setMarkdown(result);
      setFileName(file.name);
      setActionError(null);
    };
    reader.onerror = () => {
      setActionError("Could not read the selected file.");
    };
    reader.readAsText(file);
  }, []);

  const handleSample = useCallback(() => {
    setMarkdown(SAMPLE_MARKDOWN);
    setActionError(null);
  }, []);

  const handleClear = useCallback(() => {
    if (!markdown && !fileName) {
      return;
    }
    const confirmed = window.confirm(
      "Are you sure you want to clear the editor? This action cannot be undone.",
    );
    if (!confirmed) {
      return;
    }
    setMarkdown("");
    setFileName("");
    setActionError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    removeStorage(getBrowserStorage(), CONTENT_STORAGE_KEY);
  }, [fileName, markdown]);

  const handleDownload = useCallback(() => {
    if (!markdown) {
      return;
    }
    const safeName = (fileName || "markdown-document.md").replace(/[\\/:*?"<>|]/g, "_");
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = safeName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }, [fileName, markdown]);

  const handleCopyHtml = useCallback(async () => {
    if (!markdown) {
      return;
    }
    try {
      await copyText(renderMarkdown(markdown));
      setActionError(null);
      showCopied("html");
    } catch {
      setActionError("Could not copy HTML to the clipboard.");
    }
  }, [markdown, showCopied]);

  const handleCopyMarkdown = useCallback(async () => {
    if (!markdown) {
      return;
    }
    try {
      await copyText(markdown);
      setActionError(null);
      showCopied("markdown");
    } catch {
      setActionError("Could not copy Markdown to the clipboard.");
    }
  }, [markdown, showCopied]);

  const toggleAutoSave = useCallback(() => {
    const next = !isAutoSave;
    setIsAutoSave(next);
    const storage = getBrowserStorage();
    writeStorage(storage, AUTOSAVE_STORAGE_KEY, next ? "true" : "false");
    if (next) {
      if (markdown) {
        const saved = writeStorage(storage, CONTENT_STORAGE_KEY, markdown);
        setStorageWarning(saved ? null : "Auto-save failed: browser storage is unavailable.");
      }
    } else {
      removeStorage(storage, CONTENT_STORAGE_KEY);
      setStorageWarning(null);
    }
  }, [isAutoSave, markdown]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((previous) => !previous);
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const modifier = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      // Ctrl/Cmd + S to download
      if (modifier && !e.shiftKey && key === "s") {
        e.preventDefault();
        handleDownload();
        return;
      }

      // Ctrl/Cmd + Shift + F to toggle fullscreen
      if (modifier && e.shiftKey && key === "f") {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDownload, isFullscreen, toggleFullscreen]);

  const notice = actionError || storageWarning;

  return (
    <div className={`min-h-screen transition-all duration-500 ease-in-out ${
      isFullscreen ? 'fixed inset-0 z-50 bg-surface-100 dark:bg-surface-900' : ''
    }`} style={{ background: 'linear-gradient(135deg, var(--bg-gradient-from), var(--bg-gradient-to))' }}>
      <div className="container mx-auto px-4 py-8 flex flex-col items-center">
        {/* Header */}
        <div className="w-full max-w-6xl flex justify-between items-center mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-50 flex items-center gap-2">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3v4a1 1 0 0 0 1 1h4" />
              <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
              <path d="M9 9h1" />
              <path d="M9 13h6" />
              <path d="M9 17h6" />
            </svg>
            Markdown Editor
          </h1>
          <div className="flex items-center gap-3">
            <ThemeSelector />
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-full bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors duration-200 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              aria-pressed={isFullscreen}
            >
              {isFullscreen ? (
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                </svg>
              ) : (
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="alert"
            className="w-full max-w-6xl mb-4 rounded-md border border-danger-300 bg-danger-50 px-4 py-2 text-sm text-danger-700 dark:border-danger-700 dark:bg-danger-950 dark:text-danger-200"
          >
            {notice}
          </div>
        )}

        {/* View Toggle */}
        <div className="w-full max-w-6xl mb-4 flex justify-center animate-slide-up">
          <div
            role="group"
            aria-label="Editor view mode"
            className="inline-flex rounded-md shadow-sm bg-surface-100 dark:bg-surface-800 p-1"
          >
            {VIEW_OPTIONS.map((option) => (
              <button
                type="button"
                key={option.id}
                onClick={() => setView(option.id)}
                aria-pressed={view === option.id}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  view === option.id
                    ? "bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-sm"
                    : "text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Card */}
        <Card className="w-full max-w-6xl card animate-slide-up shadow-2xl border-0 transition-all duration-300">
          <CardContent className={`flex ${view === "split" ? "flex-col md:flex-row" : "flex-col"} gap-6 p-6`}>
            {/* Editor Section */}
            {(view === "editor" || view === "split") && (
              <div className={`flex-1 flex flex-col gap-4 ${view === "split" ? "md:max-w-[50%]" : ""}`}>
                <div className="flex justify-between items-center">
                  <label htmlFor="markdown-input" className="font-semibold text-lg mb-1">Markdown Input</label>
                  <div className="text-xs text-surface-500 dark:text-surface-400" aria-live="polite">
                    {textStats.words} words | {textStats.characters} characters
                  </div>
                </div>
                <Textarea
                  id="markdown-input"
                  ref={editorRef}
                  className="h-[calc(100vh-300px)] min-h-64 resize-y input focus:ring-2 focus:ring-accent-500 focus:border-accent-500 font-mono text-sm"
                  value={markdown}
                  onChange={handleMarkdownChange}
                  placeholder="Type Markdown here..."
                />

                {/* Editor Toolbar */}
                <div className="flex flex-wrap gap-2 mt-2 items-center">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleClear}
                    className="px-3 py-1 h-9 text-sm button-primary bg-danger-500 hover:bg-danger-600"
                    disabled={!markdown && !fileName}
                  >
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                    Clear
                  </Button>

                  <Button
                    type="button"
                    variant="default"
                    onClick={handleSample}
                    className="px-3 py-1 h-9 text-sm button-primary"
                  >
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <line x1="10" y1="9" x2="8" y2="9" />
                    </svg>
                    Sample
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDownload}
                    className="px-3 py-1 h-9 text-sm button-secondary"
                    disabled={!markdown}
                  >
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={toggleAutoSave}
                    aria-pressed={isAutoSave}
                    className={`px-3 py-1 h-9 text-sm ${isAutoSave ? 'bg-accent-100 dark:bg-accent-900 text-accent-700 dark:text-accent-300 border-accent-300 dark:border-accent-700' : 'button-secondary'}`}
                  >
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      <polyline points="17 21 17 13 7 13 7 21" />
                      <polyline points="7 3 7 8 15 8" />
                    </svg>
                    {isAutoSave ? "Auto-Save On" : "Auto-Save Off"}
                  </Button>

                  <div className="flex-grow"></div>

                  <div className="relative">
                    <Input
                      type="file"
                      accept=".md,.markdown,.txt,text/markdown,text/plain"
                      aria-label="Upload a Markdown file"
                      className="w-auto file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:bg-accent-100 file:text-accent-700 dark:file:bg-accent-900 dark:file:text-accent-300 cursor-pointer input"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                    />
                    {fileName && (
                      <div className="absolute top-full left-0 mt-1 max-w-[220px] truncate text-xs text-surface-500 dark:text-surface-400 bg-surface-50 dark:bg-surface-800 px-2 py-1 rounded shadow-sm" title={fileName}>
                        {fileName}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Preview Section */}
            {(view === "preview" || view === "split") && (
              <div className={`flex-1 flex flex-col gap-4 ${view === "split" ? "md:max-w-[50%]" : ""}`}>
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold text-lg mb-1">Preview</h2>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopyHtml}
                      className="px-3 py-1 h-8 text-xs button-secondary"
                      disabled={!markdown}
                    >
                      {copiedTarget === "html" ? "Copied!" : "Copy HTML"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopyMarkdown}
                      className="px-3 py-1 h-8 text-xs button-secondary"
                      disabled={!markdown}
                    >
                      {copiedTarget === "markdown" ? "Copied!" : "Copy Markdown"}
                    </Button>
                  </div>
                </div>
                <div
                  ref={previewRef}
                  aria-label="Markdown preview"
                  className="border rounded-xl p-4 h-[calc(100vh-300px)] min-h-64 overflow-auto prose prose-slate dark:prose-invert max-w-none shadow-inner markdown-preview"
                >
                  {markdown ? (
                    <div dangerouslySetInnerHTML={{ __html: renderedHtml }} />
                  ) : (
                    <p className="text-surface-500 dark:text-surface-400 text-sm">
                      Nothing to preview yet. Start writing Markdown in the editor.
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-surface-500 dark:text-surface-400 animate-fade-in">
          <p className="mb-1">
            Built with <a href="https://ui.shadcn.com/" target="_blank" rel="noopener noreferrer" className="text-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">shadcn/ui</a>,
            <a href="https://tailwindcss.com/" target="_blank" rel="noopener noreferrer" className="text-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"> Tailwind CSS</a>, and
            <a href="https://marked.js.org/" target="_blank" rel="noopener noreferrer" className="text-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"> marked</a>.
          </p>
          <p>
            Press <kbd className="px-2 py-1 text-xs font-semibold bg-surface-100 dark:bg-surface-800 rounded border border-surface-300 dark:border-surface-700 shadow-sm">Ctrl+S</kbd> to download and <kbd className="px-2 py-1 text-xs font-semibold bg-surface-100 dark:bg-surface-800 rounded border border-surface-300 dark:border-surface-700 shadow-sm">Ctrl+Shift+F</kbd> to toggle fullscreen.
          </p>
        </div>
      </div>
    </div>
  );
}
