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

const DEFAULT_SUPABASE_PROJECT_NAME = 'administrasisekolahpro';
const DEFAULT_SUPABASE_PROJECT_ID = 'rzltbbmhmlbhxfkxsunf';
const DEFAULT_SUPABASE_URL = 'https://rzltbbmhmlbhxfkxsunf.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_boZOAEdMiJhEt19d-VFkLA_TmeSjzZC';

function normalizeSupabaseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const cleaned = rawUrl.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:') return '';
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

app.get('/api/supabase-config', (_req, res) => {
  const url =
    normalizeSupabaseUrl(process.env.SUPABASE_URL) || DEFAULT_SUPABASE_URL;
  const apiKey = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY
  ).trim();
  const projectName = (
    process.env.SUPABASE_PROJECT_NAME || DEFAULT_SUPABASE_PROJECT_NAME
  ).trim();
  const projectId = (
    process.env.SUPABASE_PROJECT_ID || DEFAULT_SUPABASE_PROJECT_ID
  ).trim();

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    projectName,
    projectId,
    url,
    apiKey,
    table: 'admin_guru_data',
    docId: 'admin_guru_sd_utama',
  });
});

app.use(express.static(ROOT_DIR, { dotfiles: 'ignore', index: 'index.html' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
