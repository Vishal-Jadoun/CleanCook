import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { usePlanner } from "../../hooks/usePlanner";
import { useFavorites } from "../../hooks/useFavorites";
import {
  getDailyNutrition,
  normalizeRecipeForPlanner,
} from "../../utils/groceryAggregator";
import BMICalculator from "../../components/BMICalculator/BMICalculator";
import WaterTracker from "../../components/WaterTracker/WaterTracker";
import NutritionWidget from "../../components/NutritionWidget/NutritionWidget";
import FavoritesCard from "../../components/FavoritesCard/FavoritesCard";
import ProfileCard from "../../components/ProfileCard/ProfileCard";
import Toast from "../../components/common/Toast";
import "./Dashboard.css";

const defaultProfile = {
  name: "Aditya Bansal",
  dailyCalories: 2000,
};

function loadDashboardProfile() {
  try {
    const saved = localStorage.getItem("cleancook-profile");
    if (!saved) return defaultProfile;

    const profile = JSON.parse(saved);
    if (!profile) return defaultProfile;

    const calories = Number(profile.dailyCalories);

    return {
      name:
        typeof profile.name === "string" && profile.name.trim()
          ? profile.name.trim()
          : defaultProfile.name,
      dailyCalories:
        Number.isFinite(calories) && calories > 0
          ? calories
          : defaultProfile.dailyCalories,
    };
  } catch {
    return defaultProfile;
  }
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const [profile, setProfile] = useState(loadDashboardProfile);
  const navigate = useNavigate();

  const { user } = useAuth();
  const { weeklyPlan, setMeal, toast, hideToast } = usePlanner();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    function handleStorage(e) {
      if (e.key === "cleancook-profile") {
        setProfile(loadDashboardProfile());
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });

  // Memoize today's nutrition totals so they only recalculate when weeklyPlan or the day changes.
  const todayNutrition = useMemo(
    () => getDailyNutrition(weeklyPlan, todayName),
    [weeklyPlan, todayName]
  );

  // Keep targets object reference stable for React.memo(NutritionWidget).
  const nutritionTargets = useMemo(
    () => ({
      calories: profile.dailyCalories,
      protein: 120,
      carbs: 250,
      fat: 65,
    }),
    [profile.dailyCalories]
  );

  const hasSavedProfile = Boolean(localStorage.getItem("cleancook-profile"));
  const displayName = hasSavedProfile ? profile.name : user?.name || profile.name;
  const greeting = getGreeting();
  const initial = displayName.charAt(0).toUpperCase() || "A";
  const caloriePercent = Math.round(
    (todayNutrition.calories / Math.max(profile.dailyCalories, 1)) * 100
  );

  function handleAddFavoriteToPlan(recipe) {
    const parsedCalories = parseInt(recipe.calories, 10);
    const mealInput = {
      ...recipe,
      calories: Number.isFinite(parsedCalories) ? parsedCalories : 450,
    };
    const normalizedMeal = normalizeRecipeForPlanner(mealInput);

    const todayMeals = weeklyPlan[todayName]?.meals || {};
    const openSlot =
      ["breakfast", "lunch", "dinner"].find((slot) => !todayMeals[slot]) ||
      "lunch";

    setMeal(todayName, openSlot, normalizedMeal);
  }

  return (
    <section id="dashboard-page" className="dashboard-page">
      <div className="dashboard">
        <header className="dashboard-header">
          <div>
            <h1>
              {greeting}, <span>{displayName}!</span> 👋
            </h1>
            <p>Welcome to your personal wellness and meal planning hub.</p>
          </div>

          <Link
            to="/profile"
            className="dashboard-profile"
            aria-label="View user profile"
          >
            <div className="profile-circle">{initial}</div>
            <span aria-hidden="true">⌄</span>
          </Link>
        </header>

        {/* Bento Summary Grid */}
        <div className="summary-cards">
          <article className="summary-card calories-card">
            <div className="summary-icon" aria-hidden="true">
              🔥
            </div>

            <div className="summary-content">
              <h3>Calories — {todayName}</h3>

              <div className="summary-number">
                {todayNutrition.calories.toLocaleString()}
              </div>

              <p>/ {profile.dailyCalories.toLocaleString()} kcal target</p>

              <progress
                className="dashboard-calorie-progress"
                value={Math.min(caloriePercent, 100)}
                max="100"
                aria-label="Daily planned calories compared with your saved profile goal"
              />

              <span className="progress-text">
                {caloriePercent}% of your saved goal
              </span>

              <small className="dashboard-note">
                {todayNutrition.calories > 0
                  ? `Live intake from your ${todayName} meal plan. The target comes from your saved Profile.`
                  : `No meals planned for ${todayName} yet. Add meals in your Weekly Planner.`}
              </small>
            </div>
          </article>

          <WaterTracker />

          <BMICalculator />
        </div>

        {/* Modular Nutrition Widget */}
        <NutritionWidget
          nutrition={todayNutrition}
          targets={nutritionTargets}
          isSample={false}
        />

        {/* Bottom Section */}
        <div className="bottom-section">
          <section className="favorites-section">
            <div className="section-title">
              <h2>Saved Favorites</h2>
              <Link to="/recipes">Browse recipes</Link>
            </div>

            <p className="dashboard-note">
              Your favorite recipes from CleanCook — view details or add them directly to today's plan.
            </p>

            {favorites.length === 0 ? (
              <div className="favorites-empty">
                <p>No favorite recipes saved yet.</p>
                <Link to="/recipes" className="favorites-empty-link">
                  Discover recipes
                </Link>
              </div>
            ) : (
              <div className="favorite-items">
                {favorites.map((recipe) => (
                  <FavoritesCard
                    key={recipe.id}
                    image={recipe.image}
                    tag={recipe.category || recipe.area || "Healthy"}
                    title={recipe.name}
                    description={
                      recipe.area
                        ? `${recipe.area} • ${recipe.category || "Healthy"}`
                        : `Saved ${recipe.category || "Healthy"} recipe`
                    }
                    calories={recipe.calories || "450"}
                    time={recipe.prepTime || "25"}
                    protein=""
                    isFavorite={isFavorite(recipe.id)}
                    onToggleFavorite={() => toggleFavorite(recipe)}
                    onViewRecipe={() => navigate(`/recipe/${recipe.id}`)}
                    onAddToPlan={() => handleAddFavoriteToPlan(recipe)}
                  />
                ))}
              </div>
            )}
          </section>

          <div className="dashboard-sidebar">
            <ProfileCard />

            <section className="activity-section">
              <div className="section-title">
                <h2>Quick Actions</h2>
              </div>

              <Link className="dashboard-action" to="/profile">
                👤 Edit your profile and health goals
              </Link>

              <Link className="dashboard-action" to="/planner">
                📅 Open 7-day weekly meal planner
              </Link>

              <Link className="dashboard-action" to="/recipes">
                🥗 Explore healthy recipes catalog
              </Link>

              <Link className="dashboard-action" to="/shopping">
                🛒 View smart grocery checklist
              </Link>

              <p className="dashboard-note">
                Profile updates persist across page reloads and browser sessions.
              </p>
            </section>
          </div>
        </div>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={hideToast} />
      )}
    </section>
  );
}

export default Dashboard;
