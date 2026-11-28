import { Box } from '@mui/material';

interface CardWaveProps {
  color: string;
}

// Soft wave along the bottom of a dashboard card. Card content that should sit
// above it needs `position: relative`.
export default function CardWave({ color }: CardWaveProps) {
  return (
    <Box
      component="svg"
      viewBox="0 0 400 40"
      preserveAspectRatio="none"
      aria-hidden
      sx={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        height: 32,
        pointerEvents: 'none',
      }}
    >
      <path
        d="M0 28 C70 10 130 12 200 24 C270 36 330 30 400 8 L400 40 L0 40 Z"
        fill={color}
        opacity="0.35"
      />
    </Box>
  );
}
