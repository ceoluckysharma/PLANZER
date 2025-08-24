import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Plus, Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EventCard from "@/components/event-card";
import EventModal from "@/components/event-modal";
import BottomNavigation from "@/components/bottom-navigation";
import ReminderStatus from "@/components/reminder-status";
import { useEventReminders } from "@/hooks/useEventReminders";
import { format, addDays, startOfWeek, endOfWeek } from "date-fns";

export default function AgendaPage() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);

  // Initialize event reminders
  const { isReminderActive, upcomingEvents } = useEventReminders();

  const weekStart = startOfWeek(currentWeek);
  const weekEnd = endOfWeek(currentWeek);

  const { data: events = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/events", format(weekStart, "yyyy-MM-dd"), format(weekEnd, "yyyy-MM-dd")],
  });

  // Fetch calendar accounts for the event modal
  const { data: calendarAccounts = [] } = useQuery<any[]>({
    queryKey: ["/api/calendar-accounts"],
  });

  const navigateWeek = (direction: "prev" | "next") => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() + (direction === "next" ? 7 : -7));
    setCurrentWeek(newWeek);
  };

  // Group events by date
  const eventsByDate = events.reduce((acc: any, event: any) => {
    const date = format(new Date(event.startTime), "yyyy-MM-dd");
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(event);
    return acc;
  }, {});

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <Calendar className="w-6 h-6" />
          <h1 className="text-xl font-medium">Agenda</h1>
          {/* Reminder Status Indicator */}
          <div className="flex items-center space-x-1">
            {isReminderActive ? (
              <>
                <Bell className="w-4 h-4 text-green-300" />
                <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs px-2 py-0">
                  {upcomingEvents.length} upcoming
                </Badge>
              </>
            ) : (
              <BellOff className="w-4 h-4 text-gray-300" />
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20"
          onClick={() => setIsEventModalOpen(true)}
          data-testid="button-add-event-agenda"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </header>

      {/* Week Navigation */}
      <div className="px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-gray-800" data-testid="text-current-week">
            {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d, yyyy")}
          </h2>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateWeek("prev")}
              data-testid="button-prev-week"
            >
              ‹
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateWeek("next")}
              data-testid="button-next-week"
            >
              ›
            </Button>
          </div>
        </div>
      </div>

      {/* Agenda List */}
      <div className="p-4 pb-20">
        {/* Reminder Status */}
        <ReminderStatus />
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : Object.keys(eventsByDate).length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500" data-testid="text-no-events">
              No events scheduled for this week
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(eventsByDate)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([date, dayEvents]: [string, any]) => (
                <div key={date}>
                  <h3 className="text-lg font-medium text-gray-800 mb-3" data-testid={`text-date-${date}`}>
                    {format(new Date(date), "EEEE, MMMM d")}
                  </h3>
                  <div className="space-y-3">
                    {dayEvents.map((event: any) => (
                      <EventCard 
                        key={event.id} 
                        event={event} 
                        onEdit={(event) => {
                          setEditingEvent(event);
                          setIsEventModalOpen(true);
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      <BottomNavigation activeTab="agenda" />

      {/* Event Creation/Edit Modal */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setEditingEvent(null);
        }}
        calendarAccounts={calendarAccounts}
        event={editingEvent}
      />
    </div>
  );
}
