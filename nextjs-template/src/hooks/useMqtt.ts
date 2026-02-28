import { useState, useEffect, useCallback, useRef } from 'react';
import mqtt from 'mqtt';
import { Message } from '@/types/chat';

export default function useMqtt() {
    const [client, setClient] = useState<mqtt.MqttClient | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const senderIdRef = useRef<string>('');

    useEffect(() => {
        // Generate a random sender ID once per session
        senderIdRef.current = Math.random().toString(36).substring(2, 10);

        const host = process.env.NEXT_PUBLIC_MQTT_HOST;
        const port = parseInt(process.env.NEXT_PUBLIC_MQTT_PORT || '8884');
        const protocol = process.env.NEXT_PUBLIC_MQTT_PROTOCOL || 'wss';
        const username = process.env.NEXT_PUBLIC_MQTT_USERNAME;
        const password = process.env.NEXT_PUBLIC_MQTT_PASSWORD;

        if (!host) {
            console.warn('MQTT host not found in env vars');
            return;
        }

        const connectUrl = `${protocol}://${host}:${port}`;

        console.log('Connecting to MQTT...', connectUrl);

        const mqttClient = mqtt.connect(connectUrl, {
            username,
            password,
            clean: true,
            connectTimeout: 4000,
            reconnectPeriod: 1000,
        });

        mqttClient.on('connect', () => {
            console.log('MQTT Connected');
            setIsConnected(true);
            mqttClient.subscribe('chat/messages', (err) => {
                if (err) {
                    console.error('Subscription error:', err);
                } else {
                    console.log('Subscribed to chat/messages');
                }
            });
        });

        mqttClient.on('error', (err) => {
            console.error('MQTT Error:', err);
            setIsConnected(false);
        });

        mqttClient.on('message', (topic, messageBuffer) => {
            try {
                const payloadString = messageBuffer.toString();
                // Try to parse as JSON first
                const parsedMessage = JSON.parse(payloadString) as Message;

                // Basic validation
                if (parsedMessage.id && parsedMessage.text && parsedMessage.senderId) {
                    setMessages((prev) => [...prev, parsedMessage]);
                } else {
                    // Fallback for getting old/raw messages that might not be JSON
                    console.warn('Received invalid JSON structure, treating as legacy/text');
                    const legacyMsg: Message = {
                        id: Math.random().toString(36),
                        text: payloadString,
                        senderId: 'system',
                        timestamp: Date.now()
                    };
                    setMessages((prev) => [...prev, legacyMsg]);
                }
            } catch (e) {
                // Fallback for plain text messages
                const legacyMsg: Message = {
                    id: Math.random().toString(36),
                    text: messageBuffer.toString(),
                    senderId: 'system',
                    timestamp: Date.now()
                };
                setMessages((prev) => [...prev, legacyMsg]);
            }
        });

        setClient(mqttClient);

        return () => {
            if (mqttClient) {
                mqttClient.end();
            }
        };
    }, []);

    const sendMessage = useCallback((text: string) => {
        if (client && isConnected) {
            const messagePayload: Message = {
                id: Math.random().toString(36).substring(2, 10),
                text,
                senderId: senderIdRef.current,
                timestamp: Date.now()
            };
            client.publish('chat/messages', JSON.stringify(messagePayload));
        } else {
            console.warn('Cannot send message: MQTT not connected');
        }
    }, [client, isConnected]);

    return { sendMessage, messages, isConnected, mySenderId: senderIdRef.current };
}
