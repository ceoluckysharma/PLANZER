import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import EventCard from "@/components/event-card";
import BottomNavigation from "@/components/bottom-navigation";
import { format, parseISO, addDays, subDays } from "date-fns";

export default function DayViewPage() {
  const params = useParams();
  const currentDate = params.date ? parseISO(params.date) : new Date();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["/api/events", format(currentDate, "yyyy-MM-dd"), format(currentDate, "yyyy-MM-dd")],
  });

  const navigateDay = (direction: "prev" | "next") => {
    const newDate = direction === "next" ? addDays(currentDate, 1) : subDays(currentDate, 1);
    window.location.href = `/day/${format(newDate, "yyyy-MM-dd")}`;
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <Calendar className="w-6 h-6" />
          <h1 className="text-xl font-medium">Day View</h1>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20"
          onClick={() => window.history.back()}
          data-testid="button-back"
        >
          Back
        </Button>
      </header>

      {/* Date Navigation */}
      <div className="px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-800" data-testid="text-current-date">
            {format(currentDate, "EEEE, MMMM d, yyyy")}
          </h2>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateDay("prev")}
              data-testid="button-prev-day"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateDay("next")}
              data-testid="button-next-day"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="p-4 pb-20">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500" data-testid="text-no-events">
              No events scheduled for this day
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((event: any) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>

      <BottomNavigation activeTab="calendar" />
    </div>
  );
}
