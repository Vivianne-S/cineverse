# Cineverse

**Explore beyond the screen.**

Cineverse is a modern movie and TV show discovery application built for a Backend Web Development examination (JavaScript 1). It is inspired by discovery platforms such as Netflix, IMDb, and Letterboxd, with a distinct **Neon Cinematic Dark** visual identity.

## Project overview

Users can search for TV shows and movies, browse structured results, open detailed views, and maintain a personal watchlist. The application is a discovery guide—not a streaming service; there is no video playback.

## Project objectives

- Meet all **G** (pass) examination requirements using the TVMaze API for TV shows.
- Implement all five **VG** extensions: sorting, genre filtering, watchlist, `localStorage` persistence, and a separate `details.html` detail page.
- Extend the app with **TMDB** for movies, unified search, and shared watchlist/filter/sort behavior where appropriate.
- Use vanilla JavaScript (ES6+), semantic HTML5, and CSS3 without frameworks or build tools.
- Keep code readable, separated (API vs. DOM vs. storage), and explainable for oral examination.

## Technology stack

- HTML5, CSS3, vanilla JavaScript (ES6+)
- Native JavaScript modules (`import` / `export`)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [TVMaze API](https://www.tvmaze.com/api) — TV shows (no API key)
- [The Movie Database (TMDB) API](https://developer.themoviedb.org/docs/getting-started) — movies (API key required)
- `localStorage` for watchlist persistence
- Git; target hosting: private GitHub repository `cineverse`

## API responsibilities

| Source   | Role |
|----------|------|
| **TVMaze** | TV show search, show details, episodes. Works without TMDB configuration. |
| **TMDB**   | Movie search, details, genres, posters, and related metadata. Optional at runtime until configured. |

TVMaze and TMDB failures should be handled independently so TV results can still display if TMDB is missing or unavailable.

Mandatory Swedish fallbacks for missing TV data (examination): **"Ingen bild"**, **"Ingen genre"**, **"Inget betyg"**.

## Planned features

Development is phased. The following are **planned**, not necessarily implemented yet:

- Search form and TV show results (name, image, genres, rating)
- Loading and error states for API requests
- TV show detail view and episode list (e.g. `S1E1 Pilot`)
- TMDB movie search and movie details
- Combined search and media-type filtering
- Sort by name (A–Ö) and rating (missing ratings last)
- Genre filter: Alla, Comedy, Drama, Crime, Action, Science-Fiction
- Personal watchlist (add/remove, no duplicates) persisted in `localStorage`
- Separate `details.html` with ID and media type stored in `localStorage`
- Neon Cinematic Dark UI (responsive, accessible focus states, reduced-motion support)
- Navigation areas: Discover, Movies, TV Shows, My Watchlist

Check **Development status** below for what exists in this repository today.

## Design direction — Neon Cinematic Dark

- Deep blacks and purple surfaces, neon pink / magenta / violet accents
- Typography: **Outfit** (headings), **Inter** (body), with system fallbacks
- Cinematic layout, poster-forward cards, glass-style navigation, subtle glow and transitions
- No copied layouts from existing brands; original Cineverse styling

## Local development *(preliminary)*

1. Clone or unzip the project.
2. Open the project folder in your editor.
3. Serve files over HTTP (required for ES modules). **Recommended:** [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) in VS Code — right-click `index.html` → **Open with Live Server** once `index.html` exists.
4. TVMaze-based features will work without TMDB setup once implemented.

*Index page, styles, and scripts will be added in later phases.*

## TMDB configuration

Movies require a TMDB API key (v3). **Do not commit real keys.**

1. Copy `scripts/config.example.js` to `scripts/config.js`.
2. Replace `YOUR_TMDB_API_KEY_HERE` with your key from [TMDB Settings](https://www.themoviedb.org/settings/api).
3. `scripts/config.js` is gitignored; only `config.example.js` is tracked.

How instructors should run the submitted ZIP without exposing personal credentials will be finalized in **Phase 06**. TV show functionality via TVMaze remains independent of TMDB.

## API attribution

- TV data: [TVMaze](https://www.tvmaze.com) — display **"Data från TVmaze"** with a link to https://www.tvmaze.com in the application (to be added in UI phases).
- Movie data: [The Movie Database (TMDB)](https://www.themoviedb.org/). Use TMDB-required attribution, logos, and disclaimers per [TMDB API Terms](https://www.themoviedb.org/api-terms-of-use) when movie features are implemented.

## Development status

| Phase | Description | Status |
|-------|-------------|--------|
| 00 | Project initialization (`README`, `.gitignore`, config example, Git `main`) | Complete |
| 01+ | HTML/CSS foundation, TVMaze, TMDB, VG features, UI polish | Not started |

**Current repository contents:** documentation and example configuration only—no application HTML, CSS, or JavaScript logic yet.

## License

Educational examination project. API data subject to TVMaze and TMDB terms of use.