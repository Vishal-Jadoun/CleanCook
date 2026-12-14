import {
  searchMeals,
  getMealById,
  filterByCategory,
  filterByArea,
  extractIngredients,
} from './mealDbService';

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.resetAllMocks();
});

test('searchMeals returns meals array when api responds ok', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ meals: [{ idMeal: '52772', strMeal: 'Teriyaki Chicken' }] }),
  });

  const meals = await searchMeals('chicken');
  expect(global.fetch).toHaveBeenCalledWith(
    'https://www.themealdb.com/api/json/v1/1/search.php?s=chicken'
  );
  expect(meals).toHaveLength(1);
  expect(meals[0].strMeal).toBe('Teriyaki Chicken');
});

test('searchMeals throws error when response is not ok', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false });
  await expect(searchMeals('chicken')).rejects.toThrow('Failed to fetch recipes');
});

test('getMealById returns first meal object or null', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ meals: [{ idMeal: '52772', strMeal: 'Teriyaki Chicken' }] }),
  });

  const meal = await getMealById('52772');
  expect(meal.idMeal).toBe('52772');

  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ meals: null }),
  });

  const emptyMeal = await getMealById('99999');
  expect(emptyMeal).toBeNull();
});

test('filterByCategory and filterByArea return meals list', async () => {
  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ meals: [{ idMeal: '1', strMeal: 'Paneer Dish' }] }),
  });
  const catMeals = await filterByCategory('Vegetarian');
  expect(catMeals).toHaveLength(1);

  global.fetch.mockResolvedValueOnce({
    ok: true,
    json: async () => ({ meals: [{ idMeal: '2', strMeal: 'Butter Chicken' }] }),
  });
  const areaMeals = await filterByArea('Indian');
  expect(areaMeals).toHaveLength(1);
});

test('extractIngredients reads non-empty ingredients and trims spaces', () => {
  const meal = {
    strIngredient1: ' Chicken ',
    strMeasure1: ' 500g ',
    strIngredient2: '   ',
    strMeasure2: '1 tsp',
    strIngredient3: 'Salt',
    strMeasure3: null,
  };

  const result = extractIngredients(meal);
  expect(result).toEqual([
    { name: 'Chicken', measure: '500g' },
    { name: 'Salt', measure: '' },
  ]);
});
