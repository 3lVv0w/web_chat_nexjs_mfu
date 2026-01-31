const aedes = require('aedes')()
const server = require('net').createServer(aedes.handle)
const httpServer = require('http').createServer()
const ws = require('ws')
const port = 1883
const wsPort = 8884

server.listen(port, function () {
    console.log('MQTT Broker (TCP) running on port', port)
})

const wss = new ws.Server({ server: httpServer })
wss.on('connection', function (conn, req) {
    const stream = ws.createWebSocketStream(conn)
    aedes.handle(stream, req)
})

httpServer.listen(wsPort, function () {
    console.log('MQTT Broker (WS) running on port', wsPort)
})

aedes.on('client', function (client) {
    console.log('Client Connected: ', (client ? client.id : client))
})

aedes.on('clientDisconnect', function (client) {
    console.log('Client Disconnected: ', (client ? client.id : client))
})

aedes.on('publish', function (packet, client) {
    if (packet.topic.startsWith('$SYS')) return
    console.log('Published', packet.payload.toString(), 'on', packet.topic, 'to broker', aedes.id)
})
