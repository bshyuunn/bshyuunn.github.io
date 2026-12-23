// Render Mermaid code blocks with Pele while keeping the source as a fallback.
const blocks = document.querySelectorAll(
  '.prose pre code.language-mermaid, .prose .language-mermaid pre code'
);

if (blocks.length) {
  try {
    const { mount } = await import(
      'https://cdn.jsdelivr.net/npm/pele@1.13.0/dist/pele.js'
    );
    await document.fonts.ready;

    for (const code of blocks) {
      const pre = code.closest('pre');
      const original = pre.closest('.highlighter-rouge') || pre;
      const diagram = document.createElement('div');
      diagram.className = 'mermaid';
      original.replaceWith(diagram);
      try {
        const rendered = mount(diagram, code.textContent, {
          directionBreakpoint: 1000,
        });
        if (rendered.error) {
          rendered.destroy();
          throw rendered.error;
        }
      } catch (error) {
        diagram.replaceWith(original);
        console.warn('Could not render Mermaid diagram with Pele:', error);
      }
    }
  } catch (error) {
    console.warn('Could not load Pele:', error);
  }
}
