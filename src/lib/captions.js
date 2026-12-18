/**
 * Synchronizes bottom captions and top-left chapter badges from word_timings.json.
 */
export function createCaptionController(words = [], chapters = []) {
  const el = document.getElementById('caption-text');
  const pill = document.getElementById('chapter-pill');
  const fill = document.getElementById('progress-fill');

  const chunks = [];
  for (let i = 0; i < words.length; i += 6) {
    chunks.push(words.slice(i, i + 6));
  }

  const totalDur = words.length ? words[words.length - 1].end + 1.2 : 600;
  let lastHtml = '';
  let lastPill = '';

  function update(t) {
    if (fill) {
      const pct = Math.min(100, Math.max(0, (t / totalDur) * 100));
      fill.style.width = `${pct.toFixed(2)}%`;
    }

    if (pill && chapters.length) {
      let cur = chapters[0];
      for (const ch of chapters) {
        if (t >= ch.start) cur = ch;
      }
      if (cur && cur.label !== lastPill) {
        lastPill = cur.label;
        pill.textContent = cur.label;
      }
    }

    if (!el || !chunks.length) return;
    let activeChunk = null;
    for (const ch of chunks) {
      if (t >= ch[0].start - 0.08 && t <= ch[ch.length - 1].end + 0.35) {
        activeChunk = ch;
        break;
      }
    }

    if (!activeChunk) {
      if (lastHtml !== '') {
        lastHtml = '';
        el.innerHTML = '';
        el.style.display = 'none';
      }
      return;
    }

    el.style.display = 'inline-block';
    const html = activeChunk
      .map((w) => {
        const isCurrent = t >= w.start - 0.04 && t <= w.end + 0.08;
        return `<span class="word${isCurrent ? ' active' : ''}">${w.word}</span>`;
      })
      .join(' ');

    if (html !== lastHtml) {
      lastHtml = html;
      el.innerHTML = html;
    }
  }

  return { update };
}
