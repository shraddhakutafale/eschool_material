export function generateMonthYears(startYear: number = 2022): string[] {
  const monthYears: string[] = [];
  const currentDate = new Date();
  const endYear = currentDate.getFullYear();
  const endMonth = currentDate.getMonth(); // 0-indexed (Jan = 0)

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  for (let year = startYear; year <= endYear; year++) {
    const startMonth = (year === startYear) ? 0 : 0;
    const finalMonth = (year === endYear) ? endMonth : 11;

    for (let month = startMonth; month <= finalMonth; month++) {
      monthYears.push(`${monthNames[month]}-${year}`);
    }
  }

  return monthYears;
}
