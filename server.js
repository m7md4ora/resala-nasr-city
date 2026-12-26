const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json'
]);

app.use((req, res, next) => {
  let reqPath;
  try {
    reqPath = decodeURIComponent(req.path);
  } catch {
    return res.status(400).send('Bad Request');
  }

  const normalized = path.posix.normalize(reqPath);
  const segments = normalized.split('/').filter(Boolean);

  if (
    BLOCKED_FILES.has(normalized) ||
    segments.some((seg) => seg.startsWith('.')) ||
    normalized.startsWith('/node_modules')
  ) {
    return res.status(404).sendFile(path.join(ROOT, '404.html'));
  }

  next();
});

app.use(express.static(ROOT, {
  index: 'index.html',
  extensions: ['html'],
  dotfiles: 'ignore'
}));

app.use((req, res) => {
  res.status(404).sendFile(path.join(ROOT, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
