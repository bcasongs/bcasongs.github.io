import { describe, it, expect } from 'vitest';
import { buildBibleComUrl } from './bibleReference';
import plan2027 from '../../public/data/reading-plans/2027.json';

describe('bibleReference', () => {
  describe('buildBibleComUrl', () => {
    it('builds valid Bible.com VDC URLs directly from USFM bookCode and starting chapter', () => {
      expect(buildBibleComUrl('REV', 1)).toBe('https://www.bible.com/bible/191/REV.1.VDC');
      expect(buildBibleComUrl('act', 15)).toBe('https://www.bible.com/bible/191/ACT.15.VDC');
      expect(buildBibleComUrl('1CO', 10)).toBe('https://www.bible.com/bible/191/1CO.10.VDC');
      expect(buildBibleComUrl('PSA', 119)).toBe('https://www.bible.com/bible/191/PSA.119.VDC');
    });

    it('returns null for invalid bookCode or non-positive / non-integer chapter', () => {
      expect(buildBibleComUrl('', 1)).toBeNull();
      expect(buildBibleComUrl('INVALID', 1)).toBeNull();
      expect(buildBibleComUrl('REV', 0)).toBeNull();
      expect(buildBibleComUrl('REV', -2)).toBeNull();
      expect(buildBibleComUrl('REV', 1.5)).toBeNull();
    });
  });

  describe('2027 reading plan data integrity', () => {
    it('contains days 1..365 with structured { label, bookCode, chapter } and full book names', () => {
      expect(plan2027.year).toBe(2027);
      expect(plan2027.title).toBe('Căliți și testați în credință');
      expect(plan2027.days).toHaveLength(365);

      plan2027.days.forEach((entry, index) => {
        expect(entry.day).toBe(index + 1);
        expect(Array.isArray(entry.references)).toBe(true);
        expect(entry.references.length).toBeGreaterThanOrEqual(1);

        for (const ref of entry.references) {
          expect(ref.label.length).toBeGreaterThan(0);
          // Ensure no abbreviated book names with trailing periods like "Apoc." or "1 Cor."
          expect(ref.label).not.toMatch(/^[1-3]?\s*[A-Za-zĂÂÎȘȚăâîșț]+\.\s/);
          expect(ref.bookCode).toMatch(/^[A-Z0-9]{3}$/);
          expect(Number.isInteger(ref.chapter) && ref.chapter >= 1).toBe(true);

          const url = buildBibleComUrl(ref.bookCode, ref.chapter);
          expect(url, `Failed to build URL for day ${entry.day}: ${ref.label}`).toMatch(
            /^https:\/\/www\.bible\.com\/bible\/191\/[A-Z0-9]{3}\.\d+\.VDC$/
          );
        }
      });
    });
  });
});
