'use client';

import InputSection from "@/components/InputSection";
import useMqtt from "@/hooks/useMqtt";
import { Paper, Typography, Box } from "@mui/material";

export default function Home() {
  const { sendMessage, messages, isConnected, mySenderId } = useMqtt();

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <main style={{ width: '100%', maxWidth: '600px' }}>
        <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>
          Welcome {isConnected ? '(Connected)' : '(Disconnected)'}
        </h1>

        <Paper elevation={0} sx={{ p: 2, mb: 3, height: '400px', overflow: 'auto', border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 1 }}>
          {messages.length === 0 ? (
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 'auto', mb: 'auto' }}>
              No messages yet
            </Typography>
          ) : (
            messages.map((msg, index) => {
              const isMe = msg.senderId === mySenderId;
              return (
                <Box
                  key={msg.id || index}
                  sx={{
                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                    maxWidth: '70%',
                    bgcolor: isMe ? 'primary.main' : 'grey.200',
                    color: isMe ? 'white' : 'text.primary',
                    p: 1.5,
                    borderRadius: 2,
                    borderBottomRightRadius: isMe ? 0 : 2,
                    borderBottomLeftRadius: isMe ? 2 : 0,
                  }}
                >
                  <Typography variant="body1">{msg.text}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', textAlign: 'right', mt: 0.5, opacity: 0.8, fontSize: '0.7rem' }}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                </Box>
              );
            })
          )}
        </Paper>

        <InputSection onSendMessage={sendMessage} isConnected={isConnected} />
      </main>
    </div>
  );
}
