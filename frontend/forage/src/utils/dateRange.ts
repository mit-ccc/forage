/******************************************
 *
 * dateRange
 * - Date range presets, parsing, and formatting helpers.
 *
 ******************************************/

/**************************************************************
 *
 * Date Range
 * - Standardizes date range used in search and settings
 *
 ***************************************************************/

export type DateRange = [Date | null, Date | null] | null;

export enum DATE_PRESET {
  all_time = "all_time",
  two_years = "two_years",
  one_year = "one_year",
  six_months = "six_months",
  custom = "custom",
}

/**
 *
 */
export class CustomDateRange {
  start: Date | null;
  end: Date | null;

  constructor(range: [Date | string | null, Date | string | null] | null) {
    const normalized = range ?? [null, null];
    this.start = null;
    this.end = null;
    this.setStart(normalized[0]);
    this.setEnd(normalized[1]);
  }

  static empty() {
    return null;
  }

  static today() {
    const next = new Date();
    next.setHours(0, 0, 0, 0);
    return next;
  }

  static fromPreset(preset: DATE_PRESET) {
    const today = this.today();

    switch (preset) {
      case DATE_PRESET.two_years:
        return new CustomDateRange([this.addYears(today, -2), today]);
      case DATE_PRESET.one_year:
        return new CustomDateRange([this.addYears(today, -1), today]);
      case DATE_PRESET.six_months:
        return new CustomDateRange([this.addMonths(today, -6), today]);
      case DATE_PRESET.all_time:
      default:
        return new CustomDateRange(null);
    }
  }

  toTuple(): DateRange {
    return [this.start, this.end];
  }

  matches(other: CustomDateRange) {
    return (
      this.normalize(this.start) === this.normalize(other.start) &&
      this.normalize(this.end) === this.normalize(other.end)
    );
  }

  setStart(date: Date | string | null) {
    if (!date) this.start = null;
    else if (date instanceof Date) this.start = date;
    else {
      this.start = CustomDateRange.parseInput(date);
    }
  }

  setEnd(date: Date | string | null) {
    if (!date) this.end = null;
    else if (date instanceof Date) this.end = date;
    else {
      this.end = CustomDateRange.parseInput(date);
    }
  }

  /**
   * Returns the preset this range matches (if any)
   */
  get matchingDatePreset(): DATE_PRESET | null {
    if (!this.start && !this.end) return DATE_PRESET.all_time;

    if (this.matches(CustomDateRange.fromPreset(DATE_PRESET.two_years)))
      return DATE_PRESET.two_years;

    if (this.matches(CustomDateRange.fromPreset(DATE_PRESET.one_year))) return DATE_PRESET.one_year;

    if (this.matches(CustomDateRange.fromPreset(DATE_PRESET.six_months)))
      return DATE_PRESET.six_months;

    if (this.start && this.end) return DATE_PRESET.custom;

    return null;
  }

  get startDateForInput(): string | null {
    return CustomDateRange.formatForInput(this.start);
  }

  get endDateForInput(): string | null {
    return CustomDateRange.formatForInput(this.end);
  }

  static formatForInput(date: Date | null): string | null {
    if (!date) return null;
    try {
      const d = date instanceof Date ? date : new Date(date);
      if (isNaN(d.getTime())) return date.toString();
      return d.toISOString().split("T")[0];
    } catch {
      return date.toString();
    }
  }

  static parseInput(dateString: string) {
    if (!dateString) return null;
    return new Date(dateString);
  }

  private normalize(date: Date | null) {
    return date ? CustomDateRange.formatForInput(date) : "";
  }

  private static addYears(date: Date, years: number) {
    const next = new Date(date);
    next.setFullYear(next.getFullYear() + years);
    return next;
  }

  private static addMonths(date: Date, months: number) {
    const next = new Date(date);
    next.setMonth(next.getMonth() + months);
    return next;
  }
}
