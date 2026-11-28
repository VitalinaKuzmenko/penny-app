'use client';

import { Backdrop, CircularProgress, Stack, Typography } from '@mui/material';

interface LoadingOverlayProps {
  open: boolean;
  message?: string;
}

// Covers the page while data is being submitted so nothing else can be clicked
export default function LoadingOverlay({ open, message }: LoadingOverlayProps) {
  return (
    <Backdrop
      open={open}
      role="status"
      aria-live="polite"
      sx={{
        color: '#fff',
        zIndex: (theme) => theme.zIndex.modal + 1,
        bgcolor: 'rgba(45, 20, 60, 0.55)',
      }}
    >
      <Stack spacing={2} alignItems="center" sx={{ px: 3, textAlign: 'center' }}>
        <CircularProgress color="inherit" size={48} />
        {message && (
          <Typography variant="h6" component="p" fontWeight={700}>
            {message}
          </Typography>
        )}
      </Stack>
    </Backdrop>
  );
}
