type EmploymentPeriod = {
  start: string;
  end: string | null;
};

function monthIndex(value: string) {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

/** Count completed professional months, excluding training and employment gaps. */
export function experienceLabel(
  periods: readonly EmploymentPeriod[],
  asOf = new Date(),
) {
  const currentMonth = asOf.getFullYear() * 12 + asOf.getMonth();
  const months = periods.reduce((total, period) => {
    const end = period.end ? monthIndex(period.end) + 1 : currentMonth;
    return (
      total +
      Math.max(0, Math.min(end, currentMonth) - monthIndex(period.start))
    );
  }, 0);
  if (months < 12) {
    return months
      ? `${months} ${months === 1 ? "month" : "months"}`
      : "Less than a year";
  }
  const years = Math.floor(months / 12);
  return `${years}+ ${years === 1 ? "year" : "years"}`;
}
