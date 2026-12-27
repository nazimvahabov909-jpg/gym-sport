import type { CategoryNode } from "@/lib/queries/catalog";

/**
 * Category cards show equipment cut out on white. The two pictures bundled for
 * the old photo tiles have a grey studio backdrop, so product shots stand in.
 */
const CUTOUTS: Record<string, string> = {
  "/media/categories/category1.jpg": "/media/products/252.jpg",
  "/media/categories/category2.jpg": "/media/products/20.jpg",
};

/** The picture for a category card: its own, else its first subcategory's. */
export function categoryImage(category: CategoryNode): string | null {
  const image = category.image ?? category.children.find((child) => child.image)?.image ?? null;
  return image && (CUTOUTS[image] ?? image);
}
