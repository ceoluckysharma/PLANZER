import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek } from "date-fns";
import { Button } from "@/components/ui/button";

interface CalendarGridProps {
  currentDate: Date;
  events: any[];
  viewMode: "day" | "week" | "month";
  activeFilters: string[];
}

export default function CalendarGrid({ currentDate, events, viewMode, activeFilters }: CalendarGridProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  // Group events by date
  const eventsByDate = events.reduce((acc: any, event: any) => {
    const date = format(new Date(event.startTime), "yyyy-MM-dd");
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(event);
    return acc;
  }, {});

  const getProviderColor = (provider: string) => {
    switch (provider) {
      case "google":
        return "bg-google";
      case "apple":
        return "bg-apple";
      case "outlook":
        return "bg-outlook";
      default:
        return "bg-gray-400";
    }
  };

  const handleDayClick = (date: Date) => {
    window.location.href = `/day/${format(date, "yyyy-MM-dd")}`;
  };

  return (
    <div>
      {/* Days of Week Header */}
      <div className="grid grid-cols-7 mb-2">
        {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 bg-gray-200 rounded-lg overflow-hidden">
        {calendarDays.map((day) => {
          const dateKey = format(day, "yyyy-MM-dd");
          const dayEvents = eventsByDate[dateKey] || [];
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isCurrentDay = isToday(day);
          
          // Filter events based on active filters
          const filteredEvents = activeFilters.length === 0 
            ? dayEvents 
            : dayEvents.filter((event: any) => activeFilters.includes(event.calendarAccountId));

          return (
            <Button
              key={dateKey}
              variant="ghost"
              className={`
                aspect-square bg-white p-2 flex flex-col items-start justify-start h-auto
                ${!isCurrentMonth ? "opacity-30" : ""}
                ${isCurrentDay ? "bg-primary/10 text-primary font-medium" : "text-gray-700"}
                hover:bg-gray-50
              `}
              onClick={() => handleDayClick(day)}
              data-testid={`calendar-day-${dateKey}`}
            >
              <span className="text-sm">{format(day, "d")}</span>
              <div className="flex flex-wrap gap-1 mt-1 max-w-full">
                {filteredEvents.slice(0, 3).map((event: any, index: number) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full ${getProviderColor(event.provider)} flex-shrink-0`}
                    data-testid={`event-indicator-${event.id}`}
                  />
                ))}
                {filteredEvents.length > 3 && (
                  <div className="text-xs text-gray-500">+{filteredEvents.length - 3}</div>
                )}
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
