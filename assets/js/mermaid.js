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
    const styles = getComputedStyle(document.body);
    const color = name => styles.getPropertyValue('--' + name).trim();
    const fontFamily = styles.fontFamily;
    const bg = color('code-bg');
    const fg = color('fg');
    const soft = color('soft');
    const muted = color('muted');
    const accent = color('accent');
    const node = color('diagram-node');
    const border = color('diagram-border');
    // Keep categorical charts distinguishable within the site's blue/gray palette.
    const palette = [accent, '#87B5FA', '#3B70B8', '#B9BEC6', '#52749F', '#7094C4',
      '#3D4B60', '#A8C8FF', '#64748B', '#2C5282', '#8C939D', '#405D80'];
    const themeVariables = {
      darkMode: true,
      background: bg,
      fontFamily,
      fontSize: '16px',
      primaryColor: node,
      primaryTextColor: fg,
      primaryBorderColor: border,
      secondaryColor: bg,
      secondaryTextColor: fg,
      secondaryBorderColor: border,
      tertiaryColor: color('bg'),
      tertiaryTextColor: soft,
      tertiaryBorderColor: color('line'),
      textColor: fg,
      lineColor: muted,
      mainBkg: node,
      nodeBorder: border,
      nodeTextColor: fg,
      clusterBkg: bg,
      clusterBorder: border,
      titleColor: fg,
      edgeLabelBackground: bg,
      defaultLinkColor: muted,
      actorBkg: node,
      actorBorder: border,
      actorTextColor: fg,
      actorLineColor: muted,
      signalColor: soft,
      signalTextColor: fg,
      labelBoxBkgColor: node,
      labelBoxBorderColor: border,
      labelTextColor: fg,
      loopTextColor: soft,
      activationBkgColor: node,
      activationBorderColor: accent,
      sequenceNumberColor: bg,
      noteBkgColor: node,
      noteBorderColor: accent,
      noteTextColor: fg,
      classText: fg,
      attributeBackgroundColorOdd: bg,
      attributeBackgroundColorEven: node,
      transitionColor: muted,
      transitionLabelColor: soft,
      stateLabelColor: fg,
      stateBkg: node,
      labelBackgroundColor: bg,
      compositeBackground: bg,
      altBackground: node,
      compositeTitleBackground: node,
      compositeBorder: border,
      specialStateColor: accent,
      innerEndBackground: bg,
      relationColor: muted,
      relationLabelColor: fg,
      relationLabelBackground: bg,
      requirementBackground: node,
      requirementBorderColor: border,
      requirementTextColor: fg,
      pieTitleTextColor: fg,
      pieSectionTextColor: color('bg'),
      pieLegendTextColor: soft,
      pieStrokeColor: bg,
      pieOuterStrokeColor: border,
      pieOpacity: '1',
      sectionBkgColor: node,
      altSectionBkgColor: bg,
      sectionBkgColor2: bg,
      taskBkgColor: node,
      taskBorderColor: border,
      taskTextColor: fg,
      taskTextOutsideColor: soft,
      taskTextLightColor: fg,
      taskTextDarkColor: fg,
      activeTaskBkgColor: node,
      activeTaskBorderColor: accent,
      doneTaskBkgColor: bg,
      doneTaskBorderColor: muted,
      critBkgColor: node,
      critBorderColor: accent,
      todayLineColor: accent,
      gridColor: color('line'),
      scaleLabelColor: fg,
    };
    palette.forEach((shade, index) => {
      themeVariables['pie' + (index + 1)] = shade;
      themeVariables['cScale' + index] = shade;
      themeVariables['cScaleLabel' + index] = color('bg');
      if (index < 8) {
        themeVariables['git' + index] = shade;
        themeVariables['gitBranchLabel' + index] = color('bg');
      }
    });
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'strict',
      fontFamily,
      themeVariables,
      flowchart: { curve: 'linear', padding: 18, nodeSpacing: 40, rankSpacing: 48 },
      sequence: {
        actorMargin: 48, messageMargin: 36, noteMargin: 16,
        actorFontSize: 16, messageFontSize: 16, noteFontSize: 16,
      },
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
        const svg = diagram.querySelector('svg');
        if (svg) {
          // Preserve the diagram's natural size so labels stay readable on every screen.
          svg.style.minWidth = svg.viewBox.baseVal.width + 'px';
          if (diagram.scrollWidth > diagram.clientWidth) {
            diagram.tabIndex = 0;
            diagram.setAttribute('role', 'region');
            diagram.setAttribute('aria-label', 'Scrollable diagram');
          }
        }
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
