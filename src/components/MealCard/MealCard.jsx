
import React, { useState, useEffect } from 'react';
import './MealCard.css';

const FAVORITES_STORAGE_KEY = 'cleancook-favorites';

const readFavorites = () => {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getMealKey = (meal) =>
  meal?.id || meal?.idMeal || (meal?.name || meal?.strMeal || '').toLowerCase();

const MealCard = ({ meal, onClose, onExportIngredients }) => {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!meal) {
      setIsFavorite(false);
      return;
    }
    const mealKey = getMealKey(meal);
    const saved = readFavorites();
    setIsFavorite(saved.some((item) => getMealKey(item) === mealKey));
  }, [meal]);

  if (!meal) return null;

  const handleToggleFavorite = () => {
    const mealKey = getMealKey(meal);
    const saved = readFavorites();
    const exists = saved.some((item) => getMealKey(item) === mealKey);

    const updated = exists
      ? saved.filter((item) => getMealKey(item) !== mealKey)
      : [...saved, meal];

    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    setIsFavorite(!exists);
  };

  const calories = meal.nutrients?.calories ?? meal.calories ?? 0;
  const protein = meal.nutrients?.protein ?? meal.protein ?? 0;
  const fat = meal.nutrients?.fat ?? meal.fat ?? 0;
  const carbs = meal.nutrients?.carbs ?? meal.carbs ?? 0;
  const tags = meal.tags || ['Balanced', 'Fresh'];
  const ingredients = meal.ingredients || [];
  const prepTime = meal.prepTime || '20 mins';

  return (
    <div className="meal-card-backdrop" onClick={onClose}>
      <div className="meal-card-modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="meal-hero-container">
          <button className="card-header-btn back" onClick={onClose} type="button" aria-label="Close">
            ←
          </button>

          <img
            src={meal.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'}
            alt={meal.name}
            className="meal-cover-photo"
          />

          <button
            className={`card-header-btn heart ${isFavorite ? 'active' : ''}`}
            onClick={handleToggleFavorite}
            type="button"
            aria-label="Toggle favorite"
          >
            {isFavorite ? '❤' : '♡'}
          </button>
        </div>

        <div className="nutrient-capsules-row">
          <div className="capsule kcal">
            <span className="capsule-label">Kcal</span>
            <span className="capsule-value">{calories}</span>
          </div>
          <div className="capsule protein">
            <span className="capsule-label">Protein</span>
            <span className="capsule-value">{protein}g</span>
          </div>
          <div className="capsule fat">
            <span className="capsule-label">Fat</span>
            <span className="capsule-value">{fat}g</span>
          </div>
          <div className="capsule carbs">
            <span className="capsule-label">Carbs</span>
            <span className="capsule-value">{carbs}g</span>
          </div>
        </div>

        <div className="meal-content-body">
          <h2 className="meal-modal-title">{meal.name}</h2>

          <div className="meal-meta-pills">
            <span className="meta-badge">🔥 {calories} Kcal</span>
            <span className="meta-badge">⏱ {prepTime}</span>
          </div>

          <div className="tags-strip">
            {tags.map((tag, index) => (
              <span key={index} className="meal-category-tag">{tag}</span>
            ))}
          </div>

          <div className="ingredients-card-section">
            <h3 className="section-heading">Ingredients</h3>

            {ingredients.length > 0 ? (
              <ul className="ingredients-checklist">
                {ingredients.map((ing, index) => (
                  <li key={index} className="ingredient-row">
                    <span className="ingredient-name">{ing.item || ing.name}</span>
                    <span className="ingredient-qty">
                      {ing.amount || ing.measure || '1 serving'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="no-ingredients-hint">Standard pantry ingredients required.</p>
            )}
          </div>

          <div className="meal-card-cta-group">
            {onExportIngredients && (
              <button
                className="add-to-cart-cta-btn"
                type="button"
                onClick={() => onExportIngredients(meal)}
              >
                🛒 Add Ingredients to Shopping Cart
              </button>
            )}

            <button className="dismiss-cta-btn" type="button" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(MealCard);
