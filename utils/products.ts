export type ProductInfo = Readonly<{
  name: string;
  price: number;
}>;

export type CatalogProductInfo = Readonly<{
  name: string;
  price: number;
  url: string;
}>;

export function pickRandomItem<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error('Cannot pick a random item from an empty collection.');
  }

  const randomIndex = Math.floor(Math.random() * items.length);

  return items[randomIndex];
}

export function pickRandomUniqueItems<T>(
  items: readonly T[],
  count: number,
): T[] {
  if (count <= 0) {
    throw new Error('The requested number of items must be greater than zero.');
  }

  if (items.length < count) {
    throw new Error(
      `Cannot pick ${count} unique items from a collection of ${items.length} item(s).`,
    );
  }

  const shuffledItems = [...items];

  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledItems[index], shuffledItems[randomIndex]] = [
      shuffledItems[randomIndex],
      shuffledItems[index],
    ];
  }

  return shuffledItems.slice(0, count);
}