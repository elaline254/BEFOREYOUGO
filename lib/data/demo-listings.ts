export type DemoListing = {
  id: string;
  title: string;
  price: number;
  category: string;
  categorySlug: string;
  county: string;
  condition: string;
  icon: string;
};

// UI-only examples. This is not live inventory and must never be presented as real seller stock.
export const demoListings: DemoListing[] = [
  { id: "sample-1", title: "Study desk", price: 2500, category: "Furniture & bedding", categorySlug: "furniture-bedding", county: "Kisii", condition: "Good", icon: "🪑" },
  { id: "sample-2", title: "Single-burner cooker", price: 1800, category: "Cooking & kitchen", categorySlug: "cooking-kitchen", county: "Kisii", condition: "Good", icon: "🍳" },
  { id: "sample-3", title: "Scientific calculator", price: 900, category: "Books & learning", categorySlug: "books-learning", county: "Kisumu", condition: "Like New", icon: "🧮" },
  { id: "sample-4", title: "Laptop stand", price: 1200, category: "Electronics & computers", categorySlug: "electronics", county: "Nairobi", condition: "Good", icon: "💻" },
  { id: "sample-5", title: "Bedside table", price: 1500, category: "Furniture & bedding", categorySlug: "furniture-bedding", county: "Kisii", condition: "Fair", icon: "🗄️" },
  { id: "sample-6", title: "Backpack", price: 800, category: "Clothing & personal", categorySlug: "clothing-personal", county: "Nakuru", condition: "Good", icon: "🎒" },
];
