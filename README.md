<div align="center">

<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
<img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
<img src="https://img.shields.io/badge/React_Router-7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white" />
<img src="https://img.shields.io/badge/Jest-30-C21325?style=for-the-badge&logo=jest&logoColor=white" />
<img src="https://img.shields.io/badge/CSS3-Vanilla-1572B6?style=for-the-badge&logo=css3&logoColor=white" />

# 🥗 CleanCook

### *Eat Clean. Live Well. Cook Smart.*

**CleanCook** is a responsive React web application for discovering healthy recipes via TheMealDB REST API, planning weekly meals, tracking daily nutrition and wellness metrics, and auto-generating smart grocery lists.

> Built with React 19 + Vite 8 + React Router v7 + Context API + Jest as a collaborative 3-member engineering project.

</div>

---

## ✨ Key Features

- 🔍 **Live Recipe Discovery:** Search dishes with 400ms debouncing (`useDebounce`), filter by category or cuisine/area, browse Chef's Featured Bowls, and view paginated results powered by TheMealDB API.
- 📖 **Dynamic Recipe Details (`/recipe/:id`):** Multi-source lookup across Signature Bowls, local datasets, TheMealDB, and DummyJSON, with extracted ingredient checklists, cooking steps, related recipes, favorite toggles, and `+ Add to Planner`.
- ❤️ **Global Favorites & Auth Session:** `FavoritesContext` and `AuthContext` backed by `localStorage` with controlled validation on Login/Signup and navbar user state.
- 📅 **Interactive 7-Day Meal Planner (`/planner`):** Drag-and-drop meal slots (`PlannerSlot`), `MealPicker` modal, custom `AddMealModal`, `MealCard` modal, API Explorer (`axios`), and weekly macro analytics.
- 🛒 **Smart Shopping List (`/shopping`):** Auto-sync ingredients from scheduled meals (`groceryAggregator.js`), aisle grouping, search/filter/sort (`useMemo`), quantity controls, and `.txt` / clipboard export.
- 📊 **Wellness Dashboard & Profile (`/dashboard`, `/profile`):** Live daily calorie/macro widget fed from planned meals (`getDailyNutrition`), interactive BMI Calculator, daily Water Intake tracker, and persistent Profile settings.
- ⚡ **Production Optimizations:** Route-based code splitting (`React.lazy` + `Suspense`), component memoization (`React.memo`, `useMemo`, `useCallback`), `useRef` focus helpers, and Jest unit/integration tests.

---

## 🖥️ Tech Stack

| Technology | Purpose |
|---|---|
| **React 19** | Functional components, hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`) |
| **Vite 8** | Fast dev server, environment variables (`import.meta.env`), code-split production builds |
| **React Router v7** | Client-side SPA routing, dynamic `:id` params, `?category=` query params, 404 fallback |
| **Context API** | Shared global state (`AuthContext`, `FavoritesContext`, `PlannerContext`, `ShoppingContext`) |
| **TheMealDB API (`fetch` & `axios`)** | Live recipe search, category/area filtering, single recipe lookup |
| **Jest & React Testing Library** | Unit, hook, component, and page integration tests |
| **Oxlint & Vercel** | Fast linting and SPA deployment config (`vercel.json`) |

---

## 📁 Project Structure

```text
CleanCook/
├── public/
├── src/
│   ├── __mocks__/                # Static asset mock for Jest
│   ├── assets/                   # Food photography and SVG icons
│   ├── components/               # Reusable UI components & component tests
│   │   ├── AddItemModal/
│   │   ├── AddMealModal/
│   │   ├── BMICalculator/
│   │   ├── CategoryCard/
│   │   ├── DayColumn/
│   │   ├── FavoritesCard/
│   │   ├── Footer/
│   │   ├── MealCard/
│   │   ├── MealPicker/
│   │   ├── Navbar/
│   │   ├── NutritionWidget/
│   │   ├── PlannerSlot/
│   │   ├── ProfileCard/
│   │   ├── RecipeCard/
│   │   ├── SearchBar/
│   │   ├── ShoppingItem/
│   │   ├── ShoppingList/
│   │   ├── WaterTracker/
│   │   └── common/               # Modal, Toast, FormInputs
│   ├── context/                  # Auth, Favorites, Planner, and Shopping contexts
│   ├── data/                     # Signature bowls, curated recipes, categories, seed data
│   ├── hooks/                    # useAuth, useDebounce, useFavorites, usePlanner, useShopping
│   ├── pages/                    # Route-level lazy-loaded pages
│   │   ├── Dashboard/
│   │   ├── Home/
│   │   ├── Login/
│   │   ├── NotFound/
│   │   ├── Planner/
│   │   ├── Profile/
│   │   ├── RecipeDetails/
│   │   ├── Recipes/
│   │   ├── Shopping/
│   │   └── Signup/
│   ├── services/                 # mealDbService.js & API unit tests
│   ├── styles/                   # CSS design tokens (variables.css)
│   ├── utils/                    # groceryAggregator.js
│   ├── App.jsx                   # Lazy routes, Suspense, Context providers
│   └── main.jsx
├── .env.example
├── babel.config.cjs
├── jest.config.cjs
├── jest.setup.js
├── vercel.json
├── vite.config.js
└── package.json
```

---

## 🗺️ Pages & Routes

| Route | Page | Description |
|---|---|---|
| `/` | **Home** | Hero banner, daily inspiration, category cards, day-at-a-glance schedule |
| `/recipes` | **Recipes** | Debounced search, category pills, cuisine filter, pagination, Featured Bowls |
| `/recipe/:id` | **Recipe Details** | Full ingredients, steps, favorite toggle, planner add, related recipes |
| `/planner` | **Planner** | 7-day meal grid, drag-and-drop, MealPicker, API explorer, nutrition analytics |
| `/shopping` | **Shopping** | Planner-synced grocery list, aisle grouping, filter/sort, `.txt`/clipboard export |
| `/dashboard` | **Dashboard** | Live planner calories/macros, BMI Calculator, Water Tracker, saved favorites |
| `/profile` | **Profile** | Persistent user measurements and daily nutrition/water goals |
| `/login` | **Login** | Validated login form, AuthContext session, forgot password flow |
| `/signup` | **Signup** | Account registration form with full field validation |
| `*` | **Not Found** | Fallback 404 page with navigation back to Home |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- npm (bundled with Node.js)

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/Vishal-Jadoun/CleanCook.git

# 2. Navigate into the project directory
cd CleanCook

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp .env.example .env

# 5. Start the development server
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm test` | Run Jest & React Testing Library test suite |
| `npm run test:coverage` | Run Jest tests with code coverage report |
| `npm run lint` | Run Oxlint across `src/` |
| `npm run build` | Build production bundle with lazy-loaded chunks into `dist/` |
| `npm run preview` | Preview production build locally |

---

## ☁️ Deploying to Vercel

CleanCook includes [vercel.json](vercel.json) for SPA client-side route rewrites and [.env.example](.env.example) for environment configuration:

1. Import **`Vishal-Jadoun/CleanCook`** in the [Vercel Dashboard](https://vercel.com/new) (Framework Preset: **Vite**).
2. Add environment variable **`VITE_MEALDB_BASE_URL`** = `https://www.themealdb.com/api/json/v1/1`.
3. Deploy from branch **`main`** (Build Command: `npm run build`, Output Directory: `dist`).

---

## 👥 Team

| Name | GitHub | Module Ownership |
|---|---|---|
| **Vishal Jadoun** | [@Vishal-Jadoun](https://github.com/Vishal-Jadoun) | App Shell, Lazy Routing, Recipe Discovery, TheMealDB API, FavoritesContext, Jest Setup & Discovery Tests |
| **Aditya Bansal** | [@ifakeaddy](https://github.com/ifakeaddy) | AuthContext, Login/Signup, Profile, BMI Calculator, Water Tracker, Nutrition Widget, Live Dashboard |
| **Harnoor Kaur Khakh** | [@HarnoorKaurKhakh](https://github.com/HarnoorKaurKhakh) | 7-Day Meal Planner, Drag & Drop, MealPicker, Smart Shopping List, Grocery Aggregator |

---

## 📄 License

Built for educational purposes as part of Front End Engineering-II (`25CSE0203`).

<div align="center">

Made with ❤️ by the CleanCook Team

</div>
