import type { FC } from 'react';

import { useState } from 'react';
import { Download } from 'lucide-react';

import { Button } from '@mui/material';

import { useTranslate } from 'src/locales';

interface CsvDownloadButtonProps {
  filename: string;
  headers: string[];
  rows: string[][];
  disabled?: boolean;
}

const escapeCell = (value: string): string => {
  if (value === null || value === undefined) return '';
  const needsQuote = /[",\n]/.test(value);
  const escaped = value.replace(/"/g, '""');
  return needsQuote ? `"${escaped}"` : escaped;
};

const BOM = '\uFEFF';

export const CsvDownloadButton: FC<CsvDownloadButtonProps> = ({
  filename,
  headers,
  rows,
  disabled,
}) => {
  const { t } = useTranslate('common');
  const [busy, setBusy] = useState(false);

  const handleClick = () => {
    setBusy(true);
    try {
      const lines = [
        headers.map(escapeCell).join(','),
        ...rows.map((row) => row.map(escapeCell).join(',')),
      ];
      const blob = new Blob([`${BOM}${lines.join('\n')}`], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      variant="outlined"
      size="small"
      startIcon={<Download size={14} />}
      disabled={disabled || busy || rows.length === 0}
      onClick={handleClick}
    >
      {t('inventory.export-csv')}
    </Button>
  );
};
