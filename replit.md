# Civic Platform - Feedback + Democracy

## Overview

This is a comprehensive civic engagement platform combining two powerful systems:

1. **Feedback Collection**: Multi-channel feedback collection (web forms, SMS, WhatsApp, social media) with AI-powered sentiment analysis to track community sentiment across regions and topics.

2. **NodePulse Democracy**: Deliberative democracy platform featuring proposals with multiple voting systems (approval, ranked-choice, pairwise), argument mapping with pros/cons and support/rebuttal links, real-time consensus meters, AI-powered discussion summarization, and time-boxed deliberation rooms.

The platform emphasizes data clarity, accessibility, and efficient information processing to help civic organizations make data-driven decisions, facilitate structured deliberation, and respond to community needs effectively.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool

**UI Component System**: Shadcn UI (New York style) with Radix UI primitives
- Custom design system inspired by IBM Carbon Design System for enterprise-grade data visualization
- Tailwind CSS for styling with custom color tokens for sentiment visualization
- Components organized in `/client/src/components/ui/` for reusable UI primitives
- Domain-specific components in `/client/src/components/` for business logic

**Design Philosophy**: Data-intensive dashboard approach prioritizing:
- Clarity over decoration with Inter font for readability
- Hierarchical information architecture using 12-column grid for dashboards
- Accessible, scannable interfaces optimized for civic engagement
- Sentiment-specific color coding (positive: green, neutral: yellow, negative: red)

**Routing**: Wouter for client-side routing with pages organized in `/client/src/pages/`:

**Feedback Collection Section**:
- Landing page for public access
- Dashboard for analytics overview
- Feedback for viewing and creating feedback entries
- Insights for AI-generated analysis
- Sources for managing feedback collection channels
- Settings for platform configuration

**NodePulse Democracy Section**:
- Proposals list page: Browse all proposals with stats (votes, arguments, consensus)
- Proposal detail page: View proposal, argument map (pros/cons), vote, add arguments, consensus meter

**State Management**: TanStack Query (React Query) for server state management
- Query client configured with custom fetch utilities
- Optimistic updates and caching strategies
- Centralized API request handling in `/client/src/lib/queryClient.ts`

### Backend Architecture

**Server Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful API with JSON responses
- Routes organized in `/server/routes.ts`
- Endpoints for feedback sources, feedback entries, insights, and analytics
- Endpoints for NodePulse: proposals, arguments, voting, consensus, argument maps, deliberation rooms
- Input validation using Zod schemas
- Middleware for request logging and error handling

**Development Environment**: 
- Vite middleware for HMR (Hot Module Replacement) in development
- Custom logging system with timestamp formatting
- Separate build process for production (esbuild for backend bundling)

### Data Storage Solutions

**Primary Database**: PostgreSQL (via Neon serverless)
- Connection pooling using `@neondatabase/serverless`
- WebSocket support for serverless environments
- Database URL configuration via environment variables

**ORM**: Drizzle ORM for type-safe database operations
- Schema defined in `/shared/schema.ts` for shared types between frontend and backend
- Migration management via `drizzle-kit`
- Support for complex queries with SQL builder pattern

**Database Schema Structure**:

**Feedback Collection Tables**:
- `feedback_sources`: Channel configurations (web, SMS, WhatsApp, social media)
- `feedback`: Individual feedback entries with sentiment analysis results
- `insights`: AI-generated insights linked to feedback
- `consent`: User consent tracking for data storage and contact

**NodePulse Democracy Tables**:
- `proposals`: Deliberation proposals with title, description, voting type, status
- `proposal_arguments`: Arguments supporting or opposing proposals (pro/con stance)
- `argument_links`: Links between arguments (support/rebuttal relationships)
- `votes`: User votes on proposals with voting type tracking
- `deliberation_rooms`: Time-boxed discussion sessions for proposals

**Data Models**:
- Feedback includes: content, sentiment, sentiment score (-100 to 100), topics array, region, demographic data
- Sources include: name, type, active status, channel-specific configuration (JSON)
- Insights include: type (topic/sentiment/trend/regional), structured data (JSON), confidence score
- Proposals include: title, description, voting type (approval/ranked-choice/pairwise), status (draft/active/closed)
- Arguments include: proposal reference, content, stance (pro/con), author name, upvote count
- Votes include: proposal reference, voter identifier, vote value, voting type
- Deliberation rooms include: proposal reference, start/end times, participant count, room status

### Authentication and Authorization

**Current Implementation**: No authentication system implemented
- Platform appears designed for internal use or will require future auth implementation
- Session management infrastructure present (connect-pg-simple) but not actively used
- No user roles or permission systems currently defined

### AI/ML Integration

**Sentiment Analysis**: OpenAI GPT-4o-mini integration
- Implemented in `/server/sentiment-analyzer.ts`
- Analyzes feedback text to extract:
  - Sentiment classification (positive/neutral/negative)
  - Sentiment score (-100 to 100 scale)
  - Topic extraction (1-5 key themes like "parks", "roads", "safety")
  - Optional summary generation
- Fallback to simple pattern matching when OpenAI API not configured
- Results stored directly in feedback table for quick retrieval

**Discussion Summarization**: OpenAI GPT-4o-mini integration
- Implemented in `/server/discussion-summarizer.ts`
- AI-powered argument grouping and discussion summarization for NodePulse proposals
- Features:
  - Groups similar arguments (pros/cons) by theme
  - Generates concise summaries for each argument group
  - Provides overall discussion summary highlighting key points of agreement/disagreement
  - Uses structured output format for consistent results
- Fallback to simple grouping by stance when OpenAI API not configured

**Processing Pipeline**:
- Feedback marked as unprocessed (processed=0) upon creation
- Background/manual processing triggers sentiment analysis
- Analysis results update feedback record with sentiment data
- Processed flag (processed=1) prevents re-analysis

## External Dependencies

### Third-Party Services

**OpenAI API**: 
- Used for sentiment analysis, topic extraction, and discussion summarization
- Requires `OPENAI_API_KEY` environment variable
- Graceful degradation to basic analysis if not configured
- Powers both feedback sentiment analysis and NodePulse argument grouping

**Neon Database**:
- Serverless PostgreSQL provider
- Requires `DATABASE_URL` environment variable
- WebSocket-based connection for serverless compatibility

### Key Frontend Libraries

**UI Components**:
- Radix UI: Accessible component primitives (dialogs, dropdowns, popovers, etc.)
- Recharts: Data visualization (pie charts, line charts for trends)
- Embla Carousel: Touch-enabled carousel component
- Lucide React: Icon system

**Forms & Validation**:
- React Hook Form: Form state management
- Zod: Schema validation (shared between frontend and backend)
- @hookform/resolvers: Integration between React Hook Form and Zod

**Utilities**:
- date-fns: Date formatting and manipulation
- clsx + tailwind-merge: Conditional className utilities
- class-variance-authority: Variant-based component styling

### Key Backend Libraries

**Database & ORM**:
- drizzle-orm: Type-safe ORM
- drizzle-zod: Generate Zod schemas from Drizzle tables
- @neondatabase/serverless: Neon PostgreSQL client
- ws: WebSocket library for database connections

**Development Tools**:
- tsx: TypeScript execution for development
- esbuild: Production bundling
- vite: Development server and frontend bundling

### Build & Development Infrastructure

**Package Manager**: npm (lockfile version 3)

**Build Scripts**:
- `dev`: Development mode with tsx
- `build`: Production build (Vite for frontend, esbuild for backend)
- `start`: Production server
- `db:push`: Push Drizzle schema changes to database

**TypeScript Configuration**:
- Strict mode enabled
- Path aliases configured (@/, @shared/, @assets/)
- Module resolution set to "bundler" for modern imports
- Incremental compilation enabled

**Vite Plugins**:
- Replit-specific plugins for development (runtime error overlay, cartographer, dev banner)
- React plugin for JSX transformation
- Custom alias resolution for clean imports