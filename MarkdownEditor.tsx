import React from "react";
import { Button } from "./components/Button";
import { Textarea } from "./components/Textarea";
import { Card, CardContent } from "./components/Card";
import { Input } from "./components/Input";
import { marked } from "marked";

export default function MarkdownEditor() {
  const [markdown, setMarkdown] = React.useState("");
  const [fileName, setFileName] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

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
    setMarkdown(`# Sample Markdown\n\n**Bold** and *italic* and ~~strikethrough~~\n\n> Blockquote\n\n- List item 1\n- List item 2\n\n1. First\n1. Second\n\n[Link](https://example.com)\n\n\u007f\u007f\u007f\nCode block\n\u007f\u007f\u007f\n\n---\n`);
  };

  const handleClear = () => {
    setMarkdown("");
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-300 flex flex-col items-center py-10">
      <Card className="w-full max-w-5xl shadow-xl">
        <CardContent className="flex flex-col md:flex-row gap-8 p-8">
          <div className="flex-1 flex flex-col gap-4">
            <label className="font-semibold">Markdown Input</label>
            <Textarea
              className="h-64 resize-y"
              value={markdown}
              onChange={handleMarkdownChange}
              placeholder="Type Markdown here..."
            />
            <div className="flex gap-2 mt-2">
              <Button variant="destructive" onClick={handleClear}>Clear</Button>
              <Button variant="default" onClick={handleSample}>Sample Markdown</Button>
              <Input
                type="file"
                accept=".md,.txt"
                className="w-auto"
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              {fileName && <span className="text-xs text-gray-500 ml-2">{fileName}</span>}
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-4">
            <label className="font-semibold">Preview</label>
            <div
              className="border rounded p-4 h-64 bg-white overflow-auto prose prose-slate max-w-none"
              dangerouslySetInnerHTML={{ __html: marked.parse(markdown) }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
