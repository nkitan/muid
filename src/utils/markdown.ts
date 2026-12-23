import { marked, type Renderer, type Tokens } from "marked";

const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const NAMED_ENTITIES: Record<string, string> = {
  colon: ":",
  tab: "\t",
  newline: "\n",
  sol: "/",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]+);?/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const isHex = entity[1]?.toLowerCase() === "x";
      const codePoint = Number.parseInt(entity.slice(isHex ? 2 : 1), isHex ? 16 : 10);
      if (Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff) {
        try {
          return String.fromCodePoint(codePoint);
        } catch {
          return match;
        }
      }
      return match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

/**
 * Allow only safe link/image destinations. Relative URLs are permitted;
 * dangerous or unknown schemes (javascript:, data:, vbscript:, file:, ...)
 * are rejected.
 */
export function sanitizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  // Strip control characters and whitespace that could be used to obfuscate
  // a scheme (for example "java\tscript:" or "\u0000javascript:"), and decode
  // character references before checking the scheme.
  const normalized = decodeHtmlEntities(trimmed).replace(/[\u0000-\u001f\u007f\u200b-\u200f\ufeff\s]+/g, "");
  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(normalized);

  if (schemeMatch) {
    const scheme = `${schemeMatch[1].toLowerCase()}:`;
    if (!SAFE_PROTOCOLS.has(scheme)) {
      return "";
    }
  }

  return trimmed;
}

function renderLink(this: Renderer, token: Tokens.Link): string {
  const text = this.parser.parseInline(token.tokens);
  const href = sanitizeUrl(token.href);
  if (!href) {
    return text;
  }
  const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
  const external = /^https?:\/\//i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
  return `<a href="${escapeHtml(href)}"${title}${external}>${text}</a>`;
}

function renderImage(this: Renderer, token: Tokens.Image): string {
  const src = sanitizeUrl(token.href);
  const alt = escapeHtml(token.text || "");
  if (!src) {
    return alt;
  }
  const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
  return `<img src="${escapeHtml(src)}" alt="${alt}"${title} loading="lazy" />`;
}

function createRenderer(): Renderer {
  const renderer = new marked.Renderer();
  renderer.html = (token: Tokens.HTML | Tokens.Tag) => escapeHtml(token.text);
  renderer.link = renderLink;
  renderer.image = renderImage;
  return renderer;
}

/**
 * Render Markdown to HTML while escaping raw HTML and filtering unsafe URLs.
 */
export function renderMarkdown(markdown: string): string {
  if (!markdown) {
    return "";
  }
  const renderer = createRenderer();
  const html = marked.parse(markdown, {
    async: false,
    gfm: true,
    breaks: false,
    renderer,
  });
  return typeof html === "string" ? html : "";
}

export interface TextStats {
  words: number;
  characters: number;
}

export function countText(markdown: string): TextStats {
  const words = markdown.trim() ? markdown.trim().split(/\s+/).filter(Boolean).length : 0;
  return {
    words,
    characters: markdown.length,
  };
}
