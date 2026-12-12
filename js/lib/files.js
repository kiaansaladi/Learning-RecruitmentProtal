// Resume file checks. The real type is read from the file's first bytes, not trusted from its name.
import { CONFIG } from '../config.js';

export async function checkResumeFile(file) {
  if (!file || !file.size) return { ok: false, error: 'Choose a file to upload.' };
  if (file.size > CONFIG.RESUME_MAX_BYTES) return { ok: false, error: 'The file is larger than 2 MB. Please upload a smaller file.' };
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const ascii = String.fromCharCode(...head);
  let mime = null;
  if (ascii.startsWith('%PDF-')) mime = 'application/pdf';
  else if (head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04 && /\.docx$/i.test(file.name)) mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  else if (/\.txt$/i.test(file.name)) {
    const sample = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
    if (!sample.includes(0)) mime = 'text/plain';
  }
  if (!mime) return { ok: false, error: 'Please upload a PDF, Word (.docx) or plain text (.txt) file.' };
  return { ok: true, mime };
}

// Plain-text resumes can be read in the browser for the keyword analysis. PDF and Word text extraction
// happens on the server once the AI function is live; until then users can paste their resume text.
export async function readTextIfPlain(file, mime) {
  if (mime !== 'text/plain') return '';
  return (await file.text()).slice(0, 20000);
}

export const safeFileName = name => String(name || 'resume').replace(/[^\w.\- ]+/g, '_').slice(0, 80);
