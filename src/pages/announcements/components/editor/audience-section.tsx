import type { FC } from 'react';
import type { AnnouncementFormValues } from '../../schema';
import type { ApiFieldError } from '@/domains/announcements/utils/api-errors';
import type { RuleCatalog } from '@/domains/announcements/utils/rule-catalog';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { useEffect } from 'react';
import { Controller, useWatch, useFormContext } from 'react-hook-form';

import { Alert, Stack, Divider, Skeleton, FormHelperText } from '@mui/material';

import { useTranslate } from '@/locales';
import { createEmptyRule } from '@/domains/announcements/utils/rule-tree';
import { AnnouncementAudienceType } from '@/domains/announcements/api/types';

import { Field } from '@/components/hook-form';

import { SectionCard } from './section-card';
import { RuleBuilder } from '../rule-builder/rule-builder';
import { PreviewCount } from '../rule-builder/preview-count';
import { SpecificUsersPanel } from '../audience/specific-users-panel';
import { AudienceStatusPanel } from '../audience/audience-status-panel';

// ----------------------------------------------------------------------

type Props = {
  detail: AnnouncementDetailDTO | undefined;
  ruleCatalog: RuleCatalog | undefined;
  ruleCatalogLoading: boolean;
  hasUnsavedRule: boolean;
  showRuleErrors: boolean;
  ruleServerMessages: Map<string, string>;
  onRuleInvalid: () => void;
  onRuleServerErrors: (errors: ApiFieldError[]) => void;
  onRuleEdited: () => void;
};

export const AudienceSection: FC<Props> = ({
  detail,
  ruleCatalog,
  ruleCatalogLoading,
  hasUnsavedRule,
  showRuleErrors,
  ruleServerMessages,
  onRuleInvalid,
  onRuleServerErrors,
  onRuleEdited,
}) => {
  const { t } = useTranslate('common');
  const { control, getValues, setValue, formState } = useFormContext<AnnouncementFormValues>();
  const [audienceType, rule] = useWatch({ control, name: ['audience_type', 'audience_rule'] });

  // A RULE audience always has a tree to edit — start one on first switch.
  useEffect(() => {
    if (audienceType === 'RULE' && !getValues('audience_rule')) {
      setValue('audience_rule', createEmptyRule(), { shouldDirty: true });
    }
  }, [audienceType, getValues, setValue]);

  const savedType = detail?.audience_type;
  const switched = !!detail && savedType !== audienceType;
  const ruleError = formState.errors.audience_rule?.message;

  return (
    <SectionCard
      section="audience"
      title={t('announcement.sections.audience')}
      subtitle={t('announcement.section-help.audience')}
    >
      <Stack spacing={2.5}>
        <Field.RadioGroup
          row
          name="audience_type"
          options={Object.values(AnnouncementAudienceType).map((value) => ({
            value,
            label: t(`announcement.audience-type.${value}`),
          }))}
          helperText={t(`announcement.audience-help.${audienceType}`)}
        />

        {switched && savedType !== 'ALL' && (
          <Alert severity="warning">
            {t('announcement.audience.switch-clears', {
              from: t(`announcement.audience-type.${savedType}`),
            })}
          </Alert>
        )}

        {audienceType === 'SPECIFIC_USERS' &&
          (detail && !switched ? (
            <SpecificUsersPanel
              announcementId={detail.announcement_uuid}
              audienceCount={detail.audience_count ?? null}
            />
          ) : (
            <Alert severity="info">{t('announcement.audience.save-before-upload')}</Alert>
          ))}

        {audienceType === 'RULE' && (
          <>
            {ruleCatalogLoading && <Skeleton variant="rounded" height={120} />}
            {!ruleCatalogLoading && !ruleCatalog && (
              <Alert severity="error">{t('announcement.rule.catalog-failed')}</Alert>
            )}
            {ruleCatalog && rule && (
              <Controller
                name="audience_rule"
                control={control}
                render={({ field }) => (
                  <RuleBuilder
                    value={field.value ?? createEmptyRule()}
                    onChange={(next) => {
                      field.onChange(next);
                      onRuleEdited();
                    }}
                    catalog={ruleCatalog}
                    showErrors={showRuleErrors || formState.isSubmitted}
                    serverMessages={ruleServerMessages}
                  />
                )}
              />
            )}
            {ruleError && (
              <FormHelperText error role="alert">
                {ruleError}
              </FormHelperText>
            )}
            {ruleCatalog && rule && (
              <PreviewCount
                rule={rule}
                catalog={ruleCatalog}
                onInvalid={onRuleInvalid}
                onServerErrors={onRuleServerErrors}
              />
            )}

            <Divider />

            {detail && !switched ? (
              <AudienceStatusPanel detail={detail} hasUnsavedRule={hasUnsavedRule} />
            ) : (
              <Alert severity="info">{t('announcement.audience.save-before-resolve')}</Alert>
            )}
          </>
        )}
      </Stack>
    </SectionCard>
  );
};
