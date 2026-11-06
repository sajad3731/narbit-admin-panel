// Semantic Versioning 2.0.0 — the inclusive app-version bounds (spec §4.1, V-28).

const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export const isSemver = (value: string) => SEMVER.test(value);

const compareIdentifiers = (a: string, b: string) => {
  const aNum = /^\d+$/.test(a);
  const bNum = /^\d+$/.test(b);
  if (aNum && bNum) return Math.sign(Number(a) - Number(b));
  if (aNum) return -1;
  if (bNum) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
};

/**
 * Precedence per semver §11: core numbers, then a pre-release ranks below its
 * release; build metadata is ignored. Returns null if either side is invalid.
 */
export function compareSemver(a: string, b: string): -1 | 0 | 1 | null {
  const ma = SEMVER.exec(a);
  const mb = SEMVER.exec(b);
  if (!ma || !mb) return null;

  for (let i = 1; i <= 3; i += 1) {
    const diff = Math.sign(Number(ma[i]) - Number(mb[i]));
    if (diff) return diff as -1 | 1;
  }

  const pa = ma[4];
  const pb = mb[4];
  if (!pa && !pb) return 0;
  if (!pa) return 1;
  if (!pb) return -1;

  const ia = pa.split('.');
  const ib = pb.split('.');
  for (let i = 0; i < Math.max(ia.length, ib.length); i += 1) {
    if (ia[i] === undefined) return -1;
    if (ib[i] === undefined) return 1;
    const diff = compareIdentifiers(ia[i], ib[i]);
    if (diff) return diff as -1 | 1;
  }
  return 0;
}
