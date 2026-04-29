import type { TabsOwnProps } from '@mui/material';
import type { TableHeadCellProps } from 'src/components/table';
import type { UseSearchKyc } from 'src/domains/kyc/hooks/useSearchKyc';
import type {
  MappedSearchKyc,
  MappedSearchKycInput,
} from 'src/domains/kyc/mappers/search-kyc.mapper';

import { type FC, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BellDot, AlarmClock, SquareUser, BadgeCheck } from 'lucide-react';

import {
  Box,
  Tab,
  Grid,
  Tabs,
  Stack,
  Paper,
  Table,
  useTheme,
  TableBody,
  Typography,
  useMediaQuery,
} from '@mui/material';

import { useRouter } from 'src/routes/hooks';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { useTranslate } from 'src/locales';
import { useSearchKyc } from 'src/domains/kyc/hooks/useSearchKyc';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { SearchForm } from './components/table/search-form';
import { SearchKycTableRow } from './components/table/search-kyc-table-row';
import { FormSchema, defaultValues, type FormValues } from './components/table/schema';

// ------------------------------------------------------------ //

interface InfoCardProps {
  icon?: React.JSX.Element;
  title: string;
  text: string;
}

const InfoCard: FC<InfoCardProps> = ({ icon, title, text }) => (
  <Paper sx={{ width: '100%', height: 88 }}>
    <Stack
      sx={{ height: '100%' }}
      direction="row"
      columnGap={2}
      alignItems="center"
      justifyContent="center"
    >
      {icon}
      <Stack direction="column" rowGap={0.5}>
        <Typography variant="caption" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="subtitle1">{text}</Typography>
      </Stack>
    </Stack>
  </Paper>
);

// ------------------------------------------------------------ //

const a11yProps = (index: number) => ({
  id: `full-width-tab-${index}`,
  'aria-controls': `full-width-tabpanel-${index}`,
});

// ------------------------------------------------------------ //

const MOCK_DATA: UseSearchKyc = {
  rows: [
    {
      id: '1',
      nationalCode: '0123456789',
      fullName: 'احمد',
      firstName: 'موحد',
      lastName: 'احمد موحد',
      phone: '09123456789',
      nationalCardFile: null,
      commitmentFile: null,
      requestDate: '1405/02/07',
      requestStatus: 'APPROVED',
    },
    {
      id: '2',
      nationalCode: '0123456733',
      fullName: 'رضا',
      firstName: 'احدی',
      lastName: 'رضا احدی',
      phone: '09123456789',
      nationalCardFile: null,
      commitmentFile: null,
      requestDate: '1405/02/06',
      requestStatus: 'UNDER_REVIEW',
    },
  ],
  page: 1,
  perPage: 5,
  total: 2,
};

const KYC: FC = () => {
  // =============== STATES =============== //
  const [value, setValue] = useState(0);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable();
  const { push } = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // =============== TABLE DATA =============== //
  const isAllRequiredState = value === 3;

  const methods = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
    mode: 'onBlur',
  });

  const search = useWatch({ control: methods.control, name: 'search' });

  const debouncedSearch = useDebounce(search, 1000);

  const detectedSearch = useSearchDetector<keyof MappedSearchKycInput>(debouncedSearch, {
    fields: [
      { type: 'national_id', regex: /^\d{10}$/, apiKey: 'nationalCode', priority: 1 },
      { type: 'phone', regex: /^09\d{9}$/, apiKey: 'phone', priority: 2 },
    ],
    defaultField: 'requestStatus',
  });

  const { data, isPending } = useSearchKyc({
    page: table.page,
    rowsPerPage: table.rowsPerPage,
    orderBy: table.orderBy,
    order: table.order,
    // userId,
    [detectedSearch.key]: detectedSearch.value,
  });

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchKyc | undefined>[] = [
    { label: t('row'), id: 'row' },
    { label: t('full-name'), id: 'fullName' },
    { label: t('phone-number'), id: 'phone' },
    { label: t('national-code'), id: 'nationalCode' },
    { label: t('request-date'), id: 'requestDate' },
    ...(isAllRequiredState
      ? [
          { label: t('national-card-image'), id: '' },
          { label: t('commitment-image'), id: '' },
        ]
      : ([] as any)),
    { label: t('action'), id: '', align: 'center' },
  ];

  // =============== TABs =============== //
  const tabs = [
    { label: t('new-request'), content: <></> },
    { label: t('national-card-pending-approval'), content: <></> },
    { label: t('commitment-pending-approval'), content: <></> },
    { label: t('all-requests'), content: <></> },
  ];
  const handleChange: TabsOwnProps['onChange'] = (event, newValue) => {
    setValue(newValue);
  };

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Typography variant="h4">{t('level-2-authentication-requests')}</Typography>
      {/* info box */}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard
            icon={<AlarmClock color="#71717A" size={34} strokeWidth={1.5} />}
            title={t('awaiting-review')}
            text={`60 ${t('request')}`}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard
            icon={<BellDot color="#71717A" size={34} strokeWidth={1.5} />}
            title={t('card-pending')}
            text={`60 ${t('request')}`}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard
            icon={<SquareUser color="#71717A" size={34} strokeWidth={1.5} />}
            title={t('card-verified-commitment-pending')}
            text={`60 ${t('request')}`}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard
            icon={<BadgeCheck color="#71717A" size={34} strokeWidth={1.5} />}
            title={t('completed')}
            text={`60 ${t('request')}`}
          />
        </Grid>
      </Grid>
      {/* tabs */}
      <Box>
        <Tabs
          value={value}
          onChange={handleChange}
          variant={isMobile ? 'scrollable' : 'fullWidth'}
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label="scrollable tabs"
          sx={{
            direction: 'ltr',
            '.MuiTabs-scrollButtons.Mui-disabled': {
              opacity: 0.3,
            },
            borderBottom: 0.5,
            borderColor: ({ palette }) => palette.action.disabled,
            marginBottom: 3,
          }}
        >
          {tabs.map((item, index) => (
            <Tab
              key={index}
              label={item.label}
              sx={{ fontFamily: 'inherit' }}
              {...a11yProps(index)}
            />
          ))}
        </Tabs>
        {tabs[value].content}
      </Box>
      {/* content section */}
      <Paper
        // TODO: need to apply "ss02" class dynamically due to cover font family changes
        className="ss02"
      >
        {/* table search */}
        <Form methods={methods}>
          <SearchForm allRequests={isAllRequiredState} />
        </Form>
        {/* table */}
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={MOCK_DATA.rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />
            <TableBody>
              {MOCK_DATA.rows.map((row, index) => (
                <SearchKycTableRow
                  rowNumber={table.page * table.rowsPerPage + index + 1}
                  key={row.id}
                  row={row}
                  {...(isAllRequiredState && {
                    nationalCardStatus: row.requestStatus,
                    commitmentStatus: row.requestStatus,
                  })}
                />
              ))}
            </TableBody>
          </Table>
        </Scrollbar>
        {/* table pagination */}
        <TablePaginationCustom
          page={table.page}
          count={MOCK_DATA.rows.length}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
    </Stack>
  );
};

export default KYC;
