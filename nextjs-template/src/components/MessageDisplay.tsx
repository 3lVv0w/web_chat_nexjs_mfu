'use client';

import { Box, Paper, Typography, List } from '@mui/material';
import { ChatMessage as ChatMessageType } from '../hooks/useMqtt';
import ChatMessage from './ChatMessage';
import { useEffect, useRef } from 'react';

interface MessageDisplayProps {
    messages: ChatMessageType[];
    currentUserId: string;
}

export default function MessageDisplay({ messages, currentUserId }: MessageDisplayProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <Paper
            elevation={0}
            ref={scrollRef}
            sx={{
                flex: 1,
                mb: 2,
                p: 3,
                borderRadius: 4,
                border: '1px solid',
                borderColor: 'divider',
                background: 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(20px)',
                overflowY: 'auto',
                maxHeight: '60vh',
                scrollBehavior: 'smooth',
            }}
        >
            {messages.length === 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 2 }}>
                    <Typography variant="h3" sx={{ opacity: 0.1, fontWeight: 700 }}>
                        CHAT
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        No messages yet. Start a conversation!
                    </Typography>
                </Box>
            ) : (
                <Box>
                    {messages.map((msg) => (
                        <ChatMessage
                            key={msg.id}
                            message={msg}
                            isMe={msg.senderId === currentUserId}
                        />
                    ))}
                </Box>
            )}
        </Paper>
    );
}
