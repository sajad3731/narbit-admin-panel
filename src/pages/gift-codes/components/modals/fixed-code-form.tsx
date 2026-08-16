import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button, DialogActions, DialogContent, Grid, MenuItem, Stack } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field, Form } from '@/components/hook-form';

import {
  GIFT_AUDIENCE,
  GIFT_CODE_TYPE,
  GIFT_EXISTING_USER_SCOPE,
  GIFT_NEW_USER_SCOPE,
} from '@/constants/selects';
import {
  GiftAudienceType,
  GiftCodeType,
  GiftExistingUserScope,
  GiftNewUserScope,
} from '@/types/gift-code.types';

import {
  getGiftFixedCodeSchema,
  giftFixedCodeDefaults,
  type GiftFixedCodeFormValues,
} from '../../schema';
import {
  GiftActionRow,
  GiftAmountFields,
  GiftDateFields,
  GiftSourceAccountField,
  GiftSwitchRow,
  GiftUsersUpload,
} from './gift-form-fields';

interface FixedCodeFormProps {
  open: boolean;
  onClose: () => void;
}

/**
 * One shared code everybody types in. What it asks for shifts with two choices:
 * a `SOCIAL` code also carries a short "equivalent code", and the audience
 * select unfolds into a scope select, then into a UTM name or a user list.
 */
export const FixedCodeForm: FC<FixedCodeFormProps> = ({ open, onClose }) => {
  const { t } = useTranslate('common');

  const methods = useForm<GiftFixedCodeFormValues>({
    resolver: zodResolver(getGiftFixedCodeSchema(t) as any),
    defaultValues: giftFixedCodeDefaults,
  });

  const codeType = useWatch({ control: methods.control, name: 'codeType' });
  const audience = useWatch({ control: methods.control, name: 'audience' });
  const newUserScope = useWatch({ control: methods.control, name: 'newUserScope' });
  const existingUserScope = useWatch({ control: methods.control, name: 'existingUserScope' });

  // Start fresh on every open so values don't linger after a backdrop/escape close.
  useEffect(() => {
    if (open) methods.reset(giftFixedCodeDefaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onSubmit = methods.handleSubmit(() => {
    // TODO(api): submit once the gift-code endpoints exist in the OpenAPI spec.
    onClose();
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <Grid size={12}>
            <Field.Select name="codeType" label={t('gift.code-type')}>
              {GIFT_CODE_TYPE.map(({ label, value }) => (
                <MenuItem key={value} value={value}>
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
          <Grid size={{ xs: 12, sm: codeType === GiftCodeType.SOCIAL ? 6 : 12 }}>
            <Field.Text name="code" label={t('gift.code')} />
          </Grid>
          {codeType === GiftCodeType.SOCIAL && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <Field.Text name="equivalentCode" label={t('gift.equivalent-code')} />
            </Grid>
          )}

          <GiftAmountFields />

          <Grid size={12}>
            <Field.Text name="cap" type="number" label={t('gift.cap')} />
          </Grid>

          <GiftDateFields />
          <GiftActionRow />
          <GiftSourceAccountField />

          {/* -------- Audience: group, then scope, then what the scope needs -------- */}
          <Grid size={12}>
            <Field.Select name="audience" label={t('users')}>
              {GIFT_AUDIENCE.map(({ label, value }) => (
                <MenuItem key={value} value={value}>
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>
          {audience === GiftAudienceType.NEW && (
            <Grid size={12}>
              <Field.Select name="newUserScope" label={t('gift.audiences.NEW')}>
                {GIFT_NEW_USER_SCOPE.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
          )}
          {audience === GiftAudienceType.NEW && newUserScope === GiftNewUserScope.UTM_CAMPAIGN && (
            <Grid size={12}>
              <Field.Text name="utmCampaign" label={t('gift.utm-campaign')} />
            </Grid>
          )}
          {audience === GiftAudienceType.EXISTING && (
            <Grid size={12}>
              <Field.Select name="existingUserScope" label={t('gift.audiences.EXISTING')}>
                {GIFT_EXISTING_USER_SCOPE.map(({ label, value }) => (
                  <MenuItem key={value} value={value}>
                    {t(label)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Grid>
          )}
          {audience === GiftAudienceType.EXISTING &&
            existingUserScope === GiftExistingUserScope.SPECIFIC && (
              <Grid size={12}>
                <GiftUsersUpload
                  name="usersFile"
                  onDelete={() => methods.setValue('usersFile', null, { shouldValidate: true })}
                />
              </Grid>
            )}

          <Grid size={12}>
            <GiftSwitchRow name="sendNotification" label={t('gift.send-notification')} />
          </Grid>
          <Grid size={12}>
            <GiftSwitchRow name="isActive" label={t('status')} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button variant="outlined" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button variant="contained" type="submit">
            {t('submit')}
          </Button>
        </Stack>
      </DialogActions>
    </Form>
  );
};
