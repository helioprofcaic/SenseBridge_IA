const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');

const app = express();
const port = 8000;

// Habilita o CORS para todas as rotas
app.use(cors());

// Define o diretório raiz como o diretório para servir arquivos estáticos
app.use(express.static(path.join(__dirname, '')));

// Rota principal que serve o index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Rota para evitar o erro 404 do favicon.ico
app.get('/favicon.ico', (req, res) => {
  res.status(204).send(); // Responde com "No Content"
});

const server = http.createServer(app);

server.listen(port, () => console.log(`Servidor rodando em http://localhost:${port}`));