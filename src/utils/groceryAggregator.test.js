import {
  categorizeIngredient,
  aggregateWeeklyIngredients,
  getDailyNutrition,
  normalizeRecipeForPlanner
} from './groceryAggregator';

describe('groceryAggregator utilities', () => {
  describe('categorizeIngredient', () => {
    test('classifies Meat, Dairy, Produce, Fruits, Spices, and Pantry', () => {
      expect(categorizeIngredient('Chicken Breast')).toBe('Meat');
      expect(categorizeIngredient('Greek Yogurt')).toBe('Dairy');
      expect(categorizeIngredient('Fresh Avocado')).toBe('Produce');
      expect(categorizeIngredient('Organic Bananas')).toBe('Fruits');
      expect(categorizeIngredient('Garam Masala')).toBe('Spices');
      expect(categorizeIngredient('Quinoa')).toBe('Pantry');
    });
  });

  describe('aggregateWeeklyIngredients', () => {
    test('merges duplicate ingredients across meals and tracks sources', () => {
      const weeklyPlan = {
        Monday: {
          meals: {
            lunch: {
              name: 'Dish A',
              ingredients: [
                { item: 'Garlic', amount: '2 cloves' },
                { item: 'Chicken Breast', amount: '200g' }
              ]
            },
            dinner: {
              name: 'Dish B',
              ingredients: [{ name: 'garlic', measure: '3 cloves' }]
            }
          }
        },
        Tuesday: { meals: {} }
      };

      const result = aggregateWeeklyIngredients(weeklyPlan);
      const garlic = result.find((i) => i.name.toLowerCase() === 'garlic');
      const chicken = result.find((i) => i.name === 'Chicken Breast');

      expect(garlic).toBeDefined();
      expect(garlic.qty).toBe(2);
      expect(garlic.sources).toEqual(['Dish A', 'Dish B']);
      expect(chicken).toBeDefined();
      expect(chicken.category).toBe('Meat');
    });
  });

  describe('getDailyNutrition', () => {
    test('sums macros across all active meal slots for a day', () => {
      const weeklyPlan = {
        Monday: {
          meals: {
            breakfast: { calories: 300, protein: 15, carbs: 40, fat: 8 },
            lunch: { nutrients: { calories: 500, protein: 35, carbs: 45, fat: 16 } },
            dinner: { calories: 600, protein: 40, carbs: 50, fat: 20 }
          }
        },
        Tuesday: { meals: {} }
      };

      expect(getDailyNutrition(weeklyPlan, 'Monday')).toEqual({
        calories: 1400,
        protein: 90,
        carbs: 135,
        fat: 44
      });
      expect(getDailyNutrition(weeklyPlan, 'Tuesday')).toEqual({
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      });
    });
  });

  describe('normalizeRecipeForPlanner', () => {
    test('normalizes { name, measure } ingredients and default macros', () => {
      const normalized = normalizeRecipeForPlanner({
        id: '1',
        name: 'Butter Chicken',
        ingredients: [{ name: 'Chicken', measure: '500g' }]
      });

      expect(normalized.id).toBe('1');
      expect(normalized.calories).toBe(520);
      expect(normalized.nutrients).toEqual({
        calories: 520,
        protein: 38,
        carbs: 24,
        fat: 28
      });
      expect(normalized.ingredients[0]).toMatchObject({
        name: 'Chicken',
        item: 'Chicken',
        measure: '500g',
        amount: '500g',
        category: 'Meat'
      });
    });
  });
});
