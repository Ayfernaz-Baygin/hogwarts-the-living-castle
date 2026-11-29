# Hogwarts – The Living Castle

An interactive, animated Harry Potter wiki built with React and Vite. Characters, spells, potions and books are loaded live from the public [PotterDB API](https://potterdb.com) and presented as rooms of an enchanted castle.

- **Repository:** <https://github.com/Ayfernaz-Baygin/hogwarts-the-living-castle>
- **Live demo:** <https://hogwarts-the-living-castle.vercel.app>

---

## About the Project

*Hogwarts – The Living Castle* is a single-page application developed as a university midterm project. Each section of the site is designed as a place inside Hogwarts: the characters hang in an enchanted portrait gallery, the books stand on the shelves of a 3D library, the houses open from the Great Hall into their own common rooms, and the Sorting Hat sorts visitors with a short quiz.

The content comes from the PotterDB REST API. Local data files only hold presentation details, such as which characters to feature, filter options, house colours and the Sorting Hat questions. They do not invent character, spell, potion or book data.

The source code is written to be readable for beginners and is commented in Turkish.

## Features

- **Live API data:** characters, spells, potions, books and book chapters are fetched from PotterDB, with loading skeletons, friendly error messages and a **Try again** button.
- **Search, filters and pagination:**
  - Spells can be searched by name or incantation and filtered by category.
  - Potions can be searched by name or effect and filtered by difficulty.
  - The Characters gallery can be searched by name and filtered by house; this filtering runs in the browser over the loaded portraits.
  - Spell and potion searches are debounced, so an API request is sent only after typing stops.
- **Shareable URLs:** search terms, filters and the current page are stored in the URL (`?search=…&category=…&page=2`). Refreshing the page, sharing the link and the browser's back/forward buttons all keep the same view.
- **Favorites:** characters, spells, potions and books can be added with a heart button. Favorites are saved in `localStorage`, counted in the navbar badge and listed on the Favorites page.
- **Nox / Lumos themes:**
  - A dark "Nox" theme and a light parchment "Lumos" theme, switched from the navbar.
  - The choice is saved and applied before React loads, so the page does not flash the wrong theme.
- **Sorting Hat quiz:**
  - Seven questions, each answer adding a point to one house.
  - An animated, photo-based Sorting Hat that greets the visitor, reacts while thinking and announces the result with a house-specific ceremony.
- **Cinematic pages:** animated entrances for the Characters gallery, the Books library, the Great Hall and the common rooms; a 3D book with page turning; a potion atelier; and a living spellbook. Most entrances play only when arriving from another page.
- **Ambient extras:** an optional magic-wand cursor trail and optional background music. Both are toggled with on-screen buttons and remembered between visits.
- **Responsive design:** layouts for phones, tablets and desktops. Below 1280 px the navbar collapses into a menu button.
- **Accessibility:**
  - Semantic landmarks and headings, alt text and labelled controls.
  - Visible keyboard focus, and focus moved to new content in the Sorting Hat quiz.
  - Support for the operating system's **reduced motion** setting.
- **Route-based code splitting:** each page is loaded on demand with `React.lazy` and `Suspense`.
- **404 page:** unknown addresses show a themed "Lost in the Corridors" page.

## Pages and Navigation

| Route | Page | Description |
|---|---|---|
| `/` | Home | Night-time castle hero video; an entrance sequence (the doors open onto the Great Hall) that plays once when scrolled into view; animated discovery cards leading to the main sections; and a Dumbledore scene with a glowing wand. |
| `/characters` | Characters | Enchanted portrait gallery of 27 featured characters (loaded in one API request), with name search and house filter. |
| `/characters/:slug` | Character Detail | Character's portrait, house, species, blood status, patronus, aliases and other details from PotterDB. Fields with no value are hidden. |
| `/spells` | Spells | Spellbook of all spells, with search by name or incantation, category filter and pagination. |
| `/potions` | Potions | Potion atelier, with search by name or effect, difficulty filter and pagination. |
| `/books` | Books | 3D library shelf showing the seven Harry Potter books. |
| `/books/:slug` | Book Detail | The selected book opens on the shelf: cover, details and chapter list, with page turning. |
| `/houses` | Houses | The Great Hall with the four house banners, crests and doors. |
| `/houses/:id` | Common Room | Common room of Gryffindor, Slytherin, Ravenclaw or Hufflepuff: crest, values, founder, member count and a portrait wall of well-known members. |
| `/sorting-hat` | Sorting Hat | Seven-question sorting quiz with an animated hat and a house result. |
| `/favorites` | Favorites | All saved favorites, grouped by type, with remove buttons. |
| `*` | Not Found | Themed 404 page. |

The navbar links to every main page and shows the favorites count. On smaller screens the links, the theme switch and the wand/music controls move into the mobile menu.

## Technologies Used

| Technology | Purpose |
|---|---|
| **React 19** | Component-based user interface, hooks (`useState`, `useEffect`, `useRef`, custom hooks) and the Context API for favorites, theme and music. |
| **JavaScript (ES modules, JSX)** | Application language; the project does not use TypeScript. |
| **Vite 8** | Development server with hot module replacement, and production bundling. |
| **Tailwind CSS 4** | Utility-first styling through the official `@tailwindcss/vite` plugin. Theme colours are defined as CSS variables, and larger custom scenes and animations live in `src/index.css`. |
| **React Router 7** (`react-router-dom`) | Client-side routing, dynamic routes (`:slug`, `:id`), `NavLink` active states and URL search parameters. |
| **Framer Motion** | Page transitions, navbar and menu animations, staggered entrances and reduced-motion detection. |
| **Oxlint** | Fast JavaScript/React linter (`npm run lint`). |
| **Google Fonts** | *Cinzel* for headings and *EB Garamond* for body text. |

## API Integration

All content data comes from **PotterDB**:

- **Base URL:** `https://api.potterdb.com/v1`
- **Documentation:** <https://docs.potterdb.com>

| Endpoint | Used for |
|---|---|
| `GET /characters?filter[name_in][]=…` | Characters gallery and the portrait walls in the common rooms. |
| `GET /characters?filter[house_eq]=…` | Member count of each house in the common rooms. |
| `GET /characters/{slug}` | Character Detail page. |
| `GET /spells` | Spells page (`filter[name_cont]` or `filter[incantation_cont]`, `filter[category_eq]`, `page[number]`, `page[size]`). |
| `GET /potions` | Potions page (`filter[name_cont]` or `filter[effect_cont]`, `filter[difficulty_eq]`, pagination). |
| `GET /books` | The seven books on the library shelf. |
| `GET /books/{slug}` and `GET /books/{slug}/chapters` | Book Detail with its chapters. |

How the integration is organised:

- `src/api/client.js` builds every request URL and turns PotterDB's JSON:API responses (`data[].attributes`) into plain objects.
  - Network problems, `404` and `429` responses are turned into readable messages.
- `src/hooks/useFetch.js` is a custom hook that returns `data`, `pagination`, `status`, `error` and a `retry` function.
  - It cancels outdated requests with `AbortController`, so quick typing or page changes never show old results.

**Internet connection required:** the API pages (Characters, Character Detail, Spells, Potions, Books and the member lists in the common rooms) need an internet connection. Character portraits from the API and the Google Fonts are also loaded online.

If PotterDB is unreachable or rate-limits requests, those pages show an error message with a retry button. The Home page, the Great Hall, the house details, the Sorting Hat quiz and the theme work from local files.

## Project Structure

```text
midterm_AyfernazBaygin/
├── public/                  # Static files served as-is
│   ├── audio/               # Background music
│   ├── images/              # Dumbledore cut-out, Sorting Hat, house crests, founders and portraits
│   │   └── houses/SOURCES.md  # Sources of the house images
│   ├── videos/              # Home page videos and posters
│   └── favicon.svg
├── src/
│   ├── api/client.js        # PotterDB URLs, request and response handling
│   ├── components/
│   │   ├── books/           # 3D library shelves, book covers and the open book
│   │   ├── characters/      # Portrait gallery, frames, house filter
│   │   ├── home/            # Hero video scenery
│   │   ├── houses/          # Great Hall, doors, banners, common rooms, portrait walls
│   │   │   └── rooms/       # One scene per house + shared crest
│   │   ├── layout/          # Layout, Navbar, Footer, page loader and transitions
│   │   ├── magic/           # Wand trail, particles, spell smoke
│   │   ├── potions/         # Potion atelier, vials and cards
│   │   ├── spells/          # Spellbook, spell cards and sigils
│   │   └── ui/              # Shared buttons, search bar, pagination, states, toggles
│   ├── context/             # Favorites, theme and music providers
│   ├── data/                # Local presentation data (featured characters, houses, quiz, filters)
│   ├── hooks/               # useFetch, useDebounce, useFavorites, useTheme, useMusic
│   ├── pages/               # Home.jsx, ComingSoon.jsx (404) and one folder per section
│   │                        # (books, characters, favorites, houses, potions, sorting, spells)
│   ├── utils/               # URL search-parameter and navigation helpers
│   ├── App.jsx              # Route definitions
│   ├── main.jsx             # Entry point and providers
│   └── index.css            # Tailwind import, theme colours and custom scenes and animations
├── index.html
├── package.json
└── vite.config.js
```

## Getting Started

### Requirements

- **Node.js `^20.19.0` or `>=22.12.0`.** This range is required by Vite 8, `@vitejs/plugin-react` and Oxlint, according to their `engines` fields.
- **npm**, which is included with Node.js. A version that can read `package-lock.json` v3 (npm 7 or newer) is needed for `npm ci`.
- **A modern browser:** a current version of Chrome, Edge, Firefox or Safari.
- **An internet connection** for the PotterDB API, the API portraits and Google Fonts.

### Installation

Clone the repository and open the project folder:

```bash
git clone https://github.com/Ayfernaz-Baygin/hogwarts-the-living-castle.git
cd hogwarts-the-living-castle
```

Install the exact dependency versions recorded in `package-lock.json`:

```bash
npm ci
```

### Running the Development Server

```bash
npm run dev
```

Vite prints a local address, usually <http://localhost:5173>. Open it in your browser. Changes to the source code appear immediately.

### Production Build

```bash
npm run build
```

The optimised site is written to the `dist/` folder.

### Previewing the Production Build

```bash
npm run preview
```

This serves the contents of `dist/` locally, usually at <http://localhost:4173>, so you can test the production build before deployment. Run `npm run build` first.

> **Hosting note:** the app uses client-side routing. A static host must redirect unknown paths to `index.html` so that direct links such as `/characters/harry-potter` work after a refresh.

## Code Quality

```bash
npm run lint
```

The project is checked with **Oxlint** using the `react` and `oxc` plugins (`.oxlintrc.json`). The rules include the React Rules of Hooks and a check that component files only export components.

Code conventions used in the project:

- Small, reusable components and custom hooks.
- A single API module for all requests.
- The URL as the single source of truth for search, filter and page state.
- Turkish comments that explain each step for beginners.

## Acknowledgements

- **[PotterDB](https://potterdb.com)** for the free Harry Potter API that provides the character, spell, potion and book data.
- **[Harry Potter Wiki (Fandom)](https://harrypotter.fandom.com)** for the house crests, founders and common-room portraits, each listed with its source page in [`public/images/houses/SOURCES.md`](public/images/houses/SOURCES.md), and for the Sorting Hat image (`public/images/sorting/sorting-hat.webp`, from [File:Sorting_Hat.png](https://harrypotter.fandom.com/wiki/File:Sorting_Hat.png)).
- **Character portraits and book covers returned by the PotterDB API** are loaded at runtime from their original hosts. They are not stored in this repository.
- **Background videos, music track and Dumbledore image** (`public/videos/`, `public/audio/school-of-magic.mp3`, `public/images/dumbledore-cutout.png`): third-party media. Source information unavailable; to be added.
- **[Google Fonts](https://fonts.google.com)** for the *Cinzel* and *EB Garamond* typefaces.
- **React, Vite, Tailwind CSS, React Router, Framer Motion and Oxlint** and their communities.

*Harry Potter* and all related names, characters and images are trademarks and © of Warner Bros. Entertainment and J.K. Rowling. This is a non-commercial educational project, not affiliated with or endorsed by them. The images, videos and music in `public/` remain the property of their respective rights holders. They are included only to demonstrate this university project and are not covered by any licence of this repository. If you are a rights holder and want a file removed, please open an issue in the repository.
