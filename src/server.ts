import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { promises as fs } from 'fs';
import path from 'path';

const app = express();
const PORT = Number(process.env.PORT) || 4173;
const repoRoot = path.resolve(__dirname, '..');
const publicDir = path.join(repoRoot, 'public');
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'dist', '.kiro']);
const MAX_FILE_BYTES = 500_000; // basic guardrail for very large files

type DirItem = {
  name: string;
  path: string;
  kind: 'file' | 'directory';
  size?: number;
  lastModified?: string;
};

type AgentAction =
  | { type: 'open'; path: string }
  | { type: 'list'; path?: string }
  | { type: 'write'; path: string; content: string }
  | { type: 'append'; path: string; content: string }
  | { type: 'help' }
  | { type: 'unknown'; reason: string };

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(publicDir));

const normalizeRelative = (relativePath: string) =>
  relativePath.replace(/\\/g, '/').replace(/^\.\/?/, '') || '.';

const resolveRepoPath = (relativePath = '.'): string => {
  const normalized = normalizeRelative(relativePath);
  const absolute = path.resolve(repoRoot, normalized);
  const relative = path.relative(repoRoot, absolute);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('Path escapes the repository root');
  }

  return absolute;
};

const mapDirEntry = async (dirPath: string, entryName: string): Promise<DirItem> => {
  const absolute = path.join(dirPath, entryName);
  const stats = await fs.stat(absolute);
  const item: DirItem = {
    name: entryName,
    path: normalizeRelative(path.relative(repoRoot, absolute) || '.'),
    kind: stats.isDirectory() ? 'directory' : 'file',
    lastModified: stats.mtime.toISOString(),
  };

  if (!stats.isDirectory()) {
    item.size = stats.size;
  }

  return item;
};

const listDirectory = async (relativePath = '.'): Promise<DirItem[]> => {
  const absolute = resolveRepoPath(relativePath);
  const entries = await fs.readdir(absolute, { withFileTypes: true });
  const filtered = entries
    .filter((entry) => !(entry.isDirectory() && IGNORED_DIRECTORIES.has(entry.name)))
    .slice(0, 500);

  return Promise.all(filtered.map((entry) => mapDirEntry(absolute, entry.name)));
};

const readFileRelative = async (relativePath: string): Promise<string> => {
  const absolute = resolveRepoPath(relativePath);
  const stats = await fs.stat(absolute);
  if (!stats.isFile()) {
    throw new Error('Requested path is not a file');
  }
  if (stats.size > MAX_FILE_BYTES) {
    throw new Error('File is too large to display safely');
  }
  return fs.readFile(absolute, 'utf8');
};

const writeFileRelative = async (
  relativePath: string,
  content: string,
  mode: 'overwrite' | 'append',
): Promise<void> => {
  const absolute = resolveRepoPath(relativePath);
  await fs.mkdir(path.dirname(absolute), { recursive: true });
  if (mode === 'append') {
    await fs.appendFile(absolute, content, 'utf8');
  } else {
    await fs.writeFile(absolute, content, 'utf8');
  }
};

const stripQuotes = (value: string): string => value.replace(/^["'`]/, '').replace(/["'`]$/, '').trim();

const parseCommand = (input: string): AgentAction => {
  const trimmed = input.trim();
  if (!trimmed) {
    return { type: 'unknown', reason: 'Empty command' };
  }

  if (/^(help|\?)$/i.test(trimmed)) {
    return { type: 'help' };
  }

  const listMatch = trimmed.match(/^(?:list|show)\s+(?:files|contents?)(?:\s+(?:in|inside|under)\s+(.+))?$/i);
  if (listMatch) {
    return { type: 'list', path: listMatch[1] ? stripQuotes(listMatch[1]) : '.' };
  }

  const openMatch = trimmed.match(
    /^(?:open|read|show)\s+(?:file\s+)?(?:"([^"]+)"|'([^']+)'|(.+))$/i,
  );
  if (openMatch) {
    const [, path1, path2, path3] = openMatch;
    const filePath = stripQuotes(path1 || path2 || path3 || '');
    return filePath ? { type: 'open', path: filePath } : { type: 'unknown', reason: 'Missing file path' };
  }

  const writeMatch = trimmed.match(
    /^(?:create|write|overwrite)\s+file\s+(?:"([^"]+)"|'([^']+)'|(\S+))\s+(?:with\s+(?:content|text)|with|containing|as|to)\s+(.+)$/i,
  );
  if (writeMatch) {
    const [, path1, path2, path3, maybeContent] = writeMatch;
    const rawContent = maybeContent ?? '';
    const filePath = stripQuotes(path1 || path2 || path3 || '');
    const content = rawContent.trim();
    if (!filePath) {
      return { type: 'unknown', reason: 'Missing file path' };
    }
    if (!content) {
      return { type: 'unknown', reason: 'Missing content for write command' };
    }
    return { type: 'write', path: filePath, content };
  }

  const appendMatch = trimmed.match(
    /^(?:append|add)\s+(?:to\s+)?(?:file\s+)?(?:"([^"]+)"|'([^']+)'|(\S+))\s+(?:with\s+(?:content|text)|with|containing)?\s*(.+)$/i,
  );
  if (appendMatch) {
    const [, path1, path2, path3, maybeContent] = appendMatch;
    const rawContent = maybeContent ?? '';
    const filePath = stripQuotes(path1 || path2 || path3 || '');
    const content = rawContent.trim();
    if (!filePath) {
      return { type: 'unknown', reason: 'Missing file path' };
    }
    if (!content) {
      return { type: 'unknown', reason: 'Missing content for append command' };
    }
    return { type: 'append', path: filePath, content };
  }

  return { type: 'unknown', reason: 'No matching pattern' };
};

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/files', async (req, res, next) => {
  try {
    const relativePath = typeof req.query.path === 'string' ? req.query.path : '.';
    const entries = await listDirectory(relativePath || '.');
    res.json({
      path: normalizeRelative(relativePath || '.'),
      count: entries.length,
      entries,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/file/read', async (req, res, next) => {
  try {
    const { path: relativePath } = req.body ?? {};
    if (!relativePath) {
      res.status(400).json({ message: 'path is required' });
      return;
    }
    const content = await readFileRelative(relativePath);
    res.json({ path: normalizeRelative(relativePath), content });
  } catch (error) {
    next(error);
  }
});

app.post('/api/file/write', async (req, res, next) => {
  try {
    const { path: relativePath, content, mode } = req.body ?? {};
    if (!relativePath || typeof content !== 'string') {
      res.status(400).json({ message: 'path and content are required' });
      return;
    }
    const writeMode = mode === 'append' ? 'append' : 'overwrite';
    await writeFileRelative(relativePath, content, writeMode);
    res.json({
      message: `${writeMode === 'append' ? 'Appended to' : 'Saved'} ${normalizeRelative(relativePath)}`,
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/agent', async (req, res, next) => {
  try {
    const { command } = req.body ?? {};
    if (!command || typeof command !== 'string') {
      res.status(400).json({ message: 'command is required' });
      return;
    }

    const action = parseCommand(command);

    switch (action.type) {
      case 'help':
        res.json({
          command,
          message:
            'Try commands like: "open file README.md", "list files in docs", "write file notes.txt with content hello world", or "append to file README.md with more info".',
        });
        return;
      case 'list': {
        const entries = await listDirectory(action.path || '.');
        res.json({
          command,
          message: `Found ${entries.length} items in ${action.path || '.'}`,
          files: entries,
        });
        return;
      }
      case 'open': {
        const content = await readFileRelative(action.path);
        res.json({
          command,
          message: `Opened ${normalizeRelative(action.path)}`,
          path: normalizeRelative(action.path),
          content,
        });
        return;
      }
      case 'write': {
        await writeFileRelative(action.path, action.content, 'overwrite');
        res.json({
          command,
          message: `Saved ${normalizeRelative(action.path)} (${action.content.length} chars)`,
        });
        return;
      }
      case 'append': {
        const textToAppend = action.content.startsWith('\n')
          ? action.content
          : `\n${action.content}`;
        await writeFileRelative(action.path, textToAppend, 'append');
        res.json({
          command,
          message: `Appended to ${normalizeRelative(action.path)}`,
        });
        return;
      }
      default:
        res.json({
          command,
          message:
            'I did not understand that command. Try saying "help" to see supported instructions.',
        });
    }
  } catch (error) {
    next(error);
  }
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ message: err.message || 'Unexpected server error' });
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    next();
    return;
  }
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Voice agent running at http://localhost:${PORT}`);
});

