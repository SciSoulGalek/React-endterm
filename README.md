# Questlog

Questlog is a React-based game tracking application. Discover games, build a personal library, organize games into collections, track your progress, and access the app as an installable Progressive Web App (PWA).

## Features

- Browse and search the game catalog.
- Filter games by genre, platform, and library status.
- Sort and paginate game results.
- View individual game details.
- Add catalog games to a personal library.
- Track game progress using Want to Play, Playing, Completed, or Dropped statuses.
- Create, edit, and delete custom games in a personal library.
- Create and manage personal collections.
- Add library games to collections and remove them without deleting them from the library.
- Edit collection names, descriptions, and personal notes.
- View collection game counts and individual collection details.
- View gaming statistics on the Dashboard.
- Sign up and log in using email/password or Google.
- Access protected pages such as Library, Collections, Dashboard, and Profile.
- Install Questlog as a standalone app.
- Access previously cached public pages offline.
- See online/offline status and notifications when updates are available.
- Responsive layout for desktop and mobile screens.

## Technologies

- React 19
- Vite
- React Router 7
- Redux Toolkit
- React Redux
- Firebase Authentication
- Cloud Firestore
- JavaScript
- CSS
- Browser localStorage
- Service Workers and Cache Storage
- Web App Manifest
- GitHub Actions
- GitHub Pages

## Installation

Clone the repository:

```bash
git clone https://github.com/SciSoulGalek/React-homework-08.git
cd React-homework-08
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root and configure Firebase:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Run the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## State Management

Questlog uses Redux Toolkit and React Redux for centralized application state management.

The Redux store is organized into feature slices:

- **Games:** manages the game catalog, game details, loading states, errors, and catalog-related operations.
- **Library:** manages the user's personal library, game statuses, and library operations.
- **Collections:** manages personal collections and their associated games.
- **Dashboard:** provides data used to display gaming statistics.

Asynchronous operations are handled with Redux Toolkit's `createAsyncThunk`, which provides pending, fulfilled, and rejected action states.

Selectors provide components with the required state, while memoized selectors help avoid unnecessary recalculations.

Components access the store through custom Redux hooks. This keeps shared application state and asynchronous operations separate from UI components.

## Data and Caching

Questlog uses different storage solutions for catalog data and private user data.

- The game catalog uses a simulated asynchronous API in `src/services/gamesApi.js`, with game records stored in browser `localStorage`.
- Firebase Authentication handles user registration and login.
- Cloud Firestore stores user-specific data, including custom games, library entries, and collections.
- User data is organized under individual user accounts to keep each user's games and collections separate.

The in-memory cache in `src/services/cacheService.js` supports:

- Cache keys for game lists and individual game details.
- A 30-second cache expiration period.
- Reuse of valid cached responses.
- Cache invalidation after relevant data changes.
- Cache version checks to prevent outdated requests from repopulating invalidated entries.

Request identifiers help prevent older asynchronous responses from overwriting newer results.

## Progressive Web App

Questlog includes a Web App Manifest and a Service Worker.

- The manifest defines the app name, standalone display mode, theme colors, and 192px/512px icons.
- The Service Worker precaches the application shell and built JavaScript/CSS chunks.
- Static assets use a cache-first strategy.
- Versioned caches are cleaned up when a new Service Worker activates.
- An update prompt lets users activate available updates.
- Offline navigation falls back to the cached application shell or a dedicated offline page.
- Previously cached public pages, including Home, About, Discover, and Game Details, remain accessible offline.
- Private account features such as Library, Collections, Dashboard, and Profile require an internet connection.
- Online/offline status is displayed in the interface.
- Authentication requests and private authentication data are not stored in the Service Worker's runtime caches.

## Project Structure

```text
public/
├── icons/
├── manifest.json
├── offline.html
└── sw.js
scripts/
├── copy-404.js
└── generate-precache.js
src/
├── components/
├── contexts/
├── hooks/
├── layouts/
├── pages/
├── redux/
│   ├── games/
│   ├── library/
│   ├── collections/
│   └── dashboard/
├── services/
│   ├── authService.js
│   ├── cacheService.js
│   ├── gamesApi.js
│   └── ...
├── firebase.js
├── App.jsx
└── main.jsx
```

## Deployment

The application is deployed to GitHub Pages using GitHub Actions.

Live application: https://scisoulgalek.github.io/React-homework-08/

GitHub repository: https://github.com/SciSoulGalek/React-homework-08

GitHub Pages uses a generated `404.html` file to support direct navigation and page refreshes on React Router routes.

## Author

Galymzhan Ryszhanov

KBTU — Computer Systems and Software

2026