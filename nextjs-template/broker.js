const aedes = require('aedes')();
const { createServer } = require('aedes-server-factory');

const port = 1883;
const wsPort = 8884;

const server = createServer(aedes, { ws: true });

server.listen(port, function () {
    console.log('Aedes MQTT broker started and listening on port ', port);
});

const httpServer = require('http').createServer();
const ws = require('ws');
const wss = new ws.Server({ server: httpServer });

wss.on('connection', function connection(ws, req) {
    const stream = ws.createWebSocketStream(ws);
    aedes.handle(stream, req);
});

httpServer.listen(wsPort, function () {
    console.log('Aedes MQTT-over-WebSockets listening on port ', wsPort);
});

aedes.on('client', function (client) {
    console.log('Client Connected: \x1b[33m' + (client ? client.id : client) + '\x1b[0m', 'to broker', aedes.id);
});

aedes.on('clientDisconnect', function (client) {
    console.log('Client Disconnected: \x1b[31m' + (client ? client.id : client) + '\x1b[0m', 'to broker', aedes.id);
});

aedes.on('publish', function (packet, client) {
    if (client) {
        console.log('Client \x1b[31m' + (client ? client.id : 'BROKER_') + '\x1b[0m has published', packet.payload.toString(), 'on', packet.topic);
    }
});
