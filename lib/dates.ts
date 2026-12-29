// Fixed "today" for everyone to use - Monday 11 January 2027
export const TODAY = "2027-01-11";

export function getToday(): Date {
  return new Date(TODAY);
}

export function dateToISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function isWorkday(date: Date): boolean {
  const dayOfWeek = date.getDay();
  // 0 = Sunday, 6 = Saturday
  return dayOfWeek !== 0 && dayOfWeek !== 6;
}

export function addWorkingDays(startDate: Date, days: number): Date {
  const date = new Date(startDate);
  let daysAdded = 0;

  while (daysAdded < days) {
    date.setDate(date.getDate() + 1);
    if (isWorkday(date)) {
      daysAdded++;
    }
  }

  return date;
}

export function getDueDate(receivedOn: string, targetWorkingDays: number): string {
  const received = new Date(receivedOn);
  // Day 1 is the first working day after received
  const dayAfterReceived = new Date(received);
  dayAfterReceived.setDate(dayAfterReceived.getDate() + 1);

  // Find first working day
  while (!isWorkday(dayAfterReceived)) {
    dayAfterReceived.setDate(dayAfterReceived.getDate() + 1);
  }

  // Add remaining working days
  const dueDate = addWorkingDays(dayAfterReceived, targetWorkingDays - 1);
  return dateToISO(dueDate);
}

export function isLate(dueDate: string, currentStage: string): boolean {
  if (currentStage === "DELIVERED") return false;
  const today = getToday();
  const due = new Date(dueDate);
  return today > due;
}

export function isAtRisk(dueDate: string, currentStage: string): boolean {
  if (currentStage === "DELIVERED") return false;
  const today = getToday();
  const due = new Date(dueDate);

  // Add 2 working days to today
  const riskDate = addWorkingDays(today, 2);
  return due <= riskDate && due >= today;
}

export function getWorkingDaysDifference(fromDate: string, toDate: string): number {
  let date = new Date(fromDate);
  const targetDate = new Date(toDate);
  let days = 0;

  while (date < targetDate) {
    if (isWorkday(date)) {
      days++;
    }
    date.setDate(date.getDate() + 1);
  }

  return days;
}
