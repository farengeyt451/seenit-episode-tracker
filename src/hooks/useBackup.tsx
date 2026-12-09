import { ImportFileResult } from '@/enums';
import { Nullable } from '@/utility-types';
import { exportSeriesState, importSeriesState } from '@/utils';
import { useState } from 'react';

interface UseBackupProps {
  exportData: () => void;
  importData: () => Promise<void>;
  isImporting: boolean;
  importErrorMessage: Nullable<string>;
  exportErrorMessage: Nullable<string>;
  isImportSuccess: boolean;
  clearImportErrorMessage: () => void;
  clearImportSuccessMessage: () => void;
}

export const useBackup = (): UseBackupProps => {
  const [isImporting, setIsImporting] = useState(false);
  const [importErrorMessage, setImportErrorMessage] = useState<Nullable<string>>(null);
  const [exportErrorMessage, setExportErrorMessage] = useState<Nullable<string>>(null);
  const [isImportSuccess, setIsImportSuccess] = useState(false);

  const clearImportErrorMessage = () => {
    setImportErrorMessage(null);
    setExportErrorMessage(null);
  };

  const clearImportSuccessMessage = () => {
    setIsImportSuccess(false);
  };

  const exportData = async () => {
    setImportErrorMessage(null);
    setExportErrorMessage(null);

    try {
      await exportSeriesState();
    } catch (err) {
      setExportErrorMessage(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const importData = async () => {
    setIsImporting(true);
    setImportErrorMessage(null);
    setExportErrorMessage(null);
    setIsImportSuccess(false);

    try {
      const result = await importSeriesState();

      if (result === ImportFileResult.Success) {
        setIsImportSuccess(true);
      }
    } catch (err) {
      if (err instanceof Error && err.message !== 'User cancelled') {
        setImportErrorMessage(err.message);
      }
    } finally {
      setIsImporting(false);
    }
  };

  return {
    exportData,
    importData,
    isImporting,
    importErrorMessage,
    exportErrorMessage,
    isImportSuccess,
    clearImportErrorMessage,
    clearImportSuccessMessage,
  };
};
