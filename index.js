const WebSocket = require('ws');
const dgram = require('dgram');
const http = require('http');

const PORT = process.env.PORT || 8080;
const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('UDP Relay Aktif!');
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws, req) => {
  const urlParams = new URLSearchParams(req.url.split('?')[1]);
  const targetHost = urlParams.get('host') || '8.8.8.8';
  const targetPort = parseInt(urlParams.get('port')) || 53;

  const udpSocket = dgram.createSocket('udp4');

  ws.on('message', (msg) => {
    udpSocket.send(msg, targetPort, targetHost);
  });

  udpSocket.on('message', (msg) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  });

  ws.on('close', () => {
    try { udpSocket.close(); } catch (e) {}
  });
});

server.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
