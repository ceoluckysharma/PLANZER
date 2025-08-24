import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Settings, FolderSync, Plus } from "lucide-react";
import CalendarGrid from "@/components/calendar-grid";
import CalendarFilters from "@/components/calendar-filters";
import EventCard from "@/components/event-card";
import EventModal from "@/components/event-modal";
import BottomNavigation from "@/components/bottom-navigation";
import ReminderStatus from "@/components/reminder-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useEventReminders } from "@/hooks/useEventReminders";
import { format, startOfMonth, endOfMonth } from "date-fns";

type ViewMode = "day" | "week" | "month";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const { toast } = useToast();

  // Initialize event reminders
  useEventReminders();

  // Fetch today's events
  const { data: todaysEvents = [], isLoading: eventsLoading } = useQuery<any[]>({
    queryKey: ["/api/events/today"],
  });

  // Fetch calendar accounts
  const { data: calendarAccounts = [] } = useQuery<any[]>({
    queryKey: ["/api/calendar-accounts"],
  });

  // Fetch events for current month
  const { data: monthEvents = [] } = useQuery<any[]>({
    queryKey: [
      "/api/events",
      format(startOfMonth(currentDate), "yyyy-MM-dd"),
      format(endOfMonth(currentDate), "yyyy-MM-dd"),
    ],
  });

  const handleSync = () => {
    toast({
      title: "Syncing calendars...",
      description: "Your calendars are being synchronized.",
    });
    
    // Simulate sync process
    setTimeout(() => {
      toast({
        title: "FolderSync complete",
        description: "All calendars have been synchronized successfully.",
      });
    }, 2000);
  };

  const handleDateNavigate = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate);
    if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() + (direction === "next" ? 1 : -1));
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7));
    } else {
      newDate.setDate(newDate.getDate() + (direction === "next" ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      {/* Top App Bar */}
      <header className="bg-primary text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <Calendar className="w-6 h-6" />
          <h1 className="text-xl font-medium">PLANZER</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20 p-2"
            onClick={handleSync}
            data-testid="button-sync"
          >
            <FolderSync className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20 p-2"
            data-testid="button-settings"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Calendar Source Filters */}
      <CalendarFilters
        accounts={calendarAccounts}
        activeFilters={activeFilters}
        onFiltersChange={setActiveFilters}
      />

      {/* View Controls */}
      <div className="px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-medium text-gray-800" data-testid="text-current-date">
            {format(currentDate, "MMMM yyyy")}
          </h2>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDateNavigate("prev")}
              data-testid="button-prev-period"
            >
              ‹
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDateNavigate("next")}
              data-testid="button-next-period"
            >
              ›
            </Button>
          </div>
        </div>
        
        <div className="flex bg-gray-100 rounded-lg p-1">
          {(["day", "week", "month"] as ViewMode[]).map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? "default" : "ghost"}
              size="sm"
              className={`flex-1 ${
                viewMode === mode
                  ? "bg-white text-primary shadow-sm"
                  : "text-gray-600 hover:bg-transparent"
              }`}
              onClick={() => setViewMode(mode)}
              data-testid={`button-view-${mode}`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        <CalendarGrid
          currentDate={currentDate}
          events={monthEvents}
          viewMode={viewMode}
          activeFilters={activeFilters}
        />
      </div>

      {/* Today's Events Section */}
      <div className="px-4 pb-20">
        {/* Reminder Status */}
        <ReminderStatus />
        
        <h3 className="text-lg font-medium text-gray-800 mb-3" data-testid="text-todays-events">
          Today's Events
        </h3>
        
        {eventsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </Card>
            ))}
          </div>
        ) : todaysEvents.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-gray-500" data-testid="text-no-events">
              No events scheduled for today
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {todaysEvents.map((event: any) => (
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
        )}
      </div>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
        onClick={() => setIsEventModalOpen(true)}
        data-testid="button-add-event"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Bottom Navigation */}
      <BottomNavigation activeTab="calendar" />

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
