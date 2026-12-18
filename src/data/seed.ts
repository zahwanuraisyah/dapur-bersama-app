import type { Category, Profile, Recipe, RecipeComment } from '@/lib/types';
import { seedImages } from './seedImages';

export const categories: Category[] = [
  { id: "breakfast", name: "Breakfast", icon: "sunny-outline" },
  { id: "main-course", name: "Main Course", icon: "restaurant-outline" },
  { id: "soup", name: "Soup", icon: "nutrition-outline" },
  { id: "snack", name: "Snack", icon: "pizza-outline" },
  { id: "drink", name: "Drink", icon: "cafe-outline" },
  { id: "dessert", name: "Dessert", icon: "ice-cream-outline" },
  { id: "healthy", name: "Healthy", icon: "fitness-outline" },
  { id: "vegetarian", name: "Vegetarian", icon: "leaf-outline" },
];

export const seedProfiles: Profile[] = [
  { id: "user-nadia", email: "nadia@dapurbersama.id", fullName: "Nadia Putri", username: "nadiacooks", city: "Jakarta", bio: "Home cook sharing everyday Indonesian comfort food and quick weekday bowls.", avatarUrl: seedImages.nadia },
  { id: "user-bima", email: "bima@dapurbersama.id", fullName: "Bima Pratama", username: "bimakitchen", city: "Bandung", bio: "Weekend grill & soup enthusiast. Always experimenting with fresh herbs.", avatarUrl: seedImages.bima },
  { id: "user-raka", email: "raka@dapurbersama.id", fullName: "Raka Wijaya", username: "rakacooks", city: "Surabaya", bio: "Breakfast lover. Eggs, toast, and strong coffee to start the day.", avatarUrl: seedImages.rizky },
  { id: "user-sari", email: "sari@dapurbersama.id", fullName: "Sari Dewi", username: "saribakes", city: "Yogyakarta", bio: "Dessert maker for family gatherings and sweet afternoon breaks.", avatarUrl: seedImages.sinta },
  { id: "user-dimas", email: "dimas@dapurbersama.id", fullName: "Dimas Arya", username: "dimasdrinks", city: "Semarang", bio: "Cafe-style drinks and smoothies made simple at home.", avatarUrl: seedImages.rizky },
];

const ingredients = (items: [string, string, string][]) =>
  items.map(([name, quantity, unit], index) => ({
    id: `ing-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name, quantity, unit, sortOrder: index + 1,
  }));
const steps = (items: string[]) =>
  items.map((description, index) => ({ id: `step-${index + 1}`, description, sortOrder: index + 1 }));

export const seedRecipes: Recipe[] = [
  {
    id: "nasi-goreng-kampung-spesial", authorId: "user-nadia", categoryId: "main-course", title: "Nasi Goreng Kampung Spesial",
    description: "Smoky wok-fried rice with shallots, garlic, sweet soy sauce, and a crispy sunny-side egg.", imageUrl: seedImages.nasiGoreng,
    prepMinutes: 10, cookMinutes: 15, servings: 2, difficulty: "Easy", rating: 4.9,
    ingredients: ingredients([["Garlic", "3", "cloves"], ["Olive oil", "2", "tbsp"], ["Cold cooked rice", "2", "plates"], ["Eggs", "2", "pcs"], ["Shallots", "5", "pcs"], ["Red bird chili", "5", "pcs"], ["Sweet soy sauce", "2", "tbsp"], ["Salt", "1", "tsp"]]),
    steps: steps(["Prepare and chop all fresh ingredients evenly.", "Cook over medium heat until fragrant and tender.", "Add the rice and toss over high heat so every grain is coated.", "Season with sweet soy sauce and salt, then fry for 3-4 minutes.", "Top with a crispy sunny-side egg and serve warm."]),
    likesCount: 248, savesCount: 143, commentsCount: 2, createdAt: "2026-12-13T12:00:00.000Z", recommended: true,
  },
  {
    id: "crispy-sesame-tofu-bowl", authorId: "user-nadia", categoryId: "vegetarian", title: "Crispy Sesame Tofu Bowl",
    description: "Golden tofu, crunchy vegetables, and a sweet sesame glaze over warm rice.", imageUrl: seedImages.ayamRica,
    prepMinutes: 15, cookMinutes: 12, servings: 2, difficulty: "Easy", rating: 4.7,
    ingredients: ingredients([["Firm tofu", "300", "gram"], ["Sesame seeds", "1", "tbsp"], ["Soy sauce", "2", "tbsp"], ["Honey", "1", "tbsp"], ["Cucumber", "1", "pcs"], ["Cooked rice", "2", "plates"]]),
    steps: steps(["Press and cube the tofu, then coat lightly with cornstarch.", "Pan-fry until crisp and golden on all sides.", "Glaze with soy sauce and honey, sprinkle sesame seeds.", "Serve over rice with fresh cucumber and greens."]),
    likesCount: 176, savesCount: 98, commentsCount: 0, createdAt: "2026-12-12T09:00:00.000Z",
  },
  {
    id: "poached-egg-avocado-toast", authorId: "user-raka", categoryId: "breakfast", title: "Poached Egg Avocado Toast",
    description: "Crisp sourdough topped with smashed avocado, a soft poached egg, and chili flakes.", imageUrl: seedImages.hero,
    prepMinutes: 8, cookMinutes: 6, servings: 1, difficulty: "Easy", rating: 4.7,
    ingredients: ingredients([["Sourdough slice", "1", "slices"], ["Avocado", "1", "pcs"], ["Egg", "1", "pcs"], ["Lemon juice", "1", "tsp"], ["Chili flakes", "1", "tsp"]]),
    steps: steps(["Toast the sourdough until crisp.", "Smash avocado with lemon juice and a pinch of salt.", "Poach the egg for 3 minutes in barely simmering water.", "Assemble, sprinkle chili flakes, and serve right away."]),
    likesCount: 154, savesCount: 87, commentsCount: 0, createdAt: "2026-12-13T01:00:00.000Z",
  },
  {
    id: "berry-chia-oat-smoothie-bowl", authorId: "user-raka", categoryId: "healthy", title: "Berry Chia Oat Smoothie Bowl",
    description: "Thick blended berries and oats topped with fresh fruit and crunchy granola.", imageUrl: seedImages.brownies,
    prepMinutes: 10, cookMinutes: 0, servings: 1, difficulty: "Easy", rating: 4.6,
    ingredients: ingredients([["Mixed berries", "150", "gram"], ["Rolled oats", "40", "gram"], ["Chia seeds", "1", "tbsp"], ["Greek yogurt", "100", "gram"], ["Honey", "1", "tbsp"]]),
    steps: steps(["Blend berries, oats, yogurt, and honey until thick.", "Stir in chia seeds and rest for 5 minutes.", "Pour into a bowl and add your favorite toppings."]),
    likesCount: 132, savesCount: 76, commentsCount: 0, createdAt: "2026-12-12T02:00:00.000Z",
  },
  {
    id: "creamy-garlic-butter-salmon", authorId: "user-bima", categoryId: "main-course", title: "Creamy Garlic Butter Salmon",
    description: "Pan-seared salmon fillets in a silky garlic butter sauce with fresh herbs.", imageUrl: seedImages.ayamBakar,
    prepMinutes: 10, cookMinutes: 15, servings: 2, difficulty: "Medium", rating: 4.9,
    ingredients: ingredients([["Salmon fillets", "2", "pcs"], ["Butter", "2", "tbsp"], ["Garlic", "4", "cloves"], ["Cooking cream", "150", "ml"], ["Parsley", "1", "tbsp"]]),
    steps: steps(["Season and sear the salmon skin-side down until crisp.", "Melt butter and saute garlic until fragrant.", "Add cream, simmer gently, and spoon over the salmon.", "Finish with parsley and serve with rice or potatoes."]),
    likesCount: 211, savesCount: 129, commentsCount: 0, createdAt: "2026-12-11T11:00:00.000Z", recommended: true,
  },
  {
    id: "soto-ayam-lamongan", authorId: "user-bima", categoryId: "soup", title: "Soto Ayam Lamongan",
    description: "Golden chicken soup with koya, boiled egg, vermicelli, and a fresh chili sambal.", imageUrl: seedImages.soto,
    prepMinutes: 25, cookMinutes: 45, servings: 5, difficulty: "Medium", rating: 4.8,
    ingredients: ingredients([["Whole chicken", "1", "pcs"], ["Shallots", "8", "pcs"], ["Garlic", "5", "cloves"], ["Turmeric", "3", "pcs"], ["Lemongrass", "2", "pcs"], ["Vermicelli", "100", "gram"], ["Boiled eggs", "5", "pcs"]]),
    steps: steps(["Simmer the chicken until tender, then shred the meat.", "Saute the spice paste with lemongrass until fragrant.", "Add the paste to the broth and season to taste.", "Assemble bowls with vermicelli, chicken, and egg.", "Pour over hot broth and top with koya and fried shallots."]),
    likesCount: 194, savesCount: 110, commentsCount: 0, createdAt: "2026-12-10T04:00:00.000Z",
  },
  {
    id: "iced-matcha-oat-cloud-latte", authorId: "user-dimas", categoryId: "drink", title: "Iced Matcha Oat Cloud Latte",
    description: "Ceremonial matcha whisked smooth over oat milk with a light creamy cloud.", imageUrl: seedImages.welcome,
    prepMinutes: 5, cookMinutes: 0, servings: 1, difficulty: "Easy", rating: 4.8,
    ingredients: ingredients([["Matcha powder", "2", "tsp"], ["Warm water", "60", "ml"], ["Oat milk", "180", "ml"], ["Honey", "1", "tbsp"], ["Ice cubes", "1", "pcs"]]),
    steps: steps(["Whisk matcha with warm water until smooth and frothy.", "Fill a glass with ice and oat milk.", "Pour the matcha slowly over the top and stir before drinking."]),
    likesCount: 143, savesCount: 69, commentsCount: 0, createdAt: "2026-12-09T08:00:00.000Z",
  },
  {
    id: "warm-dark-chocolate-lava-cake", authorId: "user-sari", categoryId: "dessert", title: "Warm Dark Chocolate Lava Cake",
    description: "Rich molten-center chocolate cake baked just until the edges are set.", imageUrl: seedImages.brownies,
    prepMinutes: 15, cookMinutes: 12, servings: 4, difficulty: "Medium", rating: 4.9,
    ingredients: ingredients([["Dark chocolate", "150", "gram"], ["Butter", "100", "gram"], ["Eggs", "2", "pcs"], ["Sugar", "80", "gram"], ["Flour", "40", "gram"]]),
    steps: steps(["Melt chocolate and butter together until glossy.", "Whisk eggs and sugar, then fold in the chocolate.", "Add flour and divide into greased ramekins.", "Bake at 200C for 10-12 minutes and serve warm."]),
    likesCount: 226, savesCount: 151, commentsCount: 0, createdAt: "2026-12-08T13:00:00.000Z",
  },
  {
    id: "honey-banana-fritters", authorId: "user-sari", categoryId: "snack", title: "Honey Banana Fritters",
    description: "Crisp fried bananas with a light honey glaze, best eaten warm.", imageUrl: seedImages.ayamGeprek,
    prepMinutes: 10, cookMinutes: 15, servings: 4, difficulty: "Easy", rating: 4.6,
    ingredients: ingredients([["Ripe bananas", "8", "pcs"], ["Flour", "100", "gram"], ["Rice flour", "2", "tbsp"], ["Sugar", "1", "tbsp"], ["Honey", "2", "tbsp"]]),
    steps: steps(["Mix flours, sugar, salt, and water into a thick batter.", "Dip each banana into the batter.", "Fry until golden and crisp.", "Brush with honey and serve warm."]),
    likesCount: 98, savesCount: 44, commentsCount: 0, createdAt: "2026-12-07T08:00:00.000Z",
  },
];

export const seedComments: RecipeComment[] = [
  {
    id: 'comment-1', recipeId: 'nasi-goreng-kampung-spesial', authorId: 'user-bima',
    body: 'Made this for dinner last night! Using day-old rice really gave it that authentic smoky texture.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'comment-2', recipeId: 'nasi-goreng-kampung-spesial', authorId: 'user-nadia',
    body: 'Tip: add a small squeeze of calamansi lime right before serving if you like a bright finish!',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
];
