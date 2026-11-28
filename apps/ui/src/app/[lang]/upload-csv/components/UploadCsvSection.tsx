'use client';

import { Box, Container, Paper, Stack, Tooltip } from '@mui/material';
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined';
import { ReactNode, useState, useTransition } from 'react';

import CustomButton from '@/components/ui/CustomButton/CustomButton';
import LoadingOverlay from '@/components/ui/LoadingOverlay/LoadingOverlay';
import UploadFileContainer from './UploadFileContainer';
import UploadCsvTrustBar from './UploadCsvTrustBar';
import UploadCsvFormatOverview from './UploadCsvFormatOverview';
import ImportStepper from '@/components/ImportStepper/ImportStepper';
import PageHero from '@/components/PageHero/PageHero';
import UploadCsvWhatNext from './UploadCsvWhatNext';
import { UiError } from '@/types/interfaces';
import { useRouter } from 'next/navigation';
import { uploadCsvFile } from '@/requests/importCsv';
import ErrorBanner from '@/components/ErrorBanner/ErrorBanner';
import { mapUploadCsvErrorToUiError } from '@/utils/mapUploadCsvErrorToUiError';

interface UploadCsvSectionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  uploadCsvPageText: Record<string, any>;
  accountsSummary?: ReactNode;
}

export default function UploadCsvSection({
  uploadCsvPageText,
  accountsSummary,
}: UploadCsvSectionProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<UiError | null>(null);
  // stays pending until the review page has rendered, so the import can't be submitted twice
  const [isNavigating, startNavigation] = useTransition();
  const isImporting = loading || isNavigating;

  const router = useRouter();

  const handleImport = async () => {
    if (!selectedFile) return;

    try {
      setLoading(true);
      setError(null);

      const { importId } = await uploadCsvFile(selectedFile);

      startNavigation(() => router.push(`/import/${importId}/transactions`));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      setError(mapUploadCsvErrorToUiError(err, uploadCsvPageText));
    } finally {
      setLoading(false);
    }
  };

  // a dropped file skips the picker's accept=".csv", so check it here too
  const handleFileUpload = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      const { TITLE, MESSAGE } = uploadCsvPageText.ERRORS.FILE_NOT_CSV;
      setError({ severity: 'error', title: TITLE, message: MESSAGE });
      return;
    }
    setError(null);
    setSelectedFile(file);
  };

  return (
    <Container maxWidth="xl" disableGutters>
      <PageHero
        title={uploadCsvPageText.TITLE}
        subtitle={uploadCsvPageText.SUBTITLE}
      />

      <Box sx={{ mt: { xs: 2, md: 5 } }}>
        <ImportStepper labels={uploadCsvPageText.STEPPER} currentStep={1} />
      </Box>

      <Box
        sx={{
          mt: 3,
          display: 'grid',
          gap: 3,
          alignItems: 'start',
          gridTemplateColumns: {
            xs: '1fr',
            lg: 'minmax(0, 1.15fr) minmax(0, 1fr)',
          },
        }}
      >
        <Paper sx={{ p: { xs: 2, md: 3 }, borderRadius: '24px' }}>
          <Stack spacing={2.5}>
            <UploadFileContainer
              selectedFile={selectedFile}
              onFileUpload={handleFileUpload}
              fileContainerText={uploadCsvPageText.UPLOAD_FILE}
            />

            <UploadCsvFormatOverview
              formatOverviewText={uploadCsvPageText.CSV_FORMAT_OVERVIEW}
            />

            <ErrorBanner error={error} colorMode="light" />

            <Tooltip
              title={
                !selectedFile
                  ? uploadCsvPageText.IMPORT_BUTTON.TOOLTIP_NO_FILE
                  : uploadCsvPageText.IMPORT_BUTTON.TOOLTIP_WITH_FILE
              }
            >
              <Box>
                <CustomButton
                  variantType="primary"
                  disabledStyling={!selectedFile}
                  loading={isImporting}
                  onClick={handleImport}
                  fullWidth
                  startIcon={
                    <FileUploadOutlined
                      sx={{ fontSize: '1.9rem !important' }}
                    />
                  }
                  sx={{ py: 0.7, fontSize: '1.4rem', borderRadius: '14px' }}
                >
                  {uploadCsvPageText.IMPORT_BUTTON.LABEL}
                </CustomButton>
              </Box>
            </Tooltip>
          </Stack>
        </Paper>

        <Stack spacing={3}>
          {accountsSummary}
          <UploadCsvWhatNext text={uploadCsvPageText.WHAT_NEXT} />
          <UploadCsvTrustBar trustBarTextItems={uploadCsvPageText.TRUST_BAR} />
        </Stack>
      </Box>

      <LoadingOverlay
        open={isImporting}
        message={uploadCsvPageText.IMPORT_BUTTON.UPLOADING}
      />
    </Container>
  );
}
