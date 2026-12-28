import { badRequest, isId, isObject, notFound, ok, text, tripExists } from './run.js';
import { deny, wrongPerson } from './guard.js';

/**
 * POST /api/grocery updates one item:
 *  - `isBought`: tick/untick (member; `queuedBy` when sent from the offline outbox)
 *  - `name` / `category`: rename or move to another list (admin)
 */
export async function updateGroceryItem(ctx) {
  const { db, body } = ctx;
  if (!isObject(body)) return deny(ctx, 'toggle') ?? badRequest();

  const editing = body.name !== undefined || body.category !== undefined;
  const denied = deny(ctx, editing ? 'edit' : 'toggle') ?? wrongPerson(ctx);
  if (denied) return denied;
  if (!isId(body.id)) return badRequest();

  const data = {};
  for (const field of ['name', 'category']) {
    if (body[field] === undefined) continue;
    data[field] = text(body[field]);
    if (!data[field]) return badRequest('Name and category are required');
  }
  if (body.isBought !== undefined) {
    if (typeof body.isBought !== 'boolean') return badRequest();
    data.isBought = body.isBought;
  }
  if (Object.keys(data).length === 0) return badRequest('Nothing to update');

  const item = await db.groceryItem.update({ where: { id: body.id }, data });
  return ok({ item });
}

export async function createGroceryItem(ctx) {
  const denied = deny(ctx, 'add-item');
  if (denied) return denied;
  const { db, body } = ctx;
  if (!isObject(body)) return badRequest();
  const name = text(body.name);
  const category = text(body.category);
  if (!name || !category) return badRequest('Name and category are required');
  if (!(await tripExists(db, body.tripId))) return notFound('Trip not found');

  const item = await db.groceryItem.create({ data: { tripId: body.tripId, name, category } });
  return ok({ item });
}

export async function deleteGroceryItem(ctx) {
  const denied = deny(ctx, 'edit');
  if (denied) return denied;
  const { db, body } = ctx;
  if (!isObject(body) || !isId(body.id)) return badRequest();
  await db.groceryItem.delete({ where: { id: body.id } });
  return ok();
}
