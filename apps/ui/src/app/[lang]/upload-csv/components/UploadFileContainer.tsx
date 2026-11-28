'use client';

import { Typography, Button, Stack, Box } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined';
import Image from 'next/image';
import uploadIllustration from '../../../../../public/Upload_image.png';
import { DragEvent, useRef, useState } from 'react';

const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes('Files');

interface UploadFileContainerProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fileContainerText: Record<string, any>;
  selectedFile: File | null;
  onFileUpload: (file: File) => void;
}

const UploadFileContainer = ({
  fileContainerText,
  selectedFile,
  onFileUpload,
}: UploadFileContainerProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  // dragenter/dragleave also fire for child elements, so count them
  const dragDepth = useRef(0);

  const handleChooseFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // reset so picking the same file again still fires onChange
    e.target.value = '';
    if (!file) return;

    onFileUpload(file);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return;
    // without this the browser opens the file instead of dropping it here
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) onFileUpload(file);
  };

  return (
    <Box
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: '20px',
        border: '2px dashed',
        borderColor: isDragging ? 'secondary.main' : 'secondary.light',
        bgcolor: isDragging ? '#F3E1FB' : '#FBF2FE',
        textAlign: 'center',
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        '&:hover': { borderColor: 'secondary.main' },
      }}
    >
      <Stack spacing={1.5} alignItems="center">
        <Image
          src={uploadIllustration}
          alt=""
          aria-hidden
          width={170}
          height={108}
          style={{ height: 'auto' }}
        />

        <Typography
          variant="h5"
          component="p"
          sx={{ color: 'secondary.main', fontWeight: 700 }}
        >
          {fileContainerText.DRAG_DROP}
        </Typography>

        <Typography variant="body2" color="text.secondary">
          {fileContainerText.OR}
        </Typography>

        <Button
          variant="contained"
          color="secondary"
          onClick={handleChooseFile}
          startIcon={<InsertDriveFileOutlined />}
          sx={{ px: 4, py: 1.25, borderRadius: '12px' }}
        >
          {fileContainerText.CHOOSE_FILE}
        </Button>

        {selectedFile && (
          <Box
            sx={{
              px: 2,
              py: 1,
              borderRadius: '12px',
              bgcolor: 'background.paper',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              maxWidth: '100%',
            }}
          >
            <UploadFileIcon fontSize="small" color="secondary" />
            <Typography variant="body2" fontWeight={600} noWrap>
              {selectedFile.name}
            </Typography>
          </Box>
        )}
      </Stack>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        hidden
        onChange={handleFileChange}
      />
    </Box>
  );
};

export default UploadFileContainer;
