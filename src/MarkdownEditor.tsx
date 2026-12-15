import React, { useState, useRef, useEffect } from "react";
import { Button } from "./components/Button";
import { Textarea } from "./components/Textarea";
import { Card, CardContent } from "./components/Card";
import { Input } from "./components/Input";
import { marked } from "marked";
import { useTheme } from "./components/ThemeProvider";
import { ThemeSelector } from "./components/ThemeSelector";

export default function MarkdownEditor() {
  // State
  const [markdown, setMarkdown] = useState("");
  const [fileName, setFileName] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [view, setView] = useState<"split" | "editor" | "preview">("split");
  const [isAutoSave, setIsAutoSave] = useState(false);
  const [wordCount, setWordCount] = useState({ words: 0, characters: 0 });
  const [isCopied, setIsCopied] = useState(false);
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  
  // Theme context
  const { theme } = useTheme();

  // Calculate word count
  useEffect(() => {
    const text = markdown;
    const words = text ? text.trim().split(/\s+/).filter(Boolean).length : 0;
    const characters = text ? text.length : 0;
    setWordCount({ words, characters });
    
    // Auto-save functionality
    if (isAutoSave && markdown) {
      localStorage.setItem('markdown-editor-content', markdown);
    }
  }, [markdown, isAutoSave]);

  // Load saved content on initial render
  useEffect(() => {
    const savedContent = localStorage.getItem('markdown-editor-content');
    if (savedContent) {
      setMarkdown(savedContent);
    }
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleDownload();
      }
      
      // Ctrl/Cmd + Shift + F to toggle fullscreen
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'f') {
        e.preventDefault();
        setIsFullscreen(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [markdown]);

  // Handlers
  const handleMarkdownChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMarkdown(e.target.value);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      setMarkdown(event.target?.result as string);
    };
    reader.readAsText(file);
  };

  const handleSample = () => {
    setMarkdown(`# Sample Markdown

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
`);
  };

  const handleClear = () => {
    if (confirm("Are you sure you want to clear the editor? This action cannot be undone.")) {
      setMarkdown("");
      setFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      localStorage.removeItem('markdown-editor-content');
    }
  };

  const handleDownload = () => {
    if (!markdown) return;
    
    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || 'markdown-document.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyHtml = () => {
    if (!markdown) return;
    
    const html = marked.parse(markdown) as string;
    navigator.clipboard.writeText(html).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleCopyMarkdown = () => {
    if (!markdown) return;
    
    navigator.clipboard.writeText(markdown).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const toggleAutoSave = () => {
    setIsAutoSave(prev => !prev);
    if (!isAutoSave && markdown) {
      localStorage.setItem('markdown-editor-content', markdown);
    }
  };

  // Render
  return (
    <div className={`min-h-screen transition-all duration-500 ease-in-out ${
      isFullscreen ? 'fixed inset-0 z-50 bg-surface-100 dark:bg-surface-900' : ''
    }`} style={{ background: 'linear-gradient(135deg, var(--bg-gradient-from), var(--bg-gradient-to))' }}>
      <div className="container mx-auto px-4 py-8 flex flex-col items-center">
        {/* Header */}
        <div className="w-full max-w-6xl flex justify-between items-center mb-6 animate-fade-in">
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-50 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
              onClick={() => setIsFullscreen(prev => !prev)}
              className="p-2 rounded-full bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors duration-200 shadow-md"
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                </svg>
              )}
            </button>
          </div>
        </div>
        
        {/* View Toggle */}
        <div className="w-full max-w-6xl mb-4 flex justify-center animate-slide-up">
          <div className="inline-flex rounded-md shadow-sm bg-surface-100 dark:bg-surface-800 p-1">
            <button
              onClick={() => setView("editor")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                view === "editor" 
                  ? "bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-sm" 
                  : "text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700"
              }`}
            >
              Editor
            </button>
            <button
              onClick={() => setView("split")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                view === "split" 
                  ? "bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-sm" 
                  : "text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700"
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setView("preview")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                view === "preview" 
                  ? "bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-50 shadow-sm" 
                  : "text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-700"
              }`}
            >
              Preview
            </button>
          </div>
        </div>
        
        {/* Main Card */}
        <Card className="w-full max-w-6xl card animate-slide-up shadow-2xl border-0 transition-all duration-300">
          <CardContent className={`flex ${view === "split" ? "flex-col md:flex-row" : "flex-col"} gap-6 p-6`}>
            {/* Editor Section */}
            {(view === "editor" || view === "split") && (
              <div className={`flex-1 flex flex-col gap-4 ${view === "split" ? "md:max-w-[50%]" : ""}`}>
                <div className="flex justify-between items-center">
                  <label className="font-semibold text-lg mb-1">Markdown Input</label>
                  <div className="text-xs text-surface-500 dark:text-surface-400">
                    {wordCount.words} words | {wordCount.characters} characters
                  </div>
                </div>
                <Textarea
                  ref={editorRef}
                  className="h-[calc(100vh-300px)] min-h-64 resize-y input focus:ring-2 focus:ring-accent-500 focus:border-accent-500 font-mono text-sm"
                  value={markdown}
                  onChange={handleMarkdownChange}
                  placeholder="Type Markdown here..."
                />
                
                {/* Editor Toolbar */}
                <div className="flex flex-wrap gap-2 mt-2 items-center">
                  <Button 
                    variant="destructive" 
                    onClick={handleClear} 
                    className="px-3 py-1 h-9 text-sm button-primary bg-danger-500 hover:bg-danger-600"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                    Clear
                  </Button>
                  
                  <Button 
                    variant="default" 
                    onClick={handleSample} 
                    className="px-3 py-1 h-9 text-sm button-primary"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                      <line x1="10" y1="9" x2="8" y2="9" />
                    </svg>
                    Sample
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={handleDownload} 
                    className="px-3 py-1 h-9 text-sm button-secondary"
                    disabled={!markdown}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={toggleAutoSave} 
                    className={`px-3 py-1 h-9 text-sm ${isAutoSave ? 'bg-accent-100 dark:bg-accent-900 text-accent-700 dark:text-accent-300 border-accent-300 dark:border-accent-700' : 'button-secondary'}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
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
                      accept=".md,.txt"
                      className="w-auto file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:bg-accent-100 file:text-accent-700 dark:file:bg-accent-900 dark:file:text-accent-300 cursor-pointer input"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                    />
                    {fileName && (
                      <div className="absolute top-full left-0 mt-1 text-xs text-surface-500 dark:text-surface-400 bg-surface-50 dark:bg-surface-800 px-2 py-1 rounded shadow-sm">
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
                  <label className="font-semibold text-lg mb-1">Preview</label>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={handleCopyHtml} 
                      className="px-3 py-1 h-8 text-xs button-secondary"
                      disabled={!markdown}
                    >
                      {isCopied ? "Copied!" : "Copy HTML"}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleCopyMarkdown} 
                      className="px-3 py-1 h-8 text-xs button-secondary"
                      disabled={!markdown}
                    >
                      {isCopied ? "Copied!" : "Copy Markdown"}
                    </Button>
                  </div>
                </div>
                <div
                  ref={previewRef}
                  className="border rounded-xl p-4 h-[calc(100vh-300px)] min-h-64 overflow-auto prose prose-slate dark:prose-invert max-w-none shadow-inner markdown-preview"
                  dangerouslySetInnerHTML={{ __html: marked.parse(markdown) as string }}
                />
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Footer */}
        <div className="mt-8 text-center text-xs text-surface-500 dark:text-surface-400 animate-fade-in">
          <p className="mb-1">
            Built with <a href="https://ui.shadcn.com/" className="text-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors">shadcn/ui</a>, 
            <a href="https://tailwindcss.com/" className="text-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"> Tailwind CSS</a>, and 
            <a href="https://marked.js.org/" className="text-accent-500 hover:text-accent-600 dark:hover:text-accent-400 transition-colors"> marked</a>.
          </p>
          <p>
            Press <kbd className="px-2 py-1 text-xs font-semibold bg-surface-100 dark:bg-surface-800 rounded border border-surface-300 dark:border-surface-700 shadow-sm">Ctrl+S</kbd> to download and <kbd className="px-2 py-1 text-xs font-semibold bg-surface-100 dark:bg-surface-800 rounded border border-surface-300 dark:border-surface-700 shadow-sm">Ctrl+Shift+F</kbd> to toggle fullscreen.
          </p>
        </div>
      </div>
    </div>
  );
}