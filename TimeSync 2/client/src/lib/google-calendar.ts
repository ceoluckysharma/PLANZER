// Google Calendar API integration utilities

export interface GoogleCalendarConfig {
  clientId: string;
  apiKey: string;
  discoveryDoc: string;
  scopes: string;
}

export const GOOGLE_CALENDAR_CONFIG: GoogleCalendarConfig = {
  clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
  apiKey: import.meta.env.VITE_GOOGLE_API_KEY || "",
  discoveryDoc: "https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest",
  scopes: "https://www.googleapis.com/auth/calendar",
};

export class GoogleCalendarService {
  private static instance: GoogleCalendarService;
  private gapi: any;
  private isInitialized = false;

  static getInstance(): GoogleCalendarService {
    if (!GoogleCalendarService.instance) {
      GoogleCalendarService.instance = new GoogleCalendarService();
    }
    return GoogleCalendarService.instance;
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load Google API
      await this.loadGoogleAPI();
      
      // Initialize gapi
      await this.gapi.load('client:auth2', async () => {
        await this.gapi.client.init({
          apiKey: GOOGLE_CALENDAR_CONFIG.apiKey,
          clientId: GOOGLE_CALENDAR_CONFIG.clientId,
          discoveryDocs: [GOOGLE_CALENDAR_CONFIG.discoveryDoc],
          scope: GOOGLE_CALENDAR_CONFIG.scopes,
        });
      });

      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to initialize Google Calendar API:", error);
      throw error;
    }
  }

  private loadGoogleAPI(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        this.gapi = window.gapi;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => {
        this.gapi = window.gapi;
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async signIn(): Promise<any> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const authInstance = this.gapi.auth2.getAuthInstance();
    const user = await authInstance.signIn();
    
    return {
      accessToken: user.getAuthResponse().access_token,
      refreshToken: user.getAuthResponse().refresh_token,
      email: user.getBasicProfile().getEmail(),
    };
  }

  async signOut(): Promise<void> {
    if (!this.isInitialized) return;

    const authInstance = this.gapi.auth2.getAuthInstance();
    await authInstance.signOut();
  }

  async getEvents(startDate: Date, endDate: Date): Promise<any[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const response = await this.gapi.client.calendar.events.list({
        calendarId: 'primary',
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        showDeleted: false,
        singleEvents: true,
        orderBy: 'startTime',
      });

      return response.result.items || [];
    } catch (error) {
      console.error("Failed to fetch Google Calendar events:", error);
      return [];
    }
  }

  async createEvent(eventData: any): Promise<any> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const response = await this.gapi.client.calendar.events.insert({
        calendarId: 'primary',
        resource: {
          summary: eventData.title,
          description: eventData.description,
          location: eventData.location,
          start: {
            dateTime: eventData.startTime,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          end: {
            dateTime: eventData.endTime,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        },
      });

      return response.result;
    } catch (error) {
      console.error("Failed to create Google Calendar event:", error);
      throw error;
    }
  }

  async updateEvent(eventId: string, eventData: any): Promise<any> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const response = await this.gapi.client.calendar.events.update({
        calendarId: 'primary',
        eventId: eventId,
        resource: {
          summary: eventData.title,
          description: eventData.description,
          location: eventData.location,
          start: {
            dateTime: eventData.startTime,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          end: {
            dateTime: eventData.endTime,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
        },
      });

      return response.result;
    } catch (error) {
      console.error("Failed to update Google Calendar event:", error);
      throw error;
    }
  }

  async deleteEvent(eventId: string): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      await this.gapi.client.calendar.events.delete({
        calendarId: 'primary',
        eventId: eventId,
      });
    } catch (error) {
      console.error("Failed to delete Google Calendar event:", error);
      throw error;
    }
  }
}

export const googleCalendarService = GoogleCalendarService.getInstance();
