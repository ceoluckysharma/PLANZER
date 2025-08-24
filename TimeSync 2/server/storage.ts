import { 
  users, 
  calendarAccounts, 
  events,
  type User, 
  type InsertUser,
  type CalendarAccount,
  type InsertCalendarAccount,
  type Event,
  type InsertEvent,
  type UpdateEvent
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Calendar account operations
  getCalendarAccounts(userId: string): Promise<CalendarAccount[]>;
  getCalendarAccount(id: string): Promise<CalendarAccount | undefined>;
  createCalendarAccount(account: InsertCalendarAccount): Promise<CalendarAccount>;
  updateCalendarAccount(id: string, updates: Partial<InsertCalendarAccount>): Promise<CalendarAccount>;
  deleteCalendarAccount(id: string): Promise<void>;
  
  // Event operations
  getEvents(userId: string, startDate?: Date, endDate?: Date): Promise<Event[]>;
  getEventsByCalendar(calendarAccountId: string, startDate?: Date, endDate?: Date): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, updates: UpdateEvent): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  getEventsByDate(userId: string, date: Date): Promise<Event[]>;
  deletePastEvents(cutoffTime: Date): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Calendar account operations
  async getCalendarAccounts(userId: string): Promise<CalendarAccount[]> {
    return await db.select().from(calendarAccounts)
      .where(eq(calendarAccounts.userId, userId))
      .orderBy(desc(calendarAccounts.createdAt));
  }

  async getCalendarAccount(id: string): Promise<CalendarAccount | undefined> {
    const [account] = await db.select().from(calendarAccounts).where(eq(calendarAccounts.id, id));
    return account;
  }

  async createCalendarAccount(account: InsertCalendarAccount): Promise<CalendarAccount> {
    const [newAccount] = await db.insert(calendarAccounts).values(account).returning();
    return newAccount;
  }

  async updateCalendarAccount(id: string, updates: Partial<InsertCalendarAccount>): Promise<CalendarAccount> {
    const [updatedAccount] = await db.update(calendarAccounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(calendarAccounts.id, id))
      .returning();
    return updatedAccount;
  }

  async deleteCalendarAccount(id: string): Promise<void> {
    await db.delete(calendarAccounts).where(eq(calendarAccounts.id, id));
  }

  // Event operations
  async getEvents(userId: string, startDate?: Date, endDate?: Date): Promise<Event[]> {
    let whereClause = eq(events.userId, userId);
    
    if (startDate && endDate) {
      const andClause = and(
        whereClause,
        gte(events.startTime, startDate),
        lte(events.startTime, endDate)
      );
      if (andClause) {
        whereClause = andClause;
      }
    }
    
    return await db.select().from(events)
      .where(whereClause)
      .orderBy(events.startTime);
  }

  async getEventsByCalendar(calendarAccountId: string, startDate?: Date, endDate?: Date): Promise<Event[]> {
    let whereClause = eq(events.calendarAccountId, calendarAccountId);
    
    if (startDate && endDate) {
      const andClause = and(
        whereClause,
        gte(events.startTime, startDate),
        lte(events.startTime, endDate)
      );
      if (andClause) {
        whereClause = andClause;
      }
    }
    
    return await db.select().from(events)
      .where(whereClause)
      .orderBy(events.startTime);
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async updateEvent(id: string, updates: UpdateEvent): Promise<Event> {
    const [updatedEvent] = await db.update(events)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(events.id, id))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  async deletePastEvents(cutoffTime: Date): Promise<number> {
    const deletedEvents = await db.delete(events)
      .where(lte(events.endTime, cutoffTime))
      .returning({ id: events.id });
    
    return deletedEvents.length;
  }

  async getEventsByDate(userId: string, date: Date): Promise<Event[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    return await db.select().from(events)
      .where(
        and(
          eq(events.userId, userId),
          gte(events.startTime, startOfDay),
          lte(events.startTime, endOfDay)
        )
      )
      .orderBy(events.startTime);
  }
}

export const storage = new DatabaseStorage();
