export const BIBLE_COM_VDC_VERSION_ID = 191;
export const BIBLE_COM_VDC_CODE = 'VDC';

const USFM_BOOK_CODE_PATTERN = /^[A-Z0-9]{3}$/;

export function buildBibleComUrl(bookCode: string, chapter: number): string | null {
  const normalizedCode = bookCode.trim().toUpperCase();
  if (!USFM_BOOK_CODE_PATTERN.test(normalizedCode)) {
    return null;
  }

  if (!Number.isInteger(chapter) || chapter <= 0) {
    return null;
  }

  return `https://www.bible.com/bible/${BIBLE_COM_VDC_VERSION_ID}/${normalizedCode}.${chapter}.${BIBLE_COM_VDC_CODE}`;
}
