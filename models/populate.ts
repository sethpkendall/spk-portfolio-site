import { mpDB } from "./db";

export async function mpPopulate() {
  const mealId = await mpDB.meals.add({
    title: "Burger Dinner",
    date: new Date(),
    type: "Dinner"
  });
  const foodId1 = await mpDB.foods.add({
    title: "Hamburgers"
  });
  const foodId2 = await mpDB.foods.add({
    title: "French Fries"
  });
  const foodId3 = await mpDB.foods.add({
    title: "Garden Salad"
  });
  await mpDB.recipes.bulkAdd([
    {
        mealId,
        foodId:foodId1
    },
    {
        mealId,
        foodId:foodId2
    },
    {
        mealId,
        foodId:foodId3
    }
  ]);
}
