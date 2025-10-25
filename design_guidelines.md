# Design Guidelines: Civic Engagement Feedback Platform

## Design Approach

**Selected Approach:** Design System (Carbon Design System + Modern Analytics Dashboard Patterns)

**Rationale:** This is a data-intensive, enterprise-grade civic platform requiring clarity, accessibility, and efficient information processing. Drawing from IBM Carbon Design System's enterprise foundations combined with modern analytics dashboard patterns from Linear, Stripe Dashboard, and Vercel Analytics.

**Core Principles:**
- Data clarity over decoration
- Hierarchical information architecture
- Accessibility-first for civic inclusivity
- Responsive grid systems for complex layouts
- Scannable, efficient interfaces

---

## Typography System

**Font Stack:**
- Primary: Inter (Google Fonts) - Excellent for data-dense UIs, superior legibility
- Monospace: JetBrains Mono - For data tables, metrics, timestamps

**Type Scale:**
- Hero/Dashboard Headers: text-4xl (36px) / font-semibold
- Section Headers: text-2xl (24px) / font-semibold
- Card/Panel Titles: text-lg (18px) / font-medium
- Body Text: text-base (16px) / font-normal
- Data Labels: text-sm (14px) / font-medium
- Metadata/Timestamps: text-xs (12px) / font-normal
- Large Metrics: text-6xl (60px) / font-bold (for KPIs)

**Line Heights:**
- Headers: leading-tight (1.25)
- Body: leading-relaxed (1.625)
- Data tables: leading-snug (1.375)

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Micro spacing (component internals): 2, 4
- Standard spacing (between elements): 6, 8
- Section spacing: 12, 16

**Grid Structure:**
- Dashboard: 12-column grid (grid-cols-12)
- Feedback Collection Pages: Single column max-w-2xl centered for forms
- Analytics Panels: 2-4 column responsive grids
- Sidebar Navigation: Fixed 64 width units (w-64) on desktop, slide-out on mobile

**Breakpoint Strategy:**
- Mobile: Base (< 768px) - Single column, stacked cards
- Tablet: md (768px+) - 2-column grids, persistent sidebar
- Desktop: lg (1024px+) - Multi-column dashboards, full feature set
- Wide: xl (1280px+) - 3-4 column analytics grids

---

## Component Library

### Navigation Architecture

**Admin Dashboard:**
- Left sidebar navigation (fixed on lg+, drawer on mobile)
- Top bar: User profile, notifications, search
- Breadcrumb navigation for deep sections
- Sidebar items: Dashboard, Feedback, Insights, Sources, Settings
- Active state: Bold font weight + subtle shift

**Public Feedback Collection:**
- Minimal top navigation: Logo + optional language selector
- Progress indicator for multi-step forms
- Footer with privacy policy, accessibility links

### Dashboard Components

**Stat Cards (KPI Metrics):**
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4
- Card structure: Large metric (text-4xl), label below (text-sm), trend indicator (% change)
- Padding: p-6
- Spacing between: gap-6
- Include sparkline graphs (small line charts showing trend)

**Data Tables:**
- Sticky headers on scroll
- Alternating row treatment for scannability
- Column sorting indicators
- Row actions on hover (view, edit, delete)
- Pagination: 25/50/100 per page options
- Compact row height: py-3
- Fixed-width columns for metrics, flexible for text content

**Chart Containers:**
- Standard height: h-80 for main charts
- Grid layout: 2-column for comparison charts
- Padding: p-6
- Title: text-lg font-semibold mb-4
- Chart area: Use recharts library patterns
- Legend positioning: Top-right or bottom

**Filter Panels:**
- Sticky positioning on scroll
- Collapsible sections for filter groups
- Multi-select dropdowns, date ranges, search inputs
- Clear all filters button
- Active filter chips showing current selections
- Spacing: p-4 with gap-4 between filter groups

### Feedback Collection Forms

**Multi-Step Form Structure:**
- Progress stepper at top (Step 1/3)
- Single focus per step
- Large touch targets: min-h-12 for inputs
- Clear labels above inputs
- Helper text below fields (text-sm)
- Primary action button: Large (px-8 py-4), positioned bottom-right
- Secondary "Back" button: Ghost style, bottom-left
- Form width: max-w-2xl mx-auto
- Padding: px-6 py-12

**Input Components:**
- Text areas: min-h-32 for feedback input
- Rating: Large star/number selectors (5-point scale)
- Demographic (optional): Checkbox groups with clear privacy note
- Postcode: Input with validation indicator
- Source indicator: Read-only display (SMS, Web, WhatsApp) with icon

**Channel-Specific Adaptations:**
- SMS/WhatsApp: Single-page, minimal form
- Web form: Multi-step with progress
- Social: Embedded widget with compact layout

### Insight Visualization

**Sentiment Analysis Display:**
- Three-column grid: Positive, Neutral, Negative
- Large percentage (text-5xl) with count below
- Horizontal bar chart showing distribution
- Filterable by time range, region, demographic

**Topic Clusters:**
- Tag cloud visualization (sized by frequency)
- Clickable tags filter feedback list
- Grid of topic cards with: topic name, count, trend arrow
- Layout: grid-cols-2 lg:grid-cols-4 gap-4

**Geographic Breakdown:**
- Map visualization (if regions provided)
- List view: Postcode/region with metrics
- Sortable by volume, sentiment, rating

**Feedback Cards (List View):**
- Card layout with: Quote excerpt (truncated), sentiment badge, rating, metadata row (date, source, region)
- Expandable to full feedback
- Spacing: mb-4 between cards
- Padding: p-6
- Maximum width for readability: max-w-4xl

### System Components

**Empty States:**
- Centered icon (large, illustrative)
- Heading: "No feedback yet"
- Body text explaining next steps
- Primary CTA if actionable
- Padding: py-16

**Loading States:**
- Skeleton screens matching content structure
- Pulsing animation (animate-pulse)
- No spinners in data tables - use skeleton rows

**Toast Notifications:**
- Bottom-right positioning
- Auto-dismiss after 5s
- Icon + message + close button
- Slide-in animation from right

**Modals:**
- Centered overlay
- Max width: max-w-2xl
- Padding: p-6
- Header with close button (top-right)
- Footer with action buttons (right-aligned)

---

## Accessibility Standards

- WCAG 2.1 AA compliance mandatory (civic platform requirement)
- All interactive elements: min-h-11 (44px touch target)
- Form inputs: Associated labels, error states with icons + text
- Focus indicators: Visible 2px outline on all interactive elements
- Screen reader announcements for dynamic content updates
- Keyboard navigation: Tab order logical, Esc to close modals
- Skip links: "Skip to main content" at page top

---

## Images

**Admin Dashboard:**
- No hero image - leads directly with KPI stat cards
- Empty state illustrations: Simple line art for "no data" states
- Avatar placeholders: Initials in geometric shapes

**Public Feedback Collection:**
- Hero Section: Full-width background image (h-96) showing civic engagement (community meeting, town hall, diverse citizens)
- Overlay: Semi-transparent treatment with centered content
- Hero content: Heading (text-4xl), subheading (text-xl), CTA button with blurred background (backdrop-blur-md)
- Trust indicators below hero: Partner logos or "Trusted by X residents" with small icon grid

**General:**
- Icon library: Heroicons (outline style for navigation, solid for alerts/status)
- Chart library: Recharts with simple, accessible visualizations
- No decorative images in dashboard - function over form

---

## Animation Strategy

**Minimal, Purposeful Motion:**
- Page transitions: None - instant load for data clarity
- Hover states: Subtle lift (translate-y-0.5) on cards only
- Data updates: Smooth number counting for metrics (use react-countup)
- Filter application: Fade-in new results (200ms duration)
- Modal/drawer: Slide-in from direction (300ms ease-out)
- Loading: Skeleton pulse only, no spinners

**No animations on:**
- Charts/graphs (render instantly)
- Table sorting/filtering
- Form interactions