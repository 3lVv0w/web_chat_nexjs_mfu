'use client';

import { useState, FormEvent, MouseEvent, useRef } from 'react';
import { Box, TextField, Button, Paper, Typography } from '@mui/material';
import { Send, Delete } from '@mui/icons-material';

interface InputSectionProps {
  onSendMessage: (message: string) => void;
  isConnected: boolean;
}

export default function InputSection({ onSendMessage, isConnected }: InputSectionProps) {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e?: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>) => {
    if (e && typeof (e as FormEvent).preventDefault === 'function') {
      (e as FormEvent).preventDefault();
    }
    // Do not submit when disconnected
    if (!isConnected) return;
    const trimmed = inputValue.trim();
    if (!trimmed) return; // don't submit empty values

    console.log('Submitted:', trimmed);
    onSendMessage(trimmed);

    // Clear input after successful submit
    setInputValue('');

    // restore focus to input for quick follow-up messages
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setInputValue('');
    inputRef.current?.focus();
  };

  return (
    <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: '1px solid', borderColor: 'divider', background: 'white' }}>
      <Typography variant="h6" gutterBottom sx={{ color: 'text.primary', fontWeight: 600 }}>
        Material Design Input
      </Typography>
      <Box
        component="form"
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}
      >
        <TextField
          label="Your Input"
          variant="outlined"
          fullWidth
          placeholder="Type something..."
          name="input"
          value={inputValue}
          inputRef={inputRef}
          onChange={(e) => setInputValue(e.target.value)}
        />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<Send />}
            disableElevation
            type="submit"
            disabled={!isConnected}
          >
            {isConnected ? 'Submit' : 'Connecting...'}
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<Delete />}
            color="error"
            type="button"
            onClick={handleClear}
          >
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
