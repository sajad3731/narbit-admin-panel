import { CirclePlus } from 'lucide-react';
import { type FC, useState, useEffect, type ChangeEvent } from 'react';

import { Paper, Stack, Button, Switch, Typography, FormControlLabel } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useUiComponent } from 'src/domains/ui-components/hooks/useComponent';
import { useUpdateComponent } from 'src/domains/ui-components/hooks/useUpdateCpomponent';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';

interface BannerProps {}

const Banner: FC<BannerProps> = () => {
  const [activeComponent, setActiveComponent] = useState(false);
  const { t } = useTranslate('common');

  const { id } = useParams();

  const { data, isFetching } = useUiComponent(id, { query: { enabled: !!id } });
  const { mutateAsync: updateUiComponent, isPending: updateUiComponentLoading } =
    useUpdateComponent();

  useEffect(() => {
    if (typeof data?.isActive !== 'boolean') return;
    setActiveComponent(data.isActive);
  }, [data]);

  const switchBtnOnChange:
    | ((event: ChangeEvent<HTMLInputElement, Element>, checked: boolean) => void)
    | undefined = (event, checked) => {
    if (!id) return;
    updateUiComponent({ id, isActive: checked, priority: 0 });
  };

  return (
    <>
      <CustomBreadcrumbs
        links={[
          { name: t('banner-pages'), href: paths.configs.banners.root },
          { name: t(`ui-components.${data?.type}`) || t('unknown') },
        ]}
        sx={{ my: 3 }}
      />
      <Paper sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" gap={1}>
            <Typography variant="h5">{t(`ui-components.${data?.type}`)}</Typography>
            <Stack
              alignItems="center"
              justifyContent="center"
              pr={1}
              bgcolor={activeComponent ? 'success.lighter' : 'action.hover'}
              borderRadius={1}
            >
              <FormControlLabel
                disabled={isFetching || updateUiComponentLoading}
                sx={{ m: 0.5 }}
                slotProps={{
                  typography: {
                    sx: {
                      color: activeComponent ? 'success.main' : 'action.disable',
                    },
                  },
                }}
                control={
                  <Switch
                    name={t(activeComponent ? 'active' : 'not-active')}
                    size="small"
                    color={activeComponent ? 'success' : 'default'}
                    checked={activeComponent}
                    onChange={switchBtnOnChange}
                  />
                }
                label={t(activeComponent ? 'active' : 'not-active')}
              />
            </Stack>
          </Stack>
          <Button variant="outlined" startIcon={<CirclePlus size={16} strokeWidth={1} />}>
            {t('create-new-banner')}
          </Button>
        </Stack>
        <Stack direction="column">box</Stack>
      </Paper>
    </>
  );
};

export default Banner;
