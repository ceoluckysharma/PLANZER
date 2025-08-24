import { format, parseISO, isValid, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addDays, subDays, addWeeks, subWeeks, addMonths, subMonths } from "date-fns";

export interface DateRange {
  start: Date;
  end: Date;
}

export class DateUtils {
  static formatDisplayDate(date: Date | string): string {
    const d = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(d)) return "";
    return format(d, "MMMM yyyy");
  }

  static formatEventTime(startTime: Date | string, endTime: Date | string): string {
    const start = typeof startTime === "string" ? parseISO(startTime) : startTime;
    const end = typeof endTime === "string" ? parseISO(endTime) : endTime;
    
    if (!isValid(start) || !isValid(end)) return "";
    
    return `${format(start, "h:mm a")} - ${format(end, "h:mm a")}`;
  }

  static formatEventDate(date: Date | string): string {
    const d = typeof date === "string" ? parseISO(date) : date;
    if (!isValid(d)) return "";
    return format(d, "EEEE, MMMM d, yyyy");
  }

  static getWeekRange(date: Date): DateRange {
    return {
      start: startOfWeek(date),
      end: endOfWeek(date),
    };
  }

  static getMonthRange(date: Date): DateRange {
    return {
      start: startOfMonth(date),
      end: endOfMonth(date),
    };
  }

  static navigateDate(currentDate: Date, direction: "prev" | "next", unit: "day" | "week" | "month"): Date {
    const amount = direction === "next" ? 1 : -1;
    
    switch (unit) {
      case "day":
        return direction === "next" ? addDays(currentDate, 1) : subDays(currentDate, 1);
      case "week":
        return direction === "next" ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1);
      case "month":
        return direction === "next" ? addMonths(currentDate, 1) : subMonths(currentDate, 1);
      default:
        return currentDate;
    }
  }

  static isSameDay(date1: Date | string, date2: Date | string): boolean {
    const d1 = typeof date1 === "string" ? parseISO(date1) : date1;
    const d2 = typeof date2 === "string" ? parseISO(date2) : date2;
    
    if (!isValid(d1) || !isValid(d2)) return false;
    
    return format(d1, "yyyy-MM-dd") === format(d2, "yyyy-MM-dd");
  }

  static isToday(date: Date | string): boolean {
    return this.isSameDay(date, new Date());
  }

  static parseApiDate(dateString: string): Date {
    const parsed = parseISO(dateString);
    return isValid(parsed) ? parsed : new Date();
  }

  static formatApiDate(date: Date): string {
    return format(date, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
  }

  static getTimeZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  static createDateTimeString(date: string, time: string): string {
    return `${date}T${time}:00`;
  }

  static extractDateAndTime(dateTime: Date | string): { date: string; time: string } {
    const d = typeof dateTime === "string" ? parseISO(dateTime) : dateTime;
    
    if (!isValid(d)) {
      return { date: format(new Date(), "yyyy-MM-dd"), time: "09:00" };
    }
    
    return {
      date: format(d, "yyyy-MM-dd"),
      time: format(d, "HH:mm"),
    };
  }
}
