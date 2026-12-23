import { describe, expect, it } from "vitest";
import { countText, escapeHtml, renderMarkdown, sanitizeUrl } from "./markdown";

describe("escapeHtml", () => {
  it("escapes special characters", () => {
    expect(escapeHtml(`<img src="x" onerror='alert(1)'> &`)).toBe(
      "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt; &amp;",
    );
  });
});

describe("sanitizeUrl", () => {
  it("allows http, https, mailto, tel and relative URLs", () => {
    expect(sanitizeUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(sanitizeUrl("http://example.com")).toBe("http://example.com");
    expect(sanitizeUrl("mailto:user@example.com")).toBe("mailto:user@example.com");
    expect(sanitizeUrl("tel:+15555550123")).toBe("tel:+15555550123");
    expect(sanitizeUrl("/docs/readme")).toBe("/docs/readme");
    expect(sanitizeUrl("#heading")).toBe("#heading");
    expect(sanitizeUrl("./image.png")).toBe("./image.png");
  });

  it("rejects dangerous or unknown schemes", () => {
    expect(sanitizeUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeUrl("JaVaScRiPt:alert(1)")).toBe("");
    expect(sanitizeUrl("java\tscript:alert(1)")).toBe("");
    expect(sanitizeUrl("data:text/html,<script>alert(1)</script>")).toBe("");
    expect(sanitizeUrl("vbscript:msgbox(1)")).toBe("");
    expect(sanitizeUrl("file:///etc/passwd")).toBe("");
    expect(sanitizeUrl("java&#115;cript:alert(1)")).toBe("");
    expect(sanitizeUrl("javascript&colon;alert(1)")).toBe("");
    expect(sanitizeUrl("&#x6a;avascript:alert(1)")).toBe("");
    expect(sanitizeUrl("   ")).toBe("");
  });
});

describe("renderMarkdown", () => {
  it("returns an empty string for empty input", () => {
    expect(renderMarkdown("")).toBe("");
  });

  it("renders common Markdown constructs", () => {
    const html = renderMarkdown("# Title\n\n**bold** and *italic*\n\n- one\n- two");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<li>one</li>");
  });

  it("escapes raw HTML instead of injecting it", () => {
    const html = renderMarkdown('<script>alert("xss")</script>\n\n<img src=x onerror="alert(1)">');
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;img src=x");
  });

  it("drops unsafe link and image destinations", () => {
    const html = renderMarkdown(
      "[click](javascript:alert(1)) ![pic](javascript:alert(2)) [entity](java&#115;cript:alert(3))",
    );
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("javascript&#");
    expect(html).toContain("click");
    expect(html).toContain("pic");
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("<img ");
  });

  it("renders autolinks safely", () => {
    const html = renderMarkdown("<https://example.com>");
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("adds safe rel attributes to external links", () => {
    const html = renderMarkdown("[site](https://example.com/page)");
    expect(html).toContain('href="https://example.com/page"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("renders safe images with escaped attributes", () => {
    const html = renderMarkdown('![alt "text"](https://example.com/a.png "A title")');
    expect(html).toContain('src="https://example.com/a.png"');
    expect(html).toContain('alt="alt &quot;text&quot;"');
    expect(html).toContain('title="A title"');
    expect(html).toContain('loading="lazy"');
  });

  it("escapes code block contents", () => {
    const html = renderMarkdown("```html\n<div>hello</div>\n```");
    expect(html).toContain("&lt;div&gt;hello&lt;/div&gt;");
  });

  it("supports GFM tables and task lists", () => {
    const html = renderMarkdown("| A | B |\n|---|---|\n| 1 | 2 |\n\n- [x] done");
    expect(html).toContain("<table>");
    expect(html).toContain("type=\"checkbox\"");
  });
});

describe("countText", () => {
  it("counts words and characters", () => {
    expect(countText("")).toEqual({ words: 0, characters: 0 });
    expect(countText("   \n\t ")).toEqual({ words: 0, characters: 6 });
    expect(countText("hello world")).toEqual({ words: 2, characters: 11 });
    expect(countText("  one\n two\tthree  ")).toEqual({ words: 3, characters: 18 });
  });
});
