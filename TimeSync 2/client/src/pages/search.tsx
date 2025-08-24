import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import EventCard from "@/components/event-card";
import EventModal from "@/components/event-modal";
import BottomNavigation from "@/components/bottom-navigation";
import { format } from "date-fns";

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);

  // Fetch all events for search (future events only)
  const { data: allEvents = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/events/search", searchQuery],
    enabled: searchQuery.length >= 2, // Only search when at least 2 characters
  });

  // Fetch calendar accounts for the event modal
  const { data: calendarAccounts = [] } = useQuery<any[]>({
    queryKey: ["/api/calendar-accounts"],
  });

  // Filter events based on search query
  const filteredEvents = allEvents.filter(event => 
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white px-4 py-3 flex items-center space-x-3 shadow-md">
        <Search className="w-6 h-6" />
        <h1 className="text-xl font-medium">Search Events</h1>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder="Search events by title, description, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full"
            data-testid="input-search-events"
          />
        </div>
        {searchQuery.length > 0 && searchQuery.length < 2 && (
          <p className="text-sm text-gray-500 mt-2">
            Type at least 2 characters to search
          </p>
        )}
      </div>

      {/* Search Results */}
      <div className="p-4 pb-20">
        {searchQuery.length < 2 ? (
          <div className="text-center py-8">
            <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">Search Your Events</h3>
            <p className="text-gray-500" data-testid="text-search-prompt">
              Enter at least 2 characters to find your upcoming events
            </p>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No Results Found</h3>
            <p className="text-gray-500" data-testid="text-no-search-results">
              No events match your search for "{searchQuery}"
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-800 mb-3" data-testid="text-search-results">
              Found {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
            </h3>
            
            {/* Group results by date */}
            {Object.entries(
              filteredEvents.reduce((acc: any, event: any) => {
                const date = format(new Date(event.startTime), "yyyy-MM-dd");
                if (!acc[date]) {
                  acc[date] = [];
                }
                acc[date].push(event);
                return acc;
              }, {})
            )
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([date, dayEvents]: [string, any]) => (
                <div key={date}>
                  <h4 className="text-md font-medium text-gray-700 mb-2" data-testid={`text-search-date-${date}`}>
                    {format(new Date(date), "EEEE, MMMM d, yyyy")}
                  </h4>
                  <div className="space-y-3 mb-4">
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
              ))
            }
          </div>
        )}
      </div>

      <BottomNavigation activeTab="search" />

      {/* Event Edit Modal */}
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