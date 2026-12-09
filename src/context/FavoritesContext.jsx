import { useState, useEffect } from 'react';
import { FavoritesContext } from './favoritesContextInstance';

function loadFavorites() {
  try {
    const saved = localStorage.getItem('cleancook_favorites');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    return [];
  }
  return [];
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(loadFavorites);

  useEffect(() => {
    try {
      localStorage.setItem('cleancook_favorites', JSON.stringify(favorites));
    } catch {
      return;
    }
  }, [favorites]);

  function getRecipeId(recipe) {
    return String(recipe.id || recipe.idMeal);
  }

  function isFavorite(id) {
    return favorites.some((item) => String(item.id || item.idMeal) === String(id));
  }

  function toggleFavorite(recipe) {
    if (!recipe) return;
    const id = getRecipeId(recipe);
    const exists = isFavorite(id);

    if (exists) {
      setFavorites((prev) =>
        prev.filter((item) => String(item.id || item.idMeal) !== id)
      );
    } else {
      const savedItem = {
        id: id,
        name: recipe.name || recipe.strMeal || 'Recipe',
        image: recipe.image || recipe.strMealThumb || '',
        category: recipe.category || recipe.strCategory || 'Healthy',
        area: recipe.area || recipe.strArea || '',
        calories: recipe.calories || '450 cal',
        prepTime: recipe.prepTime || '25 min',
      };
      setFavorites((prev) => [savedItem, ...prev]);
    }
  }

  function removeFavorite(id) {
    setFavorites((prev) =>
      prev.filter((item) => String(item.id || item.idMeal) !== String(id))
    );
  }

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isFavorite,
        toggleFavorite,
        removeFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
