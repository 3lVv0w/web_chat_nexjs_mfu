'use client';

import { useState } from 'react';
import { Box, TextField, Button, Paper, Typography } from '@mui/material';
import { Send, Delete } from '@mui/icons-material';

interface InputSectionProps {
  onSendMessage: (message: string) => void;
}

export default function InputSection({ onSendMessage }: InputSectionProps) {
  const [inputValue, setInputValue] = useState('');

  const handleClear = () => {
    setInputValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'white' }}>
      <Typography variant="h6" gutterBottom sx={{ color: 'text.primary', fontWeight: 600 }}>
        Material Design Input
      </Typography>
      <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <TextField
          label="Your Input"
          variant="outlined"
          fullWidth
          placeholder="Type something..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="contained" size="large" endIcon={<Send />} disableElevation type="submit">
            Submit
          </Button>
          <Button variant="outlined" size="large" startIcon={<Delete />} color="error" onClick={handleClear}>
            Clear
          </Button>
        </Box>
      </Box>

      {messages.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary' }}>
                Received Messages ({MQTT_TOPIC}):
            </Typography>
            <Paper variant="outlined" sx={{ maxHeight: 200, overflow: 'auto', bgcolor: 'grey.50' }}>
                <List dense>
                    {messages.map((msg, index) => (
                        <ListItem key={index} divider={index !== messages.length - 1}>
                            <ListItemText primary={msg} />
                        </ListItem>
                    ))}
                </List>
            </Paper>
          </Box>
      )}
    </Paper>
  );
}
