import { Box, Paper, Typography, Fade } from '@mui/material';
import { ChatMessage as ChatMessageType } from '../hooks/useMqtt';

interface ChatMessageProps {
    message: ChatMessageType;
    isMe: boolean;
}

export default function ChatMessage({ message, isMe }: ChatMessageProps) {
    return (
        <Fade in={true} timeout={500}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: isMe ? 'flex-end' : 'flex-start',
                    mb: 2,
                }}
            >
                <Paper
                    elevation={isMe ? 4 : 1}
                    sx={{
                        p: 2,
                        maxWidth: '70%',
                        borderRadius: 4,
                        borderBottomRightRadius: isMe ? 0 : 4,
                        borderBottomLeftRadius: isMe ? 4 : 0,
                        background: isMe
                            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                            : 'rgba(255, 255, 255, 0.8)',
                        color: isMe ? 'white' : 'text.primary',
                        backdropFilter: isMe ? 'none' : 'blur(10px)',
                        border: isMe ? 'none' : '1px solid',
                        borderColor: isMe ? 'none' : 'divider',
                        transition: 'transform 0.2s',
                        '&:hover': {
                            transform: 'scale(1.02)',
                        },
                    }}
                >
                    <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                        {message.text}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            display: 'block',
                            mt: 1,
                            opacity: 0.7,
                            textAlign: 'right',
                            fontSize: '0.7rem',
                        }}
                    >
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                </Paper>
            </Box>
        </Fade>
    );
}
