'use client';

import InputSection from "@/components/InputSection";
import MessageDisplay from "@/components/MessageDisplay";
import useMqtt from "@/hooks/useMqtt";
import { Typography, Box, Chip } from "@mui/material";

export default function Home() {
  const { messages, sendMessage, connectionStatus, clientId } = useMqtt();

  return (
    <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: '#f5f7fa' }}>
      <main style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', height: '80vh' }}>
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 800, background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Next.js MQTT Chat
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
            <Chip
              label={`Status: ${connectionStatus}`}
              color={connectionStatus === 'Connected' ? 'success' : connectionStatus === 'Connecting...' ? 'warning' : 'error'}
              variant="outlined"
              size="small"
            />
            <Chip
              label={`ID: ${clientId ? clientId.substring(0, 8) : '...'}`}
              size="small"
              variant="outlined"
            />
          </Box>
        </Box>
        <MessageDisplay messages={messages} currentUserId={clientId} />
        <InputSection onSendMessage={sendMessage} />
      </main>
    </div>
  );
}
