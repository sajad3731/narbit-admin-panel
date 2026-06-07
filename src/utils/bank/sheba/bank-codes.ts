import { BankType } from 'src/api/generated/api';

import type { BankInfo } from './types';

/**
 * Recognized Iranian banks, mirroring the backend bank metadata (names, sheba
 * codes and card prefixes are kept in sync with it). Banks not listed here are
 * intentionally unsupported: their sheba/card resolves to no bank and the caller
 * falls back to `BankType.UNKNOWN` rather than blocking the user.
 */
const banks: ReadonlyArray<BankInfo & { shebaCodes: string[] }> = [
  {
    bankType: BankType.MARKAZI,
    name: 'Central Bank of the Islamic Republic of Iran',
    persianName: 'بانک مرکزی ایران',
    shebaCodes: ['010'],
    cardPrefixes: ['636797'],
  },
  {
    bankType: BankType.SANAT_VA_MADAN,
    name: 'Bank of Industry & Mine',
    persianName: 'بانک صنعت و معدن',
    shebaCodes: ['011'],
    cardPrefixes: ['627961'],
  },
  {
    bankType: BankType.MELLAT,
    name: 'Bank Mellat',
    persianName: 'بانک ملت',
    shebaCodes: ['012'],
    cardPrefixes: ['610433', '991975'],
  },
  {
    bankType: BankType.REFAH,
    name: 'Refah K. Bank',
    persianName: 'بانک رفاه کارگران',
    shebaCodes: ['013'],
    cardPrefixes: ['589463'],
  },
  {
    bankType: BankType.MASKAN,
    name: 'Bank Maskan',
    persianName: 'بانک مسکن',
    shebaCodes: ['014'],
    cardPrefixes: ['628023'],
  },
  {
    bankType: BankType.SEPAH,
    name: 'Bank Sepah',
    persianName: 'بانک سپه',
    shebaCodes: ['015'],
    cardPrefixes: ['589210'],
  },
  {
    bankType: BankType.KESHAVARZI,
    name: 'Bank Keshavarzi Iran',
    persianName: 'بانک کشاورزی',
    shebaCodes: ['016'],
    cardPrefixes: ['603770', '639217'],
  },
  {
    bankType: BankType.MELLI,
    name: 'Bank Melli Iran',
    persianName: 'بانک ملی ایران',
    shebaCodes: ['017'],
    cardPrefixes: ['170019', '603799'],
  },
  {
    bankType: BankType.TEJARAT,
    name: 'Tejarat Bank',
    persianName: 'بانک تجارت',
    shebaCodes: ['018'],
    cardPrefixes: ['585983', '627353'],
  },
  {
    bankType: BankType.SADERAT,
    name: 'Bank Saderat Iran',
    persianName: 'بانک صادرات ایران',
    shebaCodes: ['019'],
    cardPrefixes: ['603769', '903769'],
  },
  {
    bankType: BankType.TOSEAH_SADERAT,
    name: 'Export Development Bank of Iran',
    persianName: 'بانک توسعه صادرات',
    shebaCodes: ['020'],
    cardPrefixes: ['207177', '627648'],
  },
  {
    bankType: BankType.POST,
    name: 'Post Bank Iran',
    persianName: 'پست بانک ایران',
    shebaCodes: ['021'],
    cardPrefixes: ['627760'],
  },
  {
    bankType: BankType.TOSEAH_TAAVON,
    name: "Tose'e Ta'avon Bank",
    persianName: 'بانک توسعه تعاون',
    shebaCodes: ['022'],
    cardPrefixes: ['502908'],
  },
  {
    bankType: BankType.KARAFARIN,
    name: 'Karafarin Bank',
    persianName: 'بانک کارآفرین',
    shebaCodes: ['053'],
    cardPrefixes: ['627488'],
  },
  {
    bankType: BankType.PARSIAN,
    name: 'Parsian Bank',
    persianName: 'بانک پارسیان',
    shebaCodes: ['054'],
    cardPrefixes: ['622106', '627884'],
  },
  {
    bankType: BankType.EGHTESAD_NOVIN,
    name: 'Bank Eghtesad Novin',
    persianName: 'بانک اقتصاد نوین',
    shebaCodes: ['055'],
    cardPrefixes: ['627412'],
  },
  {
    bankType: BankType.SAMAN,
    name: 'Saman Bank',
    persianName: 'بانک سامان',
    shebaCodes: ['056'],
    cardPrefixes: ['621986'],
  },
  {
    bankType: BankType.PASARGAD,
    name: 'Bank Pasargad',
    persianName: 'بانک پاسارگاد',
    shebaCodes: ['057'],
    cardPrefixes: ['502229', '639347'],
  },
  {
    bankType: BankType.SARMAYEH,
    name: 'Sarmayeh Bank',
    persianName: 'بانک سرمایه',
    shebaCodes: ['058'],
    cardPrefixes: ['639607'],
  },
  {
    bankType: BankType.SINA,
    name: 'Sina Bank',
    persianName: 'بانک سینا',
    shebaCodes: ['059'],
    cardPrefixes: ['639346'],
  },
  {
    bankType: BankType.MEHR_IRAN,
    name: 'Gharzolhasane Mehr Iran Bank',
    persianName: 'بانک قرض الحسنه مهر ایرانیان',
    shebaCodes: ['060', '090'],
    cardPrefixes: ['606373'],
  },
  {
    bankType: BankType.SHAHR,
    name: 'Shahr Bank',
    persianName: 'بانک شهر',
    shebaCodes: ['061'],
    cardPrefixes: ['502806', '504706'],
  },
  {
    bankType: BankType.AYANDEH,
    name: 'Ayandeh Bank',
    persianName: 'بانک آینده',
    shebaCodes: ['062'],
    cardPrefixes: ['636214'],
  },
  {
    bankType: BankType.GARDESHGARI,
    name: 'Tourism Bank',
    persianName: 'بانک گردشگری',
    shebaCodes: ['064'],
    cardPrefixes: ['505416', '505426'],
  },
  {
    bankType: BankType.DAY,
    name: 'Day Bank',
    persianName: 'بانک دی',
    shebaCodes: ['066'],
    cardPrefixes: ['502938'],
  },
  {
    bankType: BankType.IRANZAMIN,
    name: 'Iran Zamin Bank',
    persianName: 'بانک ایران زمین',
    shebaCodes: ['069'],
    cardPrefixes: ['505785'],
  },
  {
    bankType: BankType.RESALAT,
    name: 'Resalat Gharzolhasane Bank',
    persianName: 'بانک قرض الحسنه رسالت',
    shebaCodes: ['070'],
    cardPrefixes: ['504172'],
  },
  {
    bankType: BankType.MELAL,
    name: 'Melal Credit Institution',
    persianName: 'موسسه اعتباری ملل',
    shebaCodes: ['075'],
    cardPrefixes: ['606256'],
  },
  {
    bankType: BankType.KHAVARMIANEH,
    name: 'Middle East Bank',
    persianName: 'بانک خاورمیانه',
    shebaCodes: ['078'],
    cardPrefixes: ['585949'],
  },
  {
    bankType: BankType.NOOR,
    name: 'Noor Credit Institution',
    persianName: 'موسسه اعتباری نور',
    shebaCodes: ['080'],
    cardPrefixes: [],
  },
  {
    bankType: BankType.IRAN_VENEZUELA,
    name: 'Iran-Venezuela BiNational Bank',
    persianName: 'بانک ایران و ونزوئلا',
    shebaCodes: ['095'],
    cardPrefixes: [],
  },
];

/** Map of Iranian bank sheba (IBAN) codes to their bank information. */
export const bankCodes = new Map<string, BankInfo>(
  banks.flatMap(({ shebaCodes, ...bank }) =>
    shebaCodes.map((code): [string, BankInfo] => [code, bank])
  )
);

/** Map of 6-digit card BIN prefixes to their bank information. */
export const bankCardPrefixes = new Map<string, BankInfo>(
  banks.flatMap((bank) => bank.cardPrefixes.map((prefix): [string, BankInfo] => [prefix, bank]))
);
