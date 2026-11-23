import { cmToFtIn, ftInToCm, kgToLb, lbToKg, localDay, num } from '../units';

describe('units', () => {
  it('converts height both ways', () => {
    expect(ftInToCm(5, 6)).toBe(168);
    expect(ftInToCm(6, 0)).toBe(183);
    expect(cmToFtIn(168)).toEqual({ ft: 5, inch: 6 });
    expect(cmToFtIn(183)).toEqual({ ft: 6, inch: 0 });
  });
  it('converts weight both ways, kg to one decimal', () => {
    expect(lbToKg(176)).toBe(79.8);
    expect(kgToLb(79.8)).toBe(176);
    expect(lbToKg(0)).toBe(0);
  });
  it('parses typed numbers, including comma decimals', () => {
    expect(num('72.5')).toBe(72.5);
    expect(num(' 72,5 ')).toBe(72.5);
    expect(num('')).toBeNaN();
    expect(num('-5')).toBeNaN();
    expect(num('1e3')).toBeNaN();
    expect(num('abc')).toBeNaN();
  });
  it('formats the local day as YYYY-MM-DD', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(localDay(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
  });
});
