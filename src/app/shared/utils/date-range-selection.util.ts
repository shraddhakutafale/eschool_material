export type DateRange = {
  fromDate: Date;
  toDate: Date;
};

export function getDateRangeFromSelection(
  input: string | Date,
  type: 'monthYear' | 'financialYear' | 'specificDate'
): DateRange | null {
  if (type === 'monthYear' && typeof input === 'string') {
    const [monthStr, yearStr] = input.split('-');
    const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(monthStr);
    const year = parseInt(yearStr, 10);

    if (month >= 0 && !isNaN(year)) {
      const fromDate = new Date(year, month, 1);
      const toDate = new Date(year, month + 1, 0); // Last day of month
      return { fromDate, toDate };
    }
  }

  if (type === 'financialYear' && typeof input === 'string') {
    const [startYearStr, endYearStr] = input.split('-');
    const startYear = parseInt(startYearStr, 10);
    const endYear = parseInt(endYearStr, 10);

    if (!isNaN(startYear) && !isNaN(endYear)) {
      const fromDate = new Date(startYear, 3, 1); // April 1
      const toDate = new Date(endYear, 2, 31);    // March 31
      return { fromDate, toDate };
    }
  }

  if (type === 'specificDate' && input instanceof Date) {
    const date = new Date(input);
    if (!isNaN(date.getTime())) {
      return { fromDate: date, toDate: date };
    }
  }

  return null;
}
