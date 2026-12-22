// Jekyll/Rouge puts the language on a wrapper; other Markdown renderers use code.
const blocks = document.querySelectorAll(
  '.prose pre code.language-mermaid, .prose .language-mermaid pre code'
);

if (blocks.length) {
  try {
    const { default: mermaid } = await import(
      'https://cdn.jsdelivr.net/npm/mermaid@11.12.2/dist/mermaid.esm.min.mjs'
    );
    await document.fonts.ready;
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'strict',
      fontFamily: "'JetBrains Mono', 'Noto Serif KR', monospace",
    });

    for (const code of blocks) {
      const pre = code.closest('pre');
      const original = pre.closest('.highlighter-rouge') || pre;
      const diagram = document.createElement('div');
      diagram.className = 'mermaid';
      diagram.textContent = code.textContent;
      original.replaceWith(diagram);
      try {
        await mermaid.run({ nodes: [diagram] });
      } catch (error) {
        // Preserve readable source, and keep rendering the remaining diagrams.
        diagram.replaceWith(original);
        console.warn('Could not render Mermaid diagram:', error);
      }
    }
  } catch (error) {
    // A failed CDN request leaves the original code blocks intact.
    console.warn('Could not load Mermaid:', error);
  }
}
