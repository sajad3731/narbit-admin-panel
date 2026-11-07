import type { ServiceRequestEventOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { Box, Card, CardContent, CardHeader, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';

// ----------------------------------------------------------------------

/** Who did what, from `service_request_events`; the first stop for "I never got my code". */
export const OrderTimeline: FC<{ events: ServiceRequestEventOutputDTOV1[] }> = ({ events }) => {
  const { t } = useTranslate('common');

  return (
    <Card>
      <CardHeader
        title={t('gift-card.order.timeline')}
        slotProps={{ title: { variant: 'subtitle1' } }}
      />
      <CardContent>
        <Stack component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {events.map((event, index) => (
            <Stack
              key={event.service_request_event_uuid}
              component="li"
              direction="row"
              spacing={1.5}
            >
              <Stack sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    mt: 0.75,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    bgcolor: 'primary.main',
                  }}
                />
                {index < events.length - 1 && (
                  <Box sx={{ flexGrow: 1, width: '1px', bgcolor: 'divider' }} />
                )}
              </Stack>
              <Stack sx={{ pb: 2.5, minWidth: 0 }}>
                <Typography variant="subtitle2">
                  {t(`gift-card.event.${event.event_type}`)}
                </Typography>
                <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
                  {toJalali(event.created_at, 'YYYY/MM/DD HH:mm')}
                  {' · '}
                  {event.actor_admin_username ?? t(`gift-card.actor.${event.actor_type}`)}
                </Typography>
                {event.reason && (
                  <Typography variant="body2" sx={{ mt: 0.5, wordBreak: 'break-word' }}>
                    {event.reason}
                  </Typography>
                )}
              </Stack>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};
