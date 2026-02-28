import { useState, useEffect, useRef, useCallback } from 'react';
import mqtt, { MqttClient } from 'mqtt';

export interface ChatMessage {
    id: string;
    text: string;
    senderId: string;
    timestamp: number;
}

export default function useMqtt() {
    const [client, setClient] = useState<MqttClient | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<string>('Disconnected');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [clientId, setClientId] = useState<string>('');

    // Use a ref for the topic to avoid re-subscription loops
    const topicRef = useRef<string>('');

    useEffect(() => {
        // Generate or retrieve persistent ID
        // We check for localStorage availability (client-side only)
        let newId = '';
        if (typeof window !== 'undefined') {
            const storedId = localStorage.getItem('mqtt_client_id');
            newId = storedId || `user_${Math.random().toString(16).substring(2, 8)}`;
            if (!storedId) localStorage.setItem('mqtt_client_id', newId);
            setClientId(newId);
        }

        const host = process.env.NEXT_PUBLIC_MQTT_HOST;
        const port = process.env.NEXT_PUBLIC_MQTT_PORT;
        const username = process.env.NEXT_PUBLIC_MQTT_USERNAME;
        const password = process.env.NEXT_PUBLIC_MQTT_PASSWORD;
        const topic = process.env.NEXT_PUBLIC_MQTT_TOPIC || 'test/topic';

        topicRef.current = topic;

        if (!host) {
            console.warn('MQTT Host not defined in environment variables');
            setConnectionStatus('Configuration Missing');
            return;
        }

        // Heuristic for protocol: if localhost, use ws, else wss (HiveMQ Cloud requirement)
        // Note: ensure logic matches your environment needs.
        const protocol = host === 'localhost' ? 'ws' : 'wss';
        const connectUrl = `${protocol}://${host}:${port}/mqtt`;

        console.log(`Connecting to ${connectUrl} as ${newId}`);
        setConnectionStatus('Connecting...');

        const mqttClient = mqtt.connect(connectUrl, {
            username,
            password,
            clean: true,
            connectTimeout: 4000,
            clientId: newId,
        });

        mqttClient.on('connect', () => {
            console.log('Connected to MQTT broker');
            setConnectionStatus('Connected');

            mqttClient.subscribe(topic, (err) => {
                if (err) {
                    console.error('Subscription error:', err);
                } else {
                    console.log(`Subscribed to ${topic}`);
                }
            });
        });

        mqttClient.on('message', (topic, messageBuffer) => {
            const messageStr = messageBuffer.toString();
            // console.log('Received raw:', messageStr);
            try {
                const parsed: ChatMessage = JSON.parse(messageStr);
                // Valid JSON message
                setMessages((prev) => [...prev, parsed]);
            } catch (e) {
                // Fallback for legacy string messages
                const legacyMsg: ChatMessage = {
                    id: Date.now().toString() + Math.random(),
                    text: messageStr,
                    senderId: 'unknown',
                    timestamp: Date.now(),
                };
                setMessages((prev) => [...prev, legacyMsg]);
            }
        });

        mqttClient.on('error', (err) => {
            console.error('Connection error: ', err);
            setConnectionStatus('Error');
            mqttClient.end();
        });

        mqttClient.on('reconnect', () => {
            setConnectionStatus('Reconnecting...');
        });

        mqttClient.on('close', () => {
            if (connectionStatus !== 'Error') {
                setConnectionStatus('Disconnected');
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
        if (client && client.connected) {
            const messagePayload: ChatMessage = {
                id: Math.random().toString(36).substring(7),
                text,
                senderId: clientId,
                timestamp: Date.now(),
            };
            client.publish(topicRef.current, JSON.stringify(messagePayload));
        } else {
            console.warn('MQTT client not connected');
        }
    }, [client, clientId]);

    return { client, connectionStatus, messages, sendMessage, clientId };
}
