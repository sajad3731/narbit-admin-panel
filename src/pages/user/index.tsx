import type { MappedUser } from 'src/domains/users/mappers/user.mapper';

import { type FC } from 'react';

import { Paper, Button, Stack, Typography } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useUser } from 'src/domains/users/hooks/useUser';

const MOCK_DATA: MappedUser = {};

const User: FC = () => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const { data } = useUser(id);

  console.log('data: ', data);

  const handleCopy = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  // TODO: need to connect into API
  const downloadTableHandler = () => {
    console.log('download btn clicked');
  };

  return (
    <Stack direction="column" width="100%" rowGap={3}>
      <Paper>
        <Stack direction="row">
          <Stack direction="column">
            <Typography>محمد مکی علمداری</Typography>
            <Typography>09120000000</Typography>
          </Stack>
          <Button></Button>
        </Stack>
      </Paper>
    </Stack>
  );
};

export default User;
