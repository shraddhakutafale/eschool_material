export function generateFinancialYears(startYear: number = 2022): string[] {
  const financialYears: string[] = [];
  const currentYear = new Date().getFullYear();

  for (let year = startYear; year <= currentYear; year++) {
    financialYears.push(`${year}-${year + 1}`);
  }

  return financialYears;
}
