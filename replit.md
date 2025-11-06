# EVAL Platform - Evaluation + Democracy

## Overview

EVAL is a comprehensive civic engagement platform integrating three core systems: Feedback Collection, NodePulse Democracy, and M&E Metrics. Its primary purpose is to enhance civic organizations' ability to make data-driven decisions, facilitate structured public deliberation, respond effectively to community needs, and measure social impact.

The platform offers multi-channel feedback collection with AI-powered sentiment analysis, a deliberative democracy system for proposals with various voting mechanisms and AI-summarized discussions, and real-time Monitoring & Evaluation (M&E) metrics to track engagement, efficiency, and resolution quality. EVAL aims to provide clear, accessible data for improved governance and social program impact assessment.

**Platform Status:** Core features complete (Task 12/15 finished). Mobile-first responsive design with full WCAG 2.1 AA touch target compliance and comprehensive search/filter capabilities across all data views.

## Onboarding Flow

**Entry Point**: The platform features a redesigned onboarding experience that routes users directly to actionable content:
- Landing page "Get Started" button routes to `/submit` (policy issue submission page)
- Dedicated full-page submission form for citizens to share feedback immediately
- New `/about` page provides comprehensive platform explanation

**About Page** (`/about`): Explains EVAL's purpose, audience, and data flows:
- Three-card overview: What is EVAL? Who is it for? Why EVAL?
- Five-step data flow visualization (Community Input → AI Analysis → Insights → Deliberation → Impact)
- Clear CTAs: Submit Policy Issue, View Proposals, See Our Impact
- Accessible from sidebar navigation under Support section

**Guided Tour**: First-time visitors receive an auto-opening guided tour (1 second after page load) featuring:
- 5 interactive steps highlighting key platform features
- Keyboard accessible (Esc to close, focus trapped in dialog)
- Next/Back/Skip button navigation with visual progress indicators
- LocalStorage persistence (`tour_completed=true`) to prevent repeat displays
- Tour steps cover: Welcome, Submit Policy Issues, Explore M&E Metrics, Manage Sources, and Proposals/Voting

**African Geographic Hierarchy**: The submission form features a cascading geographic selector:
- Four-level hierarchy: Continent → Country → State/Province → LGA (Local Government Area)
- Covers 5 African countries (Nigeria, Kenya, Ghana, South Africa, Ethiopia) with 4-5 states each
- JSON-based storage in region field: `{"country":"NG","state":"LA","lga":"Ikeja"}`
- Dependent dropdowns: selecting a country enables states, selecting a state enables LGAs
- Form reset properly clears all selections
- Helper utilities in `africanGeography.ts` for cascading logic and formatted path display

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & UI**: React with TypeScript and Vite. Utilizes Shadcn UI (New York style) with Radix UI primitives and Tailwind CSS, inspired by IBM Carbon Design System for enterprise-grade data visualization. Prioritizes clarity, hierarchical information, accessibility, and sentiment-specific color coding.

**State Management & Routing**: TanStack Query for server state management, enabling optimistic updates and caching. Wouter handles client-side routing.

**Accessibility (WCAG 2.1 AA Compliance)**: The platform implements comprehensive accessibility features to ensure inclusive civic participation:
- Skip-to-content links for keyboard navigation (appears on Tab focus)
- ARIA labels on all icon-only buttons (theme toggle, sidebar trigger, close buttons)
- Screen reader live regions (`role="status"`, `aria-live`) for dynamic content announcements
- Proper form accessibility with `aria-describedby` linking inputs to helper text
- Semantic HTML landmarks (`role="banner"`, `<header>`, `<section aria-labelledby>`)
- Correct heading hierarchy (h1 → h2 → h3) throughout all pages
- Decorative icons marked with `aria-hidden="true"`
- Keyboard-accessible guided tour with Escape key support
- Focus management for dialogs and modals

### Backend Architecture

**Server**: Express.js with TypeScript on Node.js, providing a RESTful API with JSON responses. Employs Zod for input validation and middleware for logging and error handling.

**Authentication**: Currently lacks an authentication system, implying an initial design for internal use or future integration.

### Data Storage Solutions

**Database**: PostgreSQL (Neon serverless) managed by Drizzle ORM for type-safe operations and migrations.

**Schema Overview**:
- **Feedback Collection**: `feedback_sources`, `feedback` (with sentiment, topics, intent, M&E tracking fields), `insights`, `consent`.
- **NodePulse Democracy**: `proposals` (with sector categorization), `proposal_arguments`, `argument_links`, `votes`, `deliberation_rooms`.
- **M&E Metrics**: `indicator_facts` (historical KPI tracking), `evaluation_documents` (with sector categorization).

### AI/ML Integration

**Sentiment Analysis**: Uses OpenAI GPT-4o-mini for sentiment classification, scoring, topic extraction, and intent classification (request/complaint/suggestion/informational/question) from feedback. Includes keyword-based fallback if OpenAI is unavailable.

**Discussion Summarization**: Leverages OpenAI GPT-4o-mini for grouping similar arguments and generating concise summaries for NodePulse proposals.

### M&E Metrics & Indicators

The platform calculates 5 core KPIs: Feedback Volume (ENG-01), Actionable Feedback Rate (ENG-02), Average Time to First Response (EFF-01), Resolution Rate Within SLA (RES-01), and Resolution Quality Score (RES-02). All indicators support multi-dimensional filtering by demographics, geography, channels, topics, and time period, exposed via a dedicated REST API.

**Interactive Metric Cards**: The Insights page displays real-time M&E metrics as clickable cards:
- Fetches live data from `/api/indicators` endpoint
- Each card shows indicator code badge, metric name, current value with unit, and sparkline trend
- Dynamic badge colors based on metric performance (green for good, yellow for warning, red for critical)
- Clicking a card navigates to `/metrics/:code` for detailed historical view

**Metric Detail Pages**: Each KPI has a dedicated detail page featuring:
- Paginated historical data table (20 records per page)
- Columns: Value, Period Start/End, Region, Channel, Gender, Age Group, Topic, Computed At
- Page navigation controls with visible page numbers (1-5 at a time)
- CSV/JSON export functionality via dropdown menu
  - Fetches all data (up to 10,000 records) for export
  - Proper formatting with headers and timestamp
  - Downloads named `{metric-code}-export-{timestamp}.csv/json`
- Loading, error, and empty states throughout
- Back navigation to Insights page

**Date Range Filtering**: The Insights page features a date range filter with 4 presets:
- Last 7 days
- Last 30 days (default)
- Last 90 days
- All time

All analytics endpoints (`/api/analytics/sentiment`, `/api/analytics/topics`, `/api/analytics/regions`) support optional `periodStart` and `periodEnd` query parameters for date filtering. The M&E metrics endpoint (`/api/indicators`) also supports date filtering. The frontend uses React Query with memoized date calculations to prevent infinite re-renders, and displays loading, error, and empty states for all charts.

### Sector Categorization System

A sector-based organization system (Health, Food Security, Agriculture, Education) is applied to proposals and evaluation documents, each with a distinct color code for visual filtering and analysis.

### Search and Filter Capabilities

**Feedback Page (Policy Issues)**: Comprehensive filtering through FilterPanel component:
- Text search: Searches across content, region, and topics
- Sentiment filter: Positive, neutral, negative
- Source filter: Dynamically loaded from sources API
- Region filter: Predefined geographic areas
- Date range filter: Calendar picker for time-based filtering
- Topics filter: Optional multi-select
- Active filter badges: Visual indicators with individual removal (X button)
- Filter logic: All criteria combine with AND logic
- Empty states: Differentiates between filtered results and no data

**Proposals Page**: Inline search and filter system:
- Search: Title and description substring matching (case-insensitive)
- Sector filter: Health, Food Security, Agriculture, Education
- Status filter: Active, Closed, Implemented
- Collapsible filter panel with toggle button
- Active filter badges: Shows applied filters with individual clear buttons
- Filter count badge: Displays number of active filters on "Filters" button
- Results count: "Showing X proposals" dynamically updates
- Clear all filters: One-click reset of search and all filters
- Empty states: Different messages for filtered vs no data scenarios

## External Dependencies

### Third-Party Services

-   **OpenAI API**: For sentiment analysis, topic extraction, and discussion summarization.
-   **Neon Database**: Serverless PostgreSQL provider.

### Key Frontend Libraries

-   **UI Components**: Radix UI, Recharts, Embla Carousel, Lucide React.
-   **Forms & Validation**: React Hook Form, Zod.
-   **Utilities**: date-fns, clsx, tailwind-merge, class-variance-authority.

### Key Backend Libraries

-   **Database & ORM**: drizzle-orm, drizzle-zod, @neondatabase/serverless, ws.
-   **Development Tools**: tsx, esbuild, vite.

### Build & Development Infrastructure

-   **Package Manager**: npm.
-   **Build Tools**: Vite for frontend, esbuild for backend.
-   **TypeScript**: Strict mode, path aliases, modern module resolution.