import { useState } from "react";
import { format, isPast } from "date-fns";
import { MoreVertical, ChevronDown, ChevronUp, Edit, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface EventCardProps {
  event: {
    id: string;
    title: string;
    description?: string;
    location?: string;
    startTime: string;
    endTime: string;
    provider?: string;
    inviteStatus?: string;
    status?: string;
  };
  onEdit?: (event: any) => void;
}

export default function EventCard({ event, onEdit }: EventCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if event is in the past
  const isEventPast = isPast(new Date(event.endTime));

  const deleteEventMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/events/${event.id}`);
    },
    onSuccess: () => {
      // Invalidate all event-related queries
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "/api/events"
      });
      toast({
        title: "Event deleted",
        description: "Your event has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to delete event",
        description: "There was an error deleting your event. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getProviderColor = (provider?: string) => {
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

  const getProviderName = (provider?: string) => {
    switch (provider) {
      case "google":
        return "Google";
      case "apple":
        return "Apple";
      case "outlook":
        return "Outlook";
      default:
        return "Calendar";
    }
  };

  const getInviteStatusBadge = (status?: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-orange-100 text-orange-700">Pending Invite</Badge>;
      case "accepted":
        return <Badge variant="outline" className="bg-green-100 text-green-700">Accepted</Badge>;
      case "declined":
        return <Badge variant="outline" className="bg-red-100 text-red-700">Declined</Badge>;
      default:
        return null;
    }
  };

  const startTime = new Date(event.startTime);
  const endTime = new Date(event.endTime);

  return (
    <Card className="shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <div className={`w-3 h-3 rounded-full ${getProviderColor(event.provider)}`}></div>
              <span className="text-sm text-gray-500" data-testid={`event-provider-${event.id}`}>
                {getProviderName(event.provider)}
              </span>
            </div>
            
            <h4 className="font-medium text-gray-800 mb-1" data-testid={`event-title-${event.id}`}>
              {event.title}
            </h4>
            
            <p className="text-sm text-gray-600 mb-1" data-testid={`event-time-${event.id}`}>
              {format(startTime, "h:mm a")} - {format(endTime, "h:mm a")}
            </p>
            
            {event.location && (
              <p className="text-sm text-gray-500 mb-2" data-testid={`event-location-${event.id}`}>
                {event.location}
              </p>
            )}

            {event.description && (
              <div className="mb-2">
                <p 
                  className={`text-sm text-gray-600 ${!isExpanded ? 'line-clamp-2' : ''}`}
                  data-testid={`event-description-${event.id}`}
                >
                  {event.description}
                </p>
                {event.description.length > 100 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-blue-600 hover:text-blue-800 p-0 h-auto mt-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExpanded(!isExpanded);
                    }}
                    data-testid={`button-expand-${event.id}`}
                  >
                    {isExpanded ? (
                      <>
                        Show less <ChevronUp className="w-3 h-3 ml-1" />
                      </>
                    ) : (
                      <>
                        Show more <ChevronDown className="w-3 h-3 ml-1" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}

            {event.inviteStatus && (
              <div className="flex items-center space-x-2 mt-2">
                {getInviteStatusBadge(event.inviteStatus)}
                {event.inviteStatus === "pending" && (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs text-green-600 font-medium p-1 h-auto"
                      data-testid={`button-accept-${event.id}`}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs text-red-600 font-medium p-1 h-auto"
                      data-testid={`button-decline-${event.id}`}
                    >
                      Decline
                    </Button>
                  </>
                )}
              </div>
            )}

            {event.status === "recently_added" && (
              <div className="mt-2">
                <Badge variant="outline" className="bg-green-100 text-green-700">
                  Recently Added
                </Badge>
              </div>
            )}
          </div>
          
          {!isEventPast && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-gray-600 p-2"
                  data-testid={`button-options-${event.id}`}
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem 
                    onClick={() => onEdit(event)}
                    data-testid={`button-edit-${event.id}`}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Event
                  </DropdownMenuItem>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem 
                      onSelect={(e) => e.preventDefault()}
                      className="text-red-600 focus:text-red-600"
                      data-testid={`button-delete-${event.id}`}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Event
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Event</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{event.title}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={() => deleteEventMutation.mutate()}
                        className="bg-red-600 hover:bg-red-700"
                        disabled={deleteEventMutation.isPending}
                      >
                        {deleteEventMutation.isPending ? "Deleting..." : "Delete"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
