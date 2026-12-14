// YAML turns both a calendar day and a midnight instant into Date. Preserve
// the distinction from the original field so a date-only post never moves.
const clocks = new Map<string, Intl.DateTimeFormat>();
export function calendarParts(date: Date, timeZone: string, dateOnly = false) {
  const zone = dateOnly ? 'UTC' : timeZone;
  let clock = clocks.get(zone);
  if (!clock) {
    clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    clocks.set(zone, clock);
  }
  const fields = Object.fromEntries(clock.formatToParts(date).map(({ type, value }) => [type, value]));
  return {
    year: fields.year.padStart(4, '0'),
    month: fields.month,
    day: fields.day,
    hour: fields.hour,
    minute: fields.minute,
    second: fields.second,
  };
}

export function calendarDay(date: Date, timeZone: string, dateOnly = false) {
  const { year, month, day } = calendarParts(date, timeZone, dateOnly);
  return [year, month, day].join('-');
}
