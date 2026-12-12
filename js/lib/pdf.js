// Minimal text PDF writer for the resume download (no library needed).
// Uses the built-in Helvetica fonts and WinAnsi encoding, so it handles English and most Latin
// characters. Text in other scripts (for example Arabic) is replaced; the Print option keeps it.

const W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const charW = (c, bold) => { const code = c.charCodeAt(0); const w = code >= 32 && code <= 126 ? W[code - 32] : 556; return bold ? w * 1.07 : w; };
const textW = (s, size, bold) => [...s].reduce((a, c) => a + charW(c, bold), 0) * size / 1000;

function enc(s) {
  // Normalise smart punctuation, keep Latin-1, drop the rest.
  s = s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/•/g, '-').replace(/…/g, '...');
  let out = '';
  for (const ch of s) {
    const c = ch.charCodeAt(0);
    if (c > 255) { out += '?'; continue; }
    if (ch === '(' || ch === ')' || ch === '\\') out += '\\' + ch;
    else if (c < 32) out += ' ';
    else if (c > 126) out += '\\' + c.toString(8).padStart(3, '0');
    else out += ch;
  }
  return out;
}

function wrap(text, size, bold, maxW) {
  const words = String(text).split(/\s+/).filter(Boolean); const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (textW(t, size, bold) <= maxW || !line) line = t; else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export function resumePdf(r) {
  const PW = 595.28, PH = 841.89, M = 50, maxW = PW - 2 * M;
  const pages = [[]]; let y = PH - M;
  const out = s => pages[pages.length - 1].push(s);
  const need = h => { if (y - h < M) { pages.push([]); y = PH - M; } };
  const text = (s, { size = 10, bold = false, color = '0.1 0.1 0.1', indent = 0, gap = 1.35 } = {}) => {
    for (const ln of wrap(s, size, bold, maxW - indent)) {
      need(size * gap); y -= size * gap;
      out(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color} rg ${(M + indent).toFixed(2)} ${y.toFixed(2)} Td (${enc(ln)}) Tj ET`);
    }
  };
  const rule = () => { need(8); y -= 5; out(`0.8 0.8 0.8 RG 0.6 w ${M} ${y.toFixed(2)} m ${PW - M} ${y.toFixed(2)} l S`); y -= 3; };
  const section = t => { y -= 8; text(t.toUpperCase(), { size: 9, bold: true, color: '0.25 0.25 0.25' }); rule(); };
  const bullets = list => list.forEach(b => { const lines = wrap(b, 10, false, maxW - 14); lines.forEach((ln, i) => { need(13.5); y -= 13.5; if (i === 0) out(`BT /F1 10 Tf 0.1 0.1 0.1 rg ${M + 3} ${y.toFixed(2)} Td (-) Tj ET`); out(`BT /F1 10 Tf 0.1 0.1 0.1 rg ${M + 14} ${y.toFixed(2)} Td (${enc(ln)}) Tj ET`); }); });

  text(r.name || 'Your name', { size: 20, bold: true, gap: 1.1 });
  if (r.title) text(r.title, { size: 11.5, bold: true, color: '0.04 0.31 1' });
  if (r.contact?.length) text(r.contact.join('  |  '), { size: 9.5, color: '0.33 0.33 0.33' });
  if (r.visa) text('Visa: ' + r.visa, { size: 9.5, color: '0.33 0.33 0.33' });
  if (r.summary) { section('Summary'); text(r.summary); }
  if (r.skills?.length) { section('Skills'); r.skills.forEach(g => text(`${g.label}: ${g.items.join(', ')}`)); }
  const blocks = (title, list) => { if (!list?.length) return; section(title); list.forEach(b => { y -= 3; text(b.head, { bold: true }); bullets(b.bullets || []); }); };
  blocks('Experience', r.experience);
  blocks('Projects', r.projects);
  blocks('Education', r.education);
  if (r.certifications?.length) { section('Certifications'); bullets(r.certifications); }

  // Assemble the PDF objects.
  const objs = [];
  const add = s => { objs.push(s); return objs.length; };
  const catalog = add(''); const pagesObj = add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids = [];
  for (const p of pages) {
    const stream = p.join('\n');
    const c = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
  }
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objs[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let pdf = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([Uint8Array.from(pdf, c => c.charCodeAt(0) & 255)], { type: 'application/pdf' });
}
