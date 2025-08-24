import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, isToday, differenceInMinutes, differenceInSeconds } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Event {
  id: string;
  title: string;
  description?: string;
  location?: string;
  startTime: string;
  endTime: string;
}

export function useEventReminders() {
  const { toast } = useToast();
  const notifiedEvents = useRef(new Set<string>());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Get today's events
  const { data: todayEvents = [] } = useQuery<Event[]>({
    queryKey: ["/api/events/today"],
    refetchInterval: 60000, // Check every minute
  });

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.preload = "auto";
    
    // Create a simple beep sound using Web Audio API
    const createBeepSound = () => {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800; // Frequency in Hz
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    };

    audioRef.current.src = "data:audio/wav;base64,"; // Placeholder
    audioRef.current.load();
    
    // Store the function reference for playing beep
    (audioRef.current as any).playBeep = createBeepSound;
  }, []);

  // Request notification permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Check for event reminders
  useEffect(() => {
    if (!todayEvents?.length) return;

    const checkReminders = () => {
      const now = new Date();

      todayEvents.forEach((event) => {
        const eventStart = new Date(event.startTime);
        const minutesUntilEvent = differenceInMinutes(eventStart, now);
        const secondsUntilEvent = differenceInSeconds(eventStart, now);

        // Reminder notifications (15 minutes, 5 minutes, and 1 minute before)
        if (
          (minutesUntilEvent === 15 || minutesUntilEvent === 5 || minutesUntilEvent === 1) &&
          !notifiedEvents.current.has(`${event.id}-${minutesUntilEvent}min`)
        ) {
          const title = `Event Reminder - ${minutesUntilEvent} minute${minutesUntilEvent > 1 ? 's' : ''}`;
          const message = `"${event.title}" starts at ${format(eventStart, 'h:mm a')}${event.location ? ` at ${event.location}` : ''}`;

          // Browser notification
          if (Notification.permission === "granted") {
            new Notification(title, {
              body: message,
              icon: "/favicon.ico",
              tag: `reminder-${event.id}-${minutesUntilEvent}`,
            });
          }

          // Toast notification
          toast({
            title,
            description: message,
            duration: 5000,
          });

          notifiedEvents.current.add(`${event.id}-${minutesUntilEvent}min`);
        }

        // Event start alarm (when event starts)
        if (
          secondsUntilEvent <= 30 && 
          secondsUntilEvent >= -30 && 
          !notifiedEvents.current.has(`${event.id}-start`)
        ) {
          const title = "Event Starting Now!";
          const message = `"${event.title}" is starting now${event.location ? ` at ${event.location}` : ''}`;

          // Play alarm sound
          try {
            if (audioRef.current && (audioRef.current as any).playBeep) {
              (audioRef.current as any).playBeep();
              // Play multiple beeps
              setTimeout(() => (audioRef.current as any).playBeep(), 200);
              setTimeout(() => (audioRef.current as any).playBeep(), 400);
            }
          } catch (error) {
            console.log("Could not play alarm sound:", error);
          }

          // Browser notification
          if (Notification.permission === "granted") {
            new Notification(title, {
              body: message,
              icon: "/favicon.ico",
              tag: `start-${event.id}`,
              requireInteraction: true, // Keep notification visible
            });
          }

          // Toast notification with alarm styling
          toast({
            title,
            description: message,
            duration: 10000,
            variant: "default",
          });

          notifiedEvents.current.add(`${event.id}-start`);
        }
      });
    };

    // Check immediately
    checkReminders();

    // Set up interval to check every 30 seconds
    const interval = setInterval(checkReminders, 30000);

    return () => {
      clearInterval(interval);
    };
  }, [todayEvents, toast]);

  // Clean up notified events set daily
  useEffect(() => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - Date.now();

    const timeout = setTimeout(() => {
      notifiedEvents.current.clear();
      
      // Set up daily cleanup
      const dailyCleanup = setInterval(() => {
        notifiedEvents.current.clear();
      }, 24 * 60 * 60 * 1000); // Every 24 hours

      return () => clearInterval(dailyCleanup);
    }, msUntilMidnight);

    return () => clearTimeout(timeout);
  }, []);

  return {
    isReminderActive: todayEvents.length > 0,
    upcomingEvents: todayEvents.filter(event => 
      differenceInMinutes(new Date(event.startTime), new Date()) > 0
    ),
  };
}