import { Bell, BellOff, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useEventReminders } from "@/hooks/useEventReminders";
import { format, differenceInMinutes } from "date-fns";

export default function ReminderStatus() {
  const { isReminderActive, upcomingEvents } = useEventReminders();

  if (!isReminderActive) {
    return (
      <Card className="mb-4 bg-gray-50">
        <CardContent className="p-3">
          <div className="flex items-center space-x-2 text-gray-500">
            <BellOff className="w-4 h-4" />
            <span className="text-sm">No events scheduled for today</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-4 bg-blue-50 border-blue-200">
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">
              Reminders Active
            </span>
          </div>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            {upcomingEvents.length} upcoming
          </Badge>
        </div>
        
        {upcomingEvents.slice(0, 2).map((event) => {
          const minutesUntil = differenceInMinutes(new Date(event.startTime), new Date());
          return (
            <div key={event.id} className="mt-2 flex items-center space-x-2 text-xs text-blue-700">
              <Clock className="w-3 h-3" />
              <span className="truncate">
                "{event.title}" in {minutesUntil} minutes ({format(new Date(event.startTime), 'h:mm a')})
              </span>
            </div>
          );
        })}
        
        {upcomingEvents.length > 2 && (
          <div className="mt-1 text-xs text-blue-600">
            +{upcomingEvents.length - 2} more events today
          </div>
        )}
      </CardContent>
    </Card>
  );
}