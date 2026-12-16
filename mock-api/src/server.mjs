import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? '3002');
const catalog = await readFile(new URL('../data/offers.json', import.meta.url), 'utf8');

if (!Array.isArray(JSON.parse(catalog)?.offers)) {
  throw new Error('Le fichier de démonstration doit contenir un tableau offers.');
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(body);
}

const server = createServer((request, response) => {
  if (request.url?.split('?')[0] !== '/offers') {
    sendJson(response, 404, JSON.stringify({ error: 'Route inconnue.' }));
    return;
  }

  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    sendJson(response, 405, JSON.stringify({ error: 'Méthode non autorisée.' }));
    return;
  }

  sendJson(response, 200, catalog);
});

server.listen(port, host, () => {
  console.log(`API de démonstration disponible sur http://${host}:${port}/offers`);
});
