import type { ButtonProps } from '@mui/material';

import { Stack, Button } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

type FutureActionButtonProps = ButtonProps & {
  label: string;
};

export function FutureActionButton({ label, onClick, ...other }: FutureActionButtonProps) {
  const { t } = useTranslate('common');
  const { t: m } = useTranslate('messages');

  const handleClick: ButtonProps['onClick'] = (event) => {
    toast.info(m('common.api-not-available'));
    onClick?.(event);
  };

  return (
    <Button onClick={handleClick} {...other}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        {label}
        <Label color="info" variant="soft">
          {t('feature-badges.COMING_SOON')}
        </Label>
      </Stack>
    </Button>
  );
}
