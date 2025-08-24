# Overview

This is PLANZER - a unified calendar application built for a hackathon challenge that integrates multiple calendar providers (Google, Apple, and Outlook) into a single mobile-friendly interface. The application provides a comprehensive solution for managing events across different calendar platforms with features including multi-calendar synchronization, unified views, event management, visual indicators for different calendar sources, auto-deletion of past events, alarm customization, and theme personalization.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using **React** with **TypeScript** and follows a component-based architecture pattern. Key architectural decisions include:

- **Vite** as the build tool for fast development and optimized production builds
- **Tailwind CSS** with **shadcn/ui** components for consistent, modern UI design
- **React Query (@tanstack/react-query)** for efficient server state management and caching
- **Wouter** for lightweight client-side routing
- **Mobile-first responsive design** optimized for Android devices

The application uses a modular component structure with reusable UI components, custom hooks for business logic, and page-level components for different views (calendar, day view, agenda, accounts management).

## Backend Architecture

The backend follows a **REST API** pattern built with **Express.js** and **TypeScript**:

- **Express.js** server with middleware for JSON parsing, request logging, and error handling
- **Modular route organization** separating API endpoints by functionality
- **Storage abstraction layer** with interface-based design for future extensibility
- **Database operations** centralized in storage classes for maintainability

## Data Storage

The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations:

- **Neon Database** for PostgreSQL hosting with serverless connection pooling
- **Schema-first approach** with TypeScript types generated from database schema
- **Structured data models** for users, calendar accounts, and events with proper relationships
- **JSON fields** for flexible event attendee and metadata storage

## Authentication and Authorization

Currently implements a **demo user system** for development purposes:
- Hardcoded user ID ("demo-user-1") for testing multi-calendar functionality
- Prepared infrastructure for OAuth integration with calendar providers
- Token storage fields ready for production authentication flows

## Calendar Integration Strategy

The application is designed with a **provider-agnostic architecture** for calendar integrations:

- **Google Calendar API** integration prepared with configuration and service classes
- **Apple Calendar** and **Outlook** integration endpoints scaffolded
- **External ID mapping** to maintain relationships between local and provider events
- **Sync status tracking** and conflict resolution preparation

# External Dependencies

## Core Technologies
- **React 18** - Frontend framework
- **TypeScript** - Type safety across the entire stack
- **Node.js** - Runtime environment
- **Express.js** - Web server framework
- **Vite** - Build tool and development server

## Database & ORM
- **PostgreSQL** - Primary database
- **Neon Database** - Serverless PostgreSQL hosting
- **Drizzle ORM** - Type-safe database operations
- **Drizzle Kit** - Database migrations and schema management

## UI & Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **shadcn/ui** - Pre-built component library
- **Lucide React** - Icon library

## State Management & Data Fetching
- **TanStack Query** - Server state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation

## Calendar APIs
- **Google Calendar API** - Google calendar integration
- **Microsoft Graph API** (planned) - Outlook calendar integration
- **Apple Calendar** (planned) - Apple calendar integration

## Development Tools
- **Replit** - Development environment
- **ESBuild** - Fast JavaScript bundler
- **PostCSS** - CSS processing
- **date-fns** - Date manipulation utilities