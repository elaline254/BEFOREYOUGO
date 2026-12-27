export const CATEGORY_PRESENTATION: Record<
  string,
  { icon: string; note: string }
> = {
  "furniture-bedding": {
    icon: "🪑",
    note: "Beds, desks and chairs",
  },
  "electronics-computers": {
    icon: "💻",
    note: "Phones, laptops and gadgets",
  },
  "cooking-kitchen": {
    icon: "🍳",
    note: "Cookers and kitchen essentials",
  },
  "books-learning": {
    icon: "📚",
    note: "Textbooks and learning supplies",
  },
  "clothing-personal": {
    icon: "🎒",
    note: "Clothing and personal items",
  },
  "household-appliances": {
    icon: "🏠",
    note: "Appliances and household essentials",
  },
};

export function getCategoryPresentation(slug: string) {
  return CATEGORY_PRESENTATION[slug] ?? {
    icon: "📦",
    note: "Second-hand essentials",
  };
}
