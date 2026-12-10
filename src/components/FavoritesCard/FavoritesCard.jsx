import { useState, memo } from 'react';
import './FavoritesCard.css';

function FavoritesCard({
  icon = '🥗',
  image = '',
  tag = 'Healthy Lunch',
  title = 'Paneer Avocado Salad',
  description = 'Fresh bowl loaded with grilled paneer, ripe avocado, and zesty lemon dressing.',
  calories = '340',
  time = '15',
  protein = '20g',
  isFavorite = true,
  onViewRecipe,
  onAddToPlan,
  onToggleFavorite,
}) {
  const [imgError, setImgError] = useState(false);

  const cleanCalories = String(calories).replace(/\s*(kcal|cal)$/i, '');
  const cleanTime = String(time).replace(/\s*(mins?|minutes?)$/i, '');
  const showImage = Boolean(image) && !imgError;

  return (
    <div className="favorites-card">
      {/* Card Top: Image / Icon + Category Tag + Favorite Heart */}
      <div className="fav-image-container">
        {showImage ? (
          <img
            src={image}
            alt={title}
            className="fav-food-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="fav-food-icon" aria-hidden="true">
            {icon}
          </div>
        )}
        <span className="fav-category-tag">{tag}</span>
        <button
          type="button"
          className="fav-heart-btn"
          aria-label={
            isFavorite
              ? `Remove ${title} from favorites`
              : `Add ${title} to favorites`
          }
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
        >
          {isFavorite ? '❤️' : '🤍'}
        </button>
      </div>

      {/* Card Body */}
      <div className="fav-content">
        <h3 className="fav-title">{title}</h3>
        <p className="fav-description">{description}</p>

        {/* Quick Nutrition & Prep Stats */}
        <div className="fav-meta-stats">
          <span className="fav-stat-pill">
            🔥 <strong>{cleanCalories}</strong> kcal
          </span>
          <span className="fav-stat-pill">
            ⏱️ <strong>{cleanTime}</strong> min
          </span>
          {protein && (
            <span className="fav-stat-pill">
              🍗 <strong>{protein}</strong> protein
            </span>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="fav-actions">
          <button
            type="button"
            className="btn-view-recipe"
            onClick={onViewRecipe}
          >
            View Recipe
          </button>
          <button
            type="button"
            className="btn-add-plan"
            title="Add to Meal Planner"
            onClick={onAddToPlan}
          >
            + Plan
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(FavoritesCard);
