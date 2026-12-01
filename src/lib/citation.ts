import { Project } from '../types';

const initial = (g: string) => (g.endsWith('.') ? g : `${g.charAt(0).toUpperCase()}.`);

// "Alex Dela Cruz" becomes "Dela Cruz, A."
export const apaName = (n: string) => {
  const parts = n.trim().split(/\s+/);
  if (parts.length < 2) return n.trim();
  const [first, ...rest] = parts;
  return `${rest.join(' ')}, ${initial(first)}`;
};

export const apaAuthors = (authors: string[]) => {
  const names = authors.map(apaName);
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]}`;
};

// APA titles use sentence case: lowercase words, but keep acronyms like STI or IoT
export const sentenceCase = (t: string) => {
  let startOfSentence = true;
  return t
    .split(' ')
    .map((w) => {
      const keep = /[A-Z].*[A-Z]/.test(w);
      let out = keep ? w : w.toLowerCase();
      if (startOfSentence && out) out = out.charAt(0).toUpperCase() + out.slice(1);
      startOfSentence = w.endsWith(':');
      return out;
    })
    .join(' ');
};

export const apaParts = (p: Project) => ({
  before: `${apaAuthors(p.authors)} (${p.year}). `,
  title: sentenceCase(p.title),
  after: ' [Unpublished undergraduate capstone project]. STI College Ortigas-Cainta.',
});

export const apaPlain = (p: Project) => {
  const x = apaParts(p);
  return x.before + x.title + x.after;
};

export const bibtex = (p: Project) => {
  const surname = apaName(p.authors[0] ?? 'anon').split(',')[0].toLowerCase().replace(/[^a-z]/g, '');
  const word = (p.title.split(' ').find((w) => w.replace(/[^a-z]/gi, '').length > 3) ?? 'work')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  return [
    `@thesis{${surname}${p.year}${word},`,
    `  author = {${p.authors.map(apaName).join(' and ')}},`,
    `  title = {${p.title}},`,
    `  year = {${p.year}},`,
    `  school = {STI College Ortigas-Cainta},`,
    `  type = {Unpublished undergraduate capstone project}`,
    `}`,
  ].join('\n');
};