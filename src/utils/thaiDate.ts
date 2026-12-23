const THAI_MONTH_MAP: Record<string, number> = {
  'ม.ค.': 0,
  'ก.พ.': 1,
  'มี.ค.': 2,
  'เม.ย.': 3,
  'พ.ค.': 4,
  'มิ.ย.': 5,
  'ก.ค.': 6,
  'ส.ค.': 7,
  'ก.ย.': 8,
  'ต.ค.': 9,
  'พ.ย.': 10,
  'ธ.ค.': 11,
};

/**
 * Parses Thai short date strings like "17 มี.ค. 2027" into a Date instance.
 */
export function parseThaiShortDate(dateStr: string): Date {
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length < 3) return new Date(0);

  const day = parseInt(parts[0], 10);
  const monthIdx = THAI_MONTH_MAP[parts[1]] ?? 0;
  const rawYear = parseInt(parts[2], 10);
  // Handle Buddhist Era (e.g. 2570) if ever passed
  const year = rawYear > 2400 ? rawYear - 543 : rawYear;

  if (Number.isNaN(day) || Number.isNaN(year)) return new Date(0);
  return new Date(year, monthIdx, day);
}
