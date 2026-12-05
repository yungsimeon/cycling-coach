export function targetWatts(ftp: number, pctFtp: number): number {
  return Math.round(Math.max(0, ftp * (pctFtp / 100)));
}
