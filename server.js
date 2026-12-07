const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
]);

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (
    BLOCKED_FILES.has(reqPath) ||
    reqPath.startsWith('/node_modules') ||
    reqPath.split('/').some((seg) => seg.startsWith('.') && seg.length > 1)
  ) {
    return res.status(404).send('Not Found');
  }
  next();
});

app.use(express.static(ROOT_DIR, { dotfiles: 'ignore', index: 'index.html' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
