# HabitFlow Pro - Habit Tracking Application

## Overview

HabitFlow Pro is a habit tracking web application built with Flask (Python) backend and vanilla JavaScript frontend. The application allows users to create, track, and analyze daily habits with features like streak calculation, success rate statistics, and video coaching integration.

The app uses a simple JSON file-based storage system and includes a simulated login system for user experience purposes. It features a modern dark-themed UI with French language localization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Backend Architecture
- **Framework**: Flask (Python) serves as the web server and API layer
- **Entry Point**: `app.py` handles HTTP routes and API endpoints
- **Modular Design**: Source code is organized in `src/` directory with separation of concerns:
  - `storage.py`: Data persistence layer using JSON file storage
  - `stats.py`: Statistical calculations (streaks, success rates)
  - `models.py`: Data models (currently empty, ready for expansion)
  - `main.py`: CLI interface for terminal-based interaction

### Frontend Architecture
- **Rendering**: Server-side templates using Jinja2 (`templates/index.html`)
- **Styling**: Custom CSS with CSS variables for theming (`static/css/style.css`)
- **Interactivity**: Vanilla JavaScript for dynamic UI (`static/js/app.js`)
- **Design System**: Dark theme with purple/indigo accent colors, modern card-based layout
- **External Assets**: Font Awesome icons, Google Fonts (Poppins)

### Data Storage
- **Storage Type**: JSON file-based storage (`src/data/habits.json`)
- **Data Structure**:
  - `habits`: Array of habit objects with id, name, description, goal, created_at
  - `completions`: Object mapping habit IDs to arrays of completion dates (YYYY-MM-DD format)
  - `user`: User profile information (name, email, phone, role)
- **Rationale**: Simple file storage chosen for quick prototyping; can be migrated to a database later

### API Structure
- `GET /api/habits` - Retrieve all habits
- `GET /api/stats` - Get global statistics (total check-ins, average streak, average success rate)
- Additional endpoints likely exist for habit creation, completion tracking, and profile management

### Authentication
- **Current Implementation**: Simulated login using localStorage
- **No real authentication**: Login screen accepts any input and stores `isLoggedIn` flag in browser localStorage
- **Consideration**: Real authentication should be implemented for production use

### Key Features
1. **Habit Management**: Create and track daily habits with goals
2. **Streak Tracking**: Consecutive day completion tracking with tolerance for yesterday
3. **Success Rate**: Rolling 30-day success percentage calculation
4. **Video Coaching**: Embedded YouTube exercise videos for fitness habits
5. **Profile System**: Basic user profile with name, contact, and role

## External Dependencies

### Python Packages
- **Flask**: Web framework for routing and templating

### Frontend CDN Resources
- **Font Awesome 6.4.0**: Icon library for UI elements
- **Google Fonts (Poppins)**: Primary typography

### External Services
- **YouTube Embeds**: Exercise coaching videos are embedded from YouTube
  - Videos cover exercises: pushups, squats, planks, lunges
  - Embedded using standard YouTube iframe embed URLs

### File System Dependencies
- **JSON Data File**: `src/data/habits.json` must be writable for data persistence
- File is auto-created if missing with empty habits array and completions object