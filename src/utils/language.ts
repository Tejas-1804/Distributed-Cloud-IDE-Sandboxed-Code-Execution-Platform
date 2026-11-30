import type { MonacoLanguage, SupportedLanguage } from '../types/ide';

export interface LanguageMeta {
  id: SupportedLanguage;
  label: string;
  runtimeLabel: string;
  extension: string;
  color: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    id: 'python',
    label: 'Python',
    runtimeLabel: 'Python 3.12',
    extension: 'py',
    color: '#3B82F6',
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    runtimeLabel: 'Node.js 20',
    extension: 'js',
    color: '#EAB308',
  },
  {
    id: 'java',
    label: 'Java',
    runtimeLabel: 'OpenJDK 21',
    extension: 'java',
    color: '#F97316',
  },
  {
    id: 'c',
    label: 'C',
    runtimeLabel: 'GCC 13 (C17)',
    extension: 'c',
    color: '#06B6D4',
  },
  {
    id: 'cpp',
    label: 'C++',
    runtimeLabel: 'G++ 13 (C++20)',
    extension: 'cpp',
    color: '#6366F1',
  },
  { id: 'go', label: 'Go', runtimeLabel: 'Go toolchain', extension: 'go', color: '#00ADD8' },
  { id: 'rust', label: 'Rust', runtimeLabel: 'Rust compiler', extension: 'rs', color: '#DEA584' },
  { id: 'php', label: 'PHP', runtimeLabel: 'PHP CLI', extension: 'php', color: '#777BB4' },
  { id: 'ruby', label: 'Ruby', runtimeLabel: 'Ruby interpreter', extension: 'rb', color: '#CC342D' },
  { id: 'bash', label: 'Bash', runtimeLabel: 'GNU Bash', extension: 'sh', color: '#4EAA25' },
];

export function detectSupportedLanguage(filename: string): SupportedLanguage | null {
  const extension = filename.toLowerCase().split('.').pop() ?? '';
  const aliases: Record<string, SupportedLanguage> = {
    py: 'python', pyw: 'python', js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
    java: 'java', c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp',
    go: 'go', rs: 'rust', php: 'php', rb: 'ruby', sh: 'bash', bash: 'bash',
  };
  return aliases[extension] ?? null;
}

export function getLanguageMeta(language: SupportedLanguage): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.id === language) ?? SUPPORTED_LANGUAGES[0];
}

export function detectMonacoLanguage(filename: string): MonacoLanguage {
  const lower = filename.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : '';

  switch (ext) {
    case 'py':
    case 'pyw':
      return 'python';
    case 'js':
    case 'mjs':
    case 'cjs':
    case 'jsx':
      return 'javascript';
    case 'ts':
    case 'tsx':
      return 'typescript';
    case 'java':
      return 'java';
    case 'go': return 'go';
    case 'rs': return 'rust';
    case 'php': return 'php';
    case 'rb': return 'ruby';
    case 'sh':
    case 'bash': return 'shell';
    case 'c':
    case 'h':
      return 'c';
    case 'cpp':
    case 'cc':
    case 'cxx':
    case 'hpp':
    case 'hh':
      return 'cpp';
    case 'html':
    case 'htm':
      return 'html';
    case 'css':
    case 'scss':
      return 'css';
    case 'json':
    case 'jsonc':
      return 'json';
    case 'md':
    case 'markdown':
      return 'markdown';
    default:
      return 'plaintext';
  }
}

export function getMonacoLanguageLabel(lang: MonacoLanguage): string {
  const labels: Record<MonacoLanguage, string> = {
    python: 'Python',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    java: 'Java',
    c: 'C',
    cpp: 'C++',
    go: 'Go',
    rust: 'Rust',
    php: 'PHP',
    ruby: 'Ruby',
    shell: 'Shell',
    html: 'HTML',
    css: 'CSS',
    json: 'JSON',
    markdown: 'Markdown',
    plaintext: 'Plain Text',
  };
  return labels[lang] ?? 'Plain Text';
}
