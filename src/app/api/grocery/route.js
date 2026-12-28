import { route } from '@/lib/api/next-route';
import { createGroceryItem, deleteGroceryItem, updateGroceryItem } from '@/lib/api/grocery';

// Logic and auth checks live in src/lib/api/grocery.js (tested in tests/api).
export const POST = route(updateGroceryItem);
export const PUT = route(createGroceryItem);
export const DELETE = route(deleteGroceryItem);
