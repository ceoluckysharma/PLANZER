import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function useCalendar() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch calendar accounts
  const {
    data: accounts = [],
    isLoading: accountsLoading,
    error: accountsError,
  } = useQuery({
    queryKey: ["/api/calendar-accounts"],
  });

  // Fetch events
  const useEvents = (startDate?: string, endDate?: string, calendarId?: string) => {
    return useQuery({
      queryKey: ["/api/events", startDate, endDate, calendarId],
      enabled: !!(startDate && endDate),
    });
  };

  // Create event mutation
  const createEvent = useMutation({
    mutationFn: async (eventData: any) => {
      return await apiRequest("POST", "/api/events", eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event created",
        description: "Your event has been successfully created.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update event mutation
  const updateEvent = useMutation({
    mutationFn: async ({ id, ...eventData }: any) => {
      return await apiRequest("PATCH", `/api/events/${id}`, eventData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event updated",
        description: "Your event has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete event mutation
  const deleteEvent = useMutation({
    mutationFn: async (eventId: string) => {
      return await apiRequest("DELETE", `/api/events/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Event deleted",
        description: "Your event has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete event. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Sync calendar mutation
  const syncCalendar = useMutation({
    mutationFn: async (accountId: string) => {
      return await apiRequest("POST", `/api/google/sync/${accountId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      toast({
        title: "Sync complete",
        description: "Calendar has been synchronized successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Sync failed",
        description: "Failed to synchronize calendar. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    accounts,
    accountsLoading,
    accountsError,
    useEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    syncCalendar,
  };
}
