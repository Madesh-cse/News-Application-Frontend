# Daily Chronicle — Frontend

A modern news reading platform built with Next.js, React, TypeScript, and Tailwind CSS. The frontend provides an editorial-style news experience with article discovery, reader accounts, personalized news, bookmarks, reading history, and AI-powered news intelligence.

## 1. Problems Solved

| Problem | Frontend Solution |
|---|---|
| Readers need a central place to discover news | News homepage with featured, latest, trending, and breaking news sections. |
| Finding relevant articles takes time | Search, category filters, source filters, date filters, sorting, and pagination. |
| Readers have different interests | Personalized news feed based on followed topics. |
| Important articles are difficult to save | Bookmark functionality and a dedicated saved articles page. |
| Readers lose track of previously viewed articles | Reading history with article tracking and history management. |
| Complex news can be difficult to understand | AI News Panel with explanations, summaries, entities, classification, sentiment, and translation. |
| Researching a topic requires visiting multiple websites | AI Research Assistant interface for research questions, sources, images, and citations. |
| Readers need to manage their accounts | Registration, login, profile management, and protected routes. |
| Editorial teams need a dedicated workspace | Dashboard interface with editorial navigation and statistics overview. |

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework and application routing |
| React 19 | Component-based UI development |
| TypeScript | Type safety and maintainable code |
| Tailwind CSS 4 | Responsive styling and UI design |
| Zustand | Global authentication and bookmark state management |
| Lucide React | Icons and interface elements |
| Fetch API | Communication with the backend REST APIs |
| Next.js Image | Image optimization and remote image configuration |

## 3. Architecture

The frontend follows a component-based architecture with separate application routes, reusable UI components, API service modules, state management, and TypeScript types.

```text
                  User / Browser
                        |
                        v
                 Next.js Application
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
      Public Pages  Reader Pages  Dashboard
          |             |             |
          +-------------+-------------+
                        |
                        v
                 React Components
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       Services       Zustand       TypeScript
      (API Calls)     Stores          Types
          |             |             |
          +-------------+-------------+
                        |
                        v
                 Backend REST API
                        |
             +----------+----------+
             |                     |
             v                     v
          MongoDB              AI Service
                                (Backend
                                Integration)
```

### Main Architecture Layers

| Layer | Responsibility |
|---|---|
| `app/` | Application routing, layouts, and page-level rendering. |
| `components/` | Reusable UI components organized by feature. |
| `services/` | Backend API communication and response handling. |
| `store/` | Global authentication and bookmark state using Zustand. |
| `types/` | Shared TypeScript interfaces and API data structures. |
| `styles/` | Global styles and reusable animation styles. |

## 4. Core Features and Request Flows

### 4.1 News Homepage

**Route:** `/news`

**Problem:**

Readers need a central location to discover important, recent, and trending news without navigating through multiple pages.

**Request Flow:**

1. The news page requests featured, latest, and trending articles.
2. It retrieves available categories.
3. Article information is rendered using reusable news components.
4. Readers can navigate to individual articles or explore different news sections.

**Main Components:**

- `NewsHeader`
- `BreakingNews`
- `FeaturedNews`
- `TrendingNews`
- `LatestNews`
- `CategorySection`
- `NewsFilters`
- `NewsPagination`
- `NewsFooter`

**Homepage Sections:**

- Featured news
- Breaking news
- Trending news
- Latest articles
- Category-based news sections

### 4.2 News Discovery — Search, Filters, Sorting, and Pagination

**Route:** `/news`

**Problem:**

Readers need to find relevant articles quickly instead of manually browsing the entire news feed.

**Available Discovery Options:**

- Search articles
- Filter by category
- Filter by source
- Filter by date range
- Sort by newest
- Sort by oldest
- Sort by popularity
- Sort by least popularity
- Paginated article results

**Request Flow:**

1. The reader selects search criteria or filters.
2. The page reads the selected URL search parameters.
3. The article service constructs the API query.
4. The backend returns matching articles and pagination information.
5. The frontend displays the filtered results.

### 4.3 Article Details Page

**Route:** `/news/[slug]`

**Problem:**

Readers need a dedicated reading experience with complete article information and related news features.

**Request Flow:**

1. The frontend receives the article slug from the route.
2. The article service requests the corresponding article.
3. Article information is displayed in an editorial-style reading layout.
4. Related and trending articles can be presented.
5. Reading history tracking records article visits.
6. The AI News Panel provides additional article intelligence.

**Features:**

- Article title and content
- Article image
- Author and publication information
- Estimated reading time
- Trending and related articles
- Bookmark functionality
- Reading history tracking
- AI News Panel
- Article access component

### 4.4 AI News Intelligence Panel

**Location:** Article details page

**Problem:**

Readers may need additional context to understand complex news articles, identify important entities, or read content in another language.

**Request Flow:**

1. The reader opens an article.
2. The AI News Panel receives the article ID.
3. The reader selects an AI feature.
4. The frontend sends an authenticated request through the AI service module.
5. The backend processes the request using the AI service.
6. The frontend displays the structured AI response.

**Available AI Features:**

| Feature | Description |
|---|---|
| Explain | Explains articles at beginner, intermediate, and expert levels. |
| Entities | Extracts people, organizations, companies, locations, dates, and figures. |
| Topics | Displays AI-generated article classification. |
| Sentiment | Analyzes the sentiment associated with the reported event. |
| Translate | Translates news between English and Tamil. |
| Summaries | Displays short, medium, and detailed summaries. |

**AI Service Functions:**

- `explainArticle()`
- `extractArticleEntities()`
- `classifyArticle()`
- `analyzeArticleSentiment()`
- `translateArticle()`

**Important Integration Detail:**

The frontend communicates with the application backend. The backend is responsible for connecting to the separate AI service.

### 4.5 User Authentication

**Routes:**

- `/login`
- `/register`

**Problem:**

Readers need secure accounts to access personalized features and manage their saved content.

**Registration Flow:**

1. The user enters their name, email, and password.
2. The frontend validates required fields and password requirements.
3. The user must accept the terms.
4. The frontend sends the registration request to the backend.
5. The response is displayed to the user.
6. After successful registration, the user can sign in.

**Login Flow:**

1. The user enters their credentials.
2. The frontend sends an authentication request.
3. The backend validates the credentials.
4. On successful authentication, the frontend stores the access token and user information in session storage through Zustand.
5. The authentication state is updated.
6. The user can access authenticated features.

**Authentication Management:**

The application uses:

- `auth.store.ts`
- `auth-provider.tsx`
- `protected-route.tsx`

The authentication provider initializes the stored session and verifies the token against the backend.

The protected route component checks authentication status and permitted user roles before rendering protected content.

**Supported User Roles:**

- `admin`
- `editor`
- `reader`

### 4.6 Bookmark Management

**Routes:**

- Bookmark functionality on article pages
- `/saved`

**Problem:**

Readers need a convenient way to save important articles and access them later.

**Request Flow:**

1. The reader clicks the bookmark button.
2. The frontend checks authentication.
3. The bookmark store sends an authenticated request.
4. The backend creates or removes the bookmark.
5. The Zustand store updates the bookmark state.
6. The saved articles page displays the reader's bookmarked articles.

**Features:**

- Add bookmarks
- Remove bookmarks
- Check bookmark status
- View saved articles
- Paginated bookmark results
- Optimistic UI updates

**Main Files:**

- `BookmarkButton.tsx`
- `bookmark.service.ts`
- `bookmark.store.ts`

### 4.7 Reading History

**Route:** `/reading-history`

**Problem:**

Readers need to revisit articles they have previously opened.

**Request Flow:**

1. The reader opens an article.
2. `ReadingHistoryTracker` records the article visit.
3. The frontend sends the article ID to the backend.
4. The backend stores the reading history.
5. The reading history page retrieves and displays previously viewed articles.

**Features:**

- Automatically track article visits.
- Retrieve reading history.
- Paginated history.
- Remove individual history records.
- Clear reading history.

**Main Files:**

- `ReadingHistoryTracker.tsx`
- `ReadingHistoryClient.tsx`
- `reading-history.service.ts`

### 4.8 Personalized News Feed

**Routes:**

- `/personalized`
- `/personalized/topics`

**Problem:**

Readers may be interested in specific subjects and need a news feed that focuses on their selected topics.

**Request Flow:**

1. The authenticated reader manages their followed topics.
2. The frontend sends topic information to the backend.
3. The backend manages topic records and article matching.
4. The personalized article service retrieves matched articles.
5. The frontend displays articles with matched topics and relevance scores.
6. Readers can update article status.

**Topic Management:**

- Create topics
- Update topic names and keywords
- Activate or deactivate topics
- Delete topics

**Personalized Article Features:**

- Matched topics
- Relevance score
- Match reason
- Unread status
- Read status
- Dismissed status
- Search and status filtering
- Pagination

**Main Components:**

- `ReaderHeader`
- `ReaderSidebar`
- `ReaderShell`
- `MyTopicsSection`

### 4.9 AI Research Assistant

**Route:** `/research`

**Problem:**

Readers need research-based answers without manually searching multiple websites and news articles.

**Request Flow:**

1. The reader enters a research question.
2. The frontend checks authentication.
3. The reader configures research options.
4. The research service sends the request to the backend.
5. The backend executes the AI research workflow.
6. The frontend receives the research response.
7. The interface displays the answer, sources, images, and research details.

**Research Options:**

| Option | Description |
|---|---|
| Internal sources | Include internal news articles. |
| Web sources | Include external web research. |
| Source limits | Configure the maximum number of sources. |
| Time range | Select a research period. |

**Supported Time Ranges:**

- Past 24 hours
- Past week
- Past month
- Past year
- Any time

**Research Interface Sections:**

- Answer
- Sources
- Images
- Details

**Additional UI Features:**

- Suggested research questions
- Copy answer
- Source links
- Reading size controls
- Follow-up question support through research response data

**Main Service:**

`research.service.ts`

### 4.10 User Profile

**Route:** `/profile`

**Problem:**

Readers need to manage their account information and credentials.

**Available Operations:**

- Retrieve current user information
- Update profile information
- Update profile image
- Change password

**API Service:**

`user.service.ts`

### 4.11 Regional News

**Route:** `/news/regional/tamil-nadu`

**Problem:**

Readers need access to regional news instead of relying only on general news categories.

The frontend includes a dedicated Tamil Nadu regional news page.

### 4.12 Editorial Dashboard

**Route:** `/dashboard`

**Problem:**

Editorial users need a dedicated workspace to access publication-related information.

**Dashboard Components:**

- Dashboard sidebar
- Dashboard header
- Statistics cards
- Welcome section
- Performance overview
- Editorial insights section

**Statistics Overview:**

- Total articles
- Published articles
- Draft articles
- Total views

The current dashboard UI displays placeholder values for these statistics.

## 5. Application Routes

| Route | Purpose |
|---|---|
| `/` | Main application entry point |
| `/news` | News homepage and article discovery |
| `/news/[slug]` | Individual article details |
| `/news/regional/tamil-nadu` | Tamil Nadu regional news |
| `/login` | User login |
| `/register` | User registration |
| `/profile` | User profile management |
| `/saved` | Saved articles |
| `/reading-history` | Previously viewed articles |
| `/personalized` | Personalized news feed |
| `/personalized/topics` | Reader topic management |
| `/research` | AI Research Assistant |
| `/dashboard` | Editorial dashboard |

## 6. Project Structure

```text
frontend/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── (dashboard)/
│   │   │   └── dashboard/
│   │   │
│   │   ├── (public)/
│   │   │   ├── news/
│   │   │   │   ├── [slug]/
│   │   │   │   └── regional/
│   │   │   │       └── tamil-nadu/
│   │   │   ├── profile/
│   │   │   ├── reading-history/
│   │   │   ├── research/
│   │   │   └── saved/
│   │   │
│   │   ├── (reader)/
│   │   │   └── personalized/
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── ai/
│   │   ├── bookmarks/
│   │   ├── dashboard/
│   │   ├── news/
│   │   │   └── shared/
│   │   ├── providers/
│   │   ├── reader/
│   │   └── reading-history/
│   │
│   ├── services/
│   │   ├── ai.service.ts
│   │   ├── article.service.ts
│   │   ├── bookmark.service.ts
│   │   ├── category.service.ts
│   │   ├── personalizedArticle.service.ts
│   │   ├── reading-history.service.ts
│   │   ├── research.service.ts
│   │   ├── source.service.ts
│   │   ├── user.service.ts
│   │   └── userTopic.service.ts
│   │
│   ├── store/
│   │   ├── auth.store.ts
│   │   └── bookmark.store.ts
│   │
│   ├── styles/
│   │   └── editorial-animations.css
│   │
│   └── types/
│       ├── ai.types.ts
│       ├── article.types.ts
│       ├── reading-history.types.ts
│       ├── research.types.ts
│       └── userTopic.types.ts
│
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 7. State Management

The application uses Zustand for global state management.

### Authentication Store

**File:** `src/store/auth.store.ts`

Manages:

- Authenticated user
- Access token
- Authentication status
- Authentication initialization
- Login session
- Logout
- Session restoration

The access token and user information are stored in browser `sessionStorage`.

### Bookmark Store

**File:** `src/store/bookmark.store.ts`

Manages:

- Saved articles
- Bookmarked article IDs
- Bookmark pagination
- Loading state
- Error state
- Bookmark creation and removal

The bookmark store communicates with the bookmark service and updates the UI state.

## 8. Backend API Integration

The frontend communicates with the Node.js and Express backend through REST APIs.

### API Configuration

The backend API base URL is configured through an environment variable.

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-url/api/v1
```

The repository's `.env.example` currently contains the configured backend API URL.

### Service Layer

| Service | Responsibility |
|---|---|
| `article.service.ts` | Article retrieval, search, filters, sorting, and pagination. |
| `category.service.ts` | Retrieves news categories. |
| `source.service.ts` | Retrieves news sources. |
| `ai.service.ts` | Sends authenticated AI article-processing requests. |
| `research.service.ts` | Submits AI research questions. |
| `bookmark.service.ts` | Manages saved articles. |
| `reading-history.service.ts` | Manages reading history. |
| `personalizedArticle.service.ts` | Retrieves personalized articles and updates their status. |
| `user.service.ts` | Retrieves and updates user profile information. |
| `userTopic.service.ts` | Manages reader topics. |

### Authenticated API Requests

For protected operations, the frontend sends the access token through the HTTP Authorization header.

```http
Authorization: Bearer <access_token>
```

The backend validates the token and processes the requested operation.

## 9. Local Setup and Installation

### Prerequisites

- Node.js
- npm
- Access to the Daily Chronicle backend API

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env.local` file in the frontend project root.

```env
NEXT_PUBLIC_API_BASE_URL=https://your-backend-url/api/v1
```

Replace the example URL with your actual backend API URL.

### Step 4: Start the Development Server

```bash
npm run dev
```

The frontend will run at:

`http://localhost:3000`

### Step 5: Build for Production

```bash
npm run build
```

### Step 6: Start the Production Server

```bash
npm run start
```

### Lint

```bash
npm run lint
```

## 10. Configuration

### Next.js Configuration

The application uses `next.config.ts` for Next.js configuration.

Current configuration includes:

- Cache Components
- Partial prefetching
- Tailwind CSS Turbopack integration
- Remote image host configuration

### Image Configuration

The Next.js image configuration currently allows remote images from:

- `images.moneycontrol.com`
- `www.azosensors.com`

Additional image hosts should be configured in `next.config.ts` when required.

## 11. UI and Design Approach

The application uses an editorial-style design inspired by modern digital news publications.

### Design Characteristics

- Clean editorial layouts
- Serif typography for headlines
- Readable article content
- Structured news sections
- Reusable article cards
- Responsive layouts
- Consistent spacing and typography
- Interactive navigation
- Loading and error states
- Accessible interface controls

### Typography

The application uses different font combinations depending on the page and feature.

Examples include:

- Playfair Display
- Source Serif 4
- Libre Franklin
- Inter
- Libre Caslon Text

### Styling

Tailwind CSS is used for:

- Layouts
- Responsive design
- Spacing
- Typography
- Colors
- Borders
- Animations
- Interactive states

## 12. Security and Access Control

The frontend implements authentication-aware UI behavior.

- Protected routes check the authentication state.
- User roles are checked before protected content is displayed.
- Access tokens are sent through Authorization headers.
- Authentication state is initialized from session storage.
- The authentication provider verifies the stored session with the backend.
- Unauthenticated users are redirected to the login page.
- Users without the permitted role are redirected to the news page.

**Security Note:**

Frontend route protection is not a replacement for backend authorization. The backend must independently validate tokens and enforce permissions for every protected API operation.

## 13. Frontend and Backend Integration Architecture

The frontend is responsible for presentation, user interaction, client-side state, and communication with backend APIs.

```text
                   Reader / Admin
                         |
                         v
                   Next.js Frontend
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
       News UI       Reader UI      Dashboard UI
          |              |              |
          +--------------+--------------+
                         |
                         v
                  Service Layer
                         |
                         v
                Node.js / Express API
                         |
              +----------+----------+
              |                     |
              v                     v
           MongoDB             FastAPI AI Service
                                     |
                              +------+------+
                              |             |
                              v             v
                          OpenAI API    Tavily API
```

### Responsibility Separation

**Frontend:**

- User interface
- Page navigation
- User interactions
- Authentication state
- Bookmark state
- API requests
- Rendering backend and AI responses

**Backend:**

- Authentication and authorization
- Article management
- Database operations
- User management
- Bookmark management
- Reading history
- Topic management
- AI service integration

**AI Service:**

- News explanation
- Entity extraction
- Classification
- Sentiment analysis
- Multilingual processing
- Topic matching
- Research workflow

---

**Daily Chronicle Frontend**

*An editorial-style news platform combining personalized news discovery, intelligent article understanding, and AI-powered research assistance.*
