const formatting = new Set([
  "p", "div", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em",
  "i", "u", "s", "sup", "sub", "pre", "code", "blockquote", "ul", "ol", "li", "table",
  "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
]);

// Only create new static elements. Never attach source nodes, URLs, scripts or styles.
function copyContent(source: ParentNode, target: HTMLElement): void {
  for (const node of source.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      target.append(node.textContent ?? "");
    } else if (node instanceof HTMLElement && !(node instanceof HTMLFormElement)) {
      const tag = node.localName;
      if (["style", "script", "title", "iframe", "noscript", "template"].includes(tag)) continue;
      if (!formatting.has(tag)) {
        copyContent(node, target);
        continue;
      }
      const element = document.createElement(tag);
      if (element instanceof HTMLTableCellElement && node instanceof HTMLTableCellElement) {
        if (node.colSpan > 1) element.colSpan = node.colSpan;
        if (node.rowSpan !== 1) element.rowSpan = node.rowSpan;
      }
      copyContent(node, element);
      target.append(element);
    }
  }
}

export function htmlPreview(bytes: Uint8Array): HTMLElement {
  const template = document.createElement("template");
  template.innerHTML = new TextDecoder().decode(bytes);
  const page = document.createElement("section");
  page.className = "docx html-doc";
  copyContent(template.content, page);
  if (!page.textContent?.trim()) throw new Error("No readable text in this HTML document.");
  return page;
}
