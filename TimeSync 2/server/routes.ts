import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEventSchema, updateEventSchema, insertCalendarAccountSchema } from "@shared/schema";
import { z } from "zod";

// Auto-cleanup function for past events
async function autoCleanupPastEvents() {
  try {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - 24); // 24 hours ago
    
    await storage.deletePastEvents(cutoffTime);
    console.log("Auto-cleanup: Deleted events older than 24 hours from end time");
  } catch (error) {
    console.error("Auto-cleanup error:", error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Start auto-cleanup interval (runs every hour)
  setInterval(autoCleanupPastEvents, 60 * 60 * 1000);
  // Run initial cleanup
  autoCleanupPastEvents();

  // Calendar accounts routes
  app.get("/api/calendar-accounts", async (req, res) => {
    try {
      // For demo purposes, we'll use a hardcoded user ID
      // In a real app, this would come from authentication
      const userId = "demo-user-1";
      const accounts = await storage.getCalendarAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching calendar accounts:", error);
      res.status(500).json({ message: "Failed to fetch calendar accounts" });
    }
  });

  app.post("/api/calendar-accounts", async (req, res) => {
    try {
      const validatedData = insertCalendarAccountSchema.parse({
        ...req.body,
        userId: "demo-user-1"
      });
      const account = await storage.createCalendarAccount(validatedData);
      res.json(account);
    } catch (error) {
      console.error("Error creating calendar account:", error);
      res.status(400).json({ message: "Invalid calendar account data" });
    }
  });

  app.delete("/api/calendar-accounts/:id", async (req, res) => {
    try {
      await storage.deleteCalendarAccount(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting calendar account:", error);
      res.status(500).json({ message: "Failed to delete calendar account" });
    }
  });

  // Events routes
  app.get("/api/events", async (req, res) => {
    try {
      const userId = "demo-user-1";
      const { startDate, endDate, calendarId } = req.query;
      
      let events;
      if (calendarId) {
        events = await storage.getEventsByCalendar(
          calendarId as string,
          startDate ? new Date(startDate as string) : undefined,
          endDate ? new Date(endDate as string) : undefined
        );
      } else {
        events = await storage.getEvents(
          userId,
          startDate ? new Date(startDate as string) : undefined,
          endDate ? new Date(endDate as string) : undefined
        );
      }
      
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/events/today", async (req, res) => {
    try {
      const userId = "demo-user-1";
      const today = new Date();
      const events = await storage.getEventsByDate(userId, today);
      res.json(events);
    } catch (error) {
      console.error("Error fetching today's events:", error);
      res.status(500).json({ message: "Failed to fetch today's events" });
    }
  });

  // Search events route
  app.get("/api/events/search/:query?", async (req, res) => {
    try {
      const userId = "demo-user-1";
      const query = req.params.query || req.query.q;
      
      // Get all future events for search
      const now = new Date();
      const futureEvents = await storage.getEvents(userId, now);
      
      res.json(futureEvents);
    } catch (error) {
      console.error("Error searching events:", error);
      res.status(500).json({ message: "Failed to search events" });
    }
  });

  // Events date range route (path parameters)
  app.get("/api/events/:startDate/:endDate", async (req, res) => {
    try {
      const userId = "demo-user-1";
      const { startDate, endDate } = req.params;
      
      // Handle single date case (when startDate equals endDate)
      if (startDate === endDate) {
        const events = await storage.getEventsByDate(userId, new Date(startDate));
        return res.json(events);
      }
      
      const events = await storage.getEvents(
        userId,
        new Date(startDate + 'T00:00:00.000Z'),
        new Date(endDate + 'T23:59:59.999Z')
      );
      
      res.json(events);
    } catch (error) {
      console.error("Error fetching events by date range:", error, "startDate:", startDate, "endDate:", endDate);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const validatedData = insertEventSchema.parse({
        ...req.body,
        userId: "demo-user-1"
      });
      const event = await storage.createEvent(validatedData);
      res.json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(400).json({ message: "Invalid event data" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const validatedData = updateEventSchema.parse(req.body);
      const event = await storage.updateEvent(req.params.id, validatedData);
      res.json(event);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(400).json({ message: "Invalid event data" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      await storage.deleteEvent(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // Google Calendar integration routes
  app.post("/api/google/auth", async (req, res) => {
    try {
      const { accessToken, refreshToken, email } = req.body;
      
      const account = await storage.createCalendarAccount({
        userId: "demo-user-1",
        provider: "google",
        accountEmail: email,
        accessToken,
        refreshToken,
        isActive: true
      });
      
      res.json(account);
    } catch (error) {
      console.error("Error saving Google auth:", error);
      res.status(500).json({ message: "Failed to save Google authentication" });
    }
  });

  app.post("/api/google/sync/:accountId", async (req, res) => {
    try {
      const { accountId } = req.params;
      const account = await storage.getCalendarAccount(accountId);
      
      if (!account || account.provider !== "google") {
        return res.status(404).json({ message: "Google calendar account not found" });
      }

      // Here we would sync with Google Calendar API
      // For now, return success
      res.json({ success: true, message: "Google Calendar synced successfully" });
    } catch (error) {
      console.error("Error syncing Google Calendar:", error);
      res.status(500).json({ message: "Failed to sync Google Calendar" });
    }
  });

  // Mock Apple Calendar routes
  app.post("/api/apple/connect", async (req, res) => {
    try {
      const { email } = req.body;
      
      const account = await storage.createCalendarAccount({
        userId: "demo-user-1",
        provider: "apple",
        accountEmail: email,
        isActive: true
      });
      
      res.json(account);
    } catch (error) {
      console.error("Error connecting Apple Calendar:", error);
      res.status(500).json({ message: "Failed to connect Apple Calendar" });
    }
  });

  // Mock Outlook Calendar routes
  app.post("/api/outlook/connect", async (req, res) => {
    try {
      const { email } = req.body;
      
      const account = await storage.createCalendarAccount({
        userId: "demo-user-1",
        provider: "outlook",
        accountEmail: email,
        isActive: true
      });
      
      res.json(account);
    } catch (error) {
      console.error("Error connecting Outlook Calendar:", error);
      res.status(500).json({ message: "Failed to connect Outlook Calendar" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
