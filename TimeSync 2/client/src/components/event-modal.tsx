import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  calendarAccounts: any[];
  event?: any;
}

export default function EventModal({ isOpen, onClose, calendarAccounts, event }: EventModalProps) {
  const [formData, setFormData] = useState({
    title: event?.title || "",
    description: event?.description || "",
    location: event?.location || "",
    startDate: event ? format(new Date(event.startTime), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
    startTime: event ? format(new Date(event.startTime), "HH:mm") : "09:00",
    endDate: event ? format(new Date(event.endTime), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
    endTime: event ? format(new Date(event.endTime), "HH:mm") : "10:00",
    calendarAccountId: event?.calendarAccountId || "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const startDateTime = new Date(`${eventData.startDate}T${eventData.startTime}`);
      const endDateTime = new Date(`${eventData.endDate}T${eventData.endTime}`);

      return await apiRequest("POST", "/api/events", {
        title: eventData.title,
        description: eventData.description,
        location: eventData.location,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        calendarAccountId: eventData.calendarAccountId,
      });
    },
    onSuccess: () => {
      // Invalidate all event-related queries including specific date ranges
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/events"
      });
      onClose();
      resetForm();
      toast({
        title: "Event created",
        description: "Your event has been successfully created.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to create event",
        description: "There was an error creating your event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const startDateTime = new Date(`${eventData.startDate}T${eventData.startTime}`);
      const endDateTime = new Date(`${eventData.endDate}T${eventData.endTime}`);

      return await apiRequest("PATCH", `/api/events/${event.id}`, {
        title: eventData.title,
        description: eventData.description,
        location: eventData.location,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        calendarAccountId: eventData.calendarAccountId,
      });
    },
    onSuccess: () => {
      // Invalidate all event-related queries including specific date ranges  
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/events"
      });
      onClose();
      toast({
        title: "Event updated",
        description: "Your event has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to update event",
        description: "There was an error updating your event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      location: "",
      startDate: format(new Date(), "yyyy-MM-dd"),
      startTime: "09:00",
      endDate: format(new Date(), "yyyy-MM-dd"),
      endTime: "10:00",
      calendarAccountId: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.calendarAccountId) {
      toast({
        title: "Missing information",
        description: "Please fill in the required fields (title and calendar).",
        variant: "destructive",
      });
      return;
    }

    if (event) {
      updateEventMutation.mutate(formData);
    } else {
      createEventMutation.mutate(formData);
    }
  };

  const handleClose = () => {
    onClose();
    if (!event) resetForm();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{event ? "Edit Event" : "New Event"}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Event title"
              required
              data-testid="input-event-title"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                data-testid="input-start-date"
              />
            </div>
            <div>
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                data-testid="input-start-time"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                data-testid="input-end-date"
              />
            </div>
            <div>
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                data-testid="input-end-time"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="calendar">Calendar *</Label>
            <Select value={formData.calendarAccountId} onValueChange={(value) => setFormData({ ...formData, calendarAccountId: value })}>
              <SelectTrigger data-testid="select-calendar">
                <SelectValue placeholder="Select a calendar" />
              </SelectTrigger>
              <SelectContent>
                {calendarAccounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.provider.charAt(0).toUpperCase() + account.provider.slice(1)} - {account.accountEmail}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Add location"
              data-testid="input-location"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Add description"
              rows={3}
              data-testid="textarea-description"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              data-testid="button-cancel-event"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={createEventMutation.isPending || updateEventMutation.isPending}
              data-testid="button-save-event"
            >
              {createEventMutation.isPending || updateEventMutation.isPending
                ? "Saving..."
                : event
                ? "Update Event"
                : "Save Event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
