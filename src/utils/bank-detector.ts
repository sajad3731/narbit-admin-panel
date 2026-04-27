export const BANK_LOGOS = {
  'eghtesad-novin': 'src/assets/banks-logo/Eghtesad Novin.svg',
  //   melli: '/banks/melli.svg',
  //   mellat: '/banks/mellat.svg',
  //   saderat: '/banks/saderat.svg',
  //   tejarat: '/banks/tejarat.svg',
  //   sepah: '/banks/sepah.svg',
  //   parsian: '/banks/parsian.svg',
  //   pasargad: '/banks/pasargad.svg',
  //   saman: '/banks/saman.svg',
} as const;

export function detectBank(cardNumber: string): string | null {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length < 6) return null;

  const bin = cleaned.substring(0, 6);

  // BIN codes
  const bankBins: Record<string, string> = {
    '603799': 'melli',
    '610433': 'mellat',
    '603770': 'saderat',
    '627353': 'tejarat',
    '589210': 'sepah',
    '622106': 'parsian',
    '621986': 'saman',
    '627961': 'sanat',
    '606373': 'mehr',
    '639607': 'eghtesad',
    '627488': 'karafarin',
    '502908': 'tosee',
    '627648': 'tosee-saderat',
    '207177': 'tosee-taavon',
    '628023': 'maskan',
    '627760': 'post',
    '639370': 'mehr-eghtesad',
    '504862': 'shahr',
    '636214': 'ayandeh',
    '505785': 'tosee-taavon',
    '636949': 'hekmat',
    '627381': 'ansar',
    '627593': 'iran-zamin',
    '639347': 'pasargad',
    '639346': 'sina',
    '636795': 'markazi',
    '627412': 'eghtesad-novin',
    '639599': 'ghavamin',
    '627884': 'parsian',
  };

  return bankBins[bin] || null;
}
