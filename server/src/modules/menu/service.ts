import { pool, withTransaction, type Queryable } from '../../db/pool.js';
import { RESTAURANT_ID } from '../../lib/constants.js';
import { badRequest, conflict, notFound } from '../../lib/errors.js';

export interface VariantDto {
  id: string;
  name: string;
  price: number;
  isDefault: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

export interface AddonDto {
  id: string;
  name: string;
  price: number;
  isAvailable: boolean;
  sortOrder: number;
}

export interface MenuItemDto {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  isVegetarian: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  isSpicy: boolean;
  isCombo: boolean;
  imageUrl: string | null;
  sortOrder: number;
  prepTimeMinutes: number | null;
  dietaryLabels: string[];
  discountPercent: number;
  taxRate: number | null;
  stockQuantity: number | null;
  isOrderable: boolean;
  variants: VariantDto[];
  addons: AddonDto[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  itemCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface ItemRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  is_vegetarian: boolean;
  is_available: boolean;
  is_featured: boolean;
  is_spicy: boolean;
  is_combo: boolean;
  image_url: string | null;
  sort_order: number;
  prep_time_minutes: number | null;
  dietary_labels: unknown;
  discount_percent: number;
  tax_rate: number | null;
  stock_quantity: number | null;
  created_at: string;
  updated_at: string;
  variants?: VariantDto[];
  addons?: AddonDto[];
}

export function mapItem(row: ItemRow, variants: VariantDto[] = [], addons: AddonDto[] = []): MenuItemDto {
  const isOrderable = row.is_available && (row.stock_quantity === null || row.stock_quantity > 0);
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: Number(row.price),
    isVegetarian: row.is_vegetarian,
    isAvailable: row.is_available,
    isFeatured: row.is_featured,
    isSpicy: row.is_spicy,
    isCombo: row.is_combo,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
    prepTimeMinutes: row.prep_time_minutes,
    dietaryLabels: Array.isArray(row.dietary_labels) ? (row.dietary_labels as string[]) : [],
    discountPercent: Number(row.discount_percent ?? 0),
    taxRate: row.tax_rate === null || row.tax_rate === undefined ? null : Number(row.tax_rate),
    stockQuantity: row.stock_quantity,
    isOrderable,
    variants,
    addons,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function loadVariantsAndAddons(
  itemIds: string[],
  db: Queryable = pool,
): Promise<{ variants: Map<string, VariantDto[]>; addons: Map<string, AddonDto[]> }> {
  const variants = new Map<string, VariantDto[]>();
  const addons = new Map<string, AddonDto[]>();
  if (itemIds.length === 0) return { variants, addons };
  const [variantResult, addonResult] = await Promise.all([
    db.query(
      `select id, item_id, name, price, is_default, is_available, sort_order
       from public.menu_variants where item_id = any($1::uuid[])
       order by sort_order, name`,
      [itemIds],
    ),
    db.query(
      `select id, item_id, name, price, is_available, sort_order
       from public.menu_addons where item_id = any($1::uuid[])
       order by sort_order, name`,
      [itemIds],
    ),
  ]);
  for (const row of variantResult.rows) {
    const list = variants.get(row.item_id) ?? [];
    list.push({
      id: row.id,
      name: row.name,
      price: Number(row.price),
      isDefault: row.is_default,
      isAvailable: row.is_available,
      sortOrder: row.sort_order,
    });
    variants.set(row.item_id, list);
  }
  for (const row of addonResult.rows) {
    const list = addons.get(row.item_id) ?? [];
    list.push({
      id: row.id,
      name: row.name,
      price: Number(row.price),
      isAvailable: row.is_available,
      sortOrder: row.sort_order,
    });
    addons.set(row.item_id, list);
  }
  return { variants, addons };
}

export async function getPublicMenu() {
  const catResult = await pool.query(
    `select id, name, slug, description, sort_order, is_active, is_archived, created_at, updated_at
     from public.menu_categories
     where restaurant_id = $1 and is_active = true and is_archived = false
     order by sort_order, name`,
    [RESTAURANT_ID],
  );
  const categories = catResult.rows;
  const catIds = categories.map((c) => c.id);
  let items: ItemRow[] = [];
  if (catIds.length > 0) {
    const itemResult = await pool.query<ItemRow>(
      `select * from public.menu_items
       where restaurant_id = $1 and is_archived = false and category_id = any($2::uuid[])
       order by sort_order, name`,
      [RESTAURANT_ID, catIds],
    );
    items = itemResult.rows;
  }
  const { variants, addons } = await loadVariantsAndAddons(items.map((item) => item.id));
  const byCategory = new Map<string, MenuItemDto[]>();
  for (const item of items) {
    const list = byCategory.get(item.category_id) ?? [];
    list.push(mapItem(item, variants.get(item.id) ?? [], addons.get(item.id) ?? []));
    byCategory.set(item.category_id, list);
  }
  const updatedAt = [...categories, ...items]
    .map((row) => row.updated_at as string)
    .filter(Boolean)
    .sort()
    .at(-1) ?? null;
  return {
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      sortOrder: category.sort_order,
      isActive: category.is_active,
      items: byCategory.get(category.id) ?? [],
    })),
    itemCount: items.length,
    updatedAt,
  };
}

export async function getAdminMenu() {
  const catResult = await pool.query(
    `select c.id, c.name, c.slug, c.description, c.sort_order, c.is_active, c.created_at, c.updated_at,
            (select count(*) from public.menu_items i where i.category_id = c.id and not i.is_archived)::int as item_count
     from public.menu_categories c
     where c.restaurant_id = $1 and c.is_archived = false
     order by c.sort_order, c.name`,
    [RESTAURANT_ID],
  );
  const categories = catResult.rows;
  const itemResult = await pool.query<ItemRow>(
    `select * from public.menu_items
     where restaurant_id = $1 and is_archived = false
     order by sort_order, name`,
    [RESTAURANT_ID],
  );
  const { variants, addons } = await loadVariantsAndAddons(itemResult.rows.map((item) => item.id));
  const items = itemResult.rows.map((row) => mapItem(row, variants.get(row.id) ?? [], addons.get(row.id) ?? []));
  return {
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      sortOrder: category.sort_order,
      isActive: category.is_active,
      itemCount: category.item_count,
      createdAt: category.created_at,
      updatedAt: category.updated_at,
    })),
    items,
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70) || 'item';
}

export async function createCategory(input: { name: string; description: string; isActive: boolean; sortOrder?: number }) {
  const slug = slugify(input.name);
  const existing = await pool.query(
    `select 1 from public.menu_categories where restaurant_id = $1 and slug = $2 and is_archived = false`,
    [RESTAURANT_ID, slug],
  );
  if (existing.rowCount && existing.rowCount > 0) throw conflict('SLUG_EXISTS', 'A category with a similar name already exists.');
  const sortOrder =
    input.sortOrder ??
    (
      await pool.query(
        `select coalesce(max(sort_order), 0) + 1 as next from public.menu_categories where restaurant_id = $1`,
        [RESTAURANT_ID],
      )
    ).rows[0].next;
  const result = await pool.query(
    `insert into public.menu_categories (restaurant_id, name, slug, description, sort_order, is_active)
     values ($1, $2, $3, $4, $5, $6) returning *`,
    [RESTAURANT_ID, input.name, slug, input.description, sortOrder, input.isActive],
  );
  return mapCategory(result.rows[0]);
}

export async function updateCategory(
  id: string,
  input: { name: string; description: string; isActive: boolean; sortOrder?: number },
) {
  const existing = await pool.query('select * from public.menu_categories where id = $1 and restaurant_id = $2', [
    id,
    RESTAURANT_ID,
  ]);
  if (!existing.rows[0] || existing.rows[0].is_archived) throw notFound('Category not found.');
  const slug = slugify(input.name);
  const duplicate = await pool.query(
    `select 1 from public.menu_categories where restaurant_id = $1 and slug = $2 and id <> $3 and is_archived = false`,
    [RESTAURANT_ID, slug, id],
  );
  if (duplicate.rowCount && duplicate.rowCount > 0) throw conflict('SLUG_EXISTS', 'A category with a similar name already exists.');
  const result = await pool.query(
    `update public.menu_categories set name = $1, slug = $2, description = $3, is_active = $4,
       sort_order = coalesce($5, sort_order), updated_at = now()
     where id = $6 returning *`,
    [input.name, slug, input.description, input.isActive, input.sortOrder ?? null, id],
  );
  return mapCategory(result.rows[0]);
}

export async function archiveCategory(id: string) {
  const result = await pool.query(
    `update public.menu_categories set is_archived = true, updated_at = now()
     where id = $1 and restaurant_id = $2 and is_archived = false returning id`,
    [id, RESTAURANT_ID],
  );
  if (!result.rowCount) throw notFound('Category not found.');
}

export async function reorderCategories(ids: string[]) {
  await withTransaction(async (client) => {
    if (ids.length === 0) return;
    const owned = await client.query(
      'select id from public.menu_categories where restaurant_id = $1 and id = any($2::uuid[])',
      [RESTAURANT_ID, ids],
    );
    if (owned.rowCount !== new Set(ids).size) throw badRequest('One or more categories are invalid.');
    for (let index = 0; index < ids.length; index += 1) {
      await client.query('update public.menu_categories set sort_order = $1, updated_at = now() where id = $2', [
        index + 1,
        ids[index],
      ]);
    }
  });
}

function mapCategory(row: Record<string, unknown>) {
  return {
    id: row.id as string,
    name: row.name as string,
    slug: row.slug as string,
    description: row.description as string,
    sortOrder: row.sort_order as number,
    isActive: row.is_active as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export interface ItemInput {
  categoryId: string;
  name: string;
  description: string;
  price: number;
  isVegetarian: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  isSpicy: boolean;
  isCombo: boolean;
  imageUrl: string | null;
  prepTimeMinutes: number | null;
  dietaryLabels: string[];
  discountPercent: number;
  taxRate: number | null;
  stockQuantity: number | null;
  sortOrder?: number;
  variants: Array<{ name: string; price: number; isDefault: boolean; isAvailable: boolean }>;
  addons: Array<{ name: string; price: number; isAvailable: boolean }>;
}

async function writeVariantsAndAddons(
  client: Queryable,
  itemId: string,
  input: Pick<ItemInput, 'variants' | 'addons'>,
): Promise<void> {
  await client.query('delete from public.menu_variants where item_id = $1', [itemId]);
  await client.query('delete from public.menu_addons where item_id = $1', [itemId]);
  for (let index = 0; index < input.variants.length; index += 1) {
    const variant = input.variants[index];
    await client.query(
      `insert into public.menu_variants (item_id, name, price, is_default, is_available, sort_order)
       values ($1, $2, $3, $4, $5, $6)`,
      [itemId, variant.name, variant.price, variant.isDefault, variant.isAvailable, index + 1],
    );
  }
  for (let index = 0; index < input.addons.length; index += 1) {
    const addon = input.addons[index];
    await client.query(
      `insert into public.menu_addons (item_id, name, price, is_available, sort_order)
       values ($1, $2, $3, $4, $5)`,
      [itemId, addon.name, addon.price, addon.isAvailable, index + 1],
    );
  }
}

export async function createItem(input: ItemInput) {
  const category = await pool.query(
    `select id from public.menu_categories where id = $1 and restaurant_id = $2 and is_archived = false`,
    [input.categoryId, RESTAURANT_ID],
  );
  if (!category.rowCount) throw badRequest('The selected category does not exist.');
  const baseSlug = slugify(input.name);
  let slug = baseSlug;
  let suffix = 2;
  // Slugs are unique per category; disambiguate proactively.
  while (
    (
      await pool.query(
        `select 1 from public.menu_items where category_id = $1 and slug = $2 and is_archived = false`,
        [input.categoryId, slug],
      )
    ).rowCount
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  const itemId = await withTransaction(async (client) => {
    const sortOrder =
      input.sortOrder ??
      (
        await client.query(
          `select coalesce(max(sort_order), 0) + 1 as next from public.menu_items where category_id = $1`,
          [input.categoryId],
        )
      ).rows[0].next;
    const inserted = await client.query(
      `insert into public.menu_items
         (restaurant_id, category_id, name, slug, description, price, is_vegetarian, is_available,
          is_featured, is_spicy, is_combo, image_url, sort_order, prep_time_minutes, dietary_labels,
          discount_percent, tax_rate, stock_quantity)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17,$18)
       returning id`,
      [
        RESTAURANT_ID, input.categoryId, input.name, slug, input.description, input.price,
        input.isVegetarian, input.isAvailable, input.isFeatured, input.isSpicy, input.isCombo,
        input.imageUrl, sortOrder, input.prepTimeMinutes, JSON.stringify(input.dietaryLabels),
        input.discountPercent, input.taxRate, input.stockQuantity,
      ],
    );
    const id = inserted.rows[0].id as string;
    await writeVariantsAndAddons(client, id, input);
    return id;
  });
  return getItemById(itemId);
}

export async function updateItem(id: string, input: ItemInput) {
  const existing = await pool.query(
    'select id, category_id from public.menu_items where id = $1 and restaurant_id = $2 and is_archived = false',
    [id, RESTAURANT_ID],
  );
  if (!existing.rowCount) throw notFound('Menu item not found.');
  const category = await pool.query(
    `select id from public.menu_categories where id = $1 and restaurant_id = $2 and is_archived = false`,
    [input.categoryId, RESTAURANT_ID],
  );
  if (!category.rowCount) throw badRequest('The selected category does not exist.');
  if (input.categoryId !== existing.rows[0].category_id) {
    const duplicate = await pool.query(
      'select 1 from public.menu_items where category_id = $1 and slug = $2 and id <> $3',
      [input.categoryId, slugify(input.name), id],
    );
    if (duplicate.rowCount) throw conflict('SLUG_EXISTS', 'An item with a similar name already exists in this category.');
  }
  await withTransaction(async (client) => {
    await client.query(
      `update public.menu_items set
         category_id = $1, name = $2, description = $3, price = $4, is_vegetarian = $5,
         is_available = $6, is_featured = $7, is_spicy = $8, is_combo = $9, image_url = $10,
         sort_order = coalesce($11, sort_order), prep_time_minutes = $12, dietary_labels = $13::jsonb,
         discount_percent = $14, tax_rate = $15, stock_quantity = $16, updated_at = now()
       where id = $17`,
      [
        input.categoryId, input.name, input.description, input.price, input.isVegetarian,
        input.isAvailable, input.isFeatured, input.isSpicy, input.isCombo, input.imageUrl,
        input.sortOrder ?? null, input.prepTimeMinutes, JSON.stringify(input.dietaryLabels),
        input.discountPercent, input.taxRate, input.stockQuantity, id,
      ],
    );
    await writeVariantsAndAddons(client, id, input);
  });
  return getItemById(id);
}

export async function archiveItem(id: string) {
  const result = await pool.query(
    `update public.menu_items set is_archived = true, updated_at = now()
     where id = $1 and restaurant_id = $2 and is_archived = false returning id`,
    [id, RESTAURANT_ID],
  );
  if (!result.rowCount) throw notFound('Menu item not found.');
}

export async function reorderItems(ids: string[]) {
  await withTransaction(async (client) => {
    if (ids.length === 0) return;
    const owned = await client.query(
      'select id from public.menu_items where restaurant_id = $1 and id = any($2::uuid[]) and is_archived = false',
      [RESTAURANT_ID, ids],
    );
    if (owned.rowCount !== new Set(ids).size) throw badRequest('One or more items are invalid.');
    for (let index = 0; index < ids.length; index += 1) {
      await client.query('update public.menu_items set sort_order = $1, updated_at = now() where id = $2', [
        index + 1,
        ids[index],
      ]);
    }
  });
}

export async function bulkAvailability(input: {
  itemIds: string[];
  isAvailable?: boolean;
  stockQuantity?: number | null;
}) {
  if (input.itemIds.length === 0) return { updated: 0 };
  const result = await pool.query(
    `update public.menu_items set
       is_available = coalesce($1, is_available),
       stock_quantity = case when $2::boolean then $3::int else stock_quantity end,
       updated_at = now()
     where restaurant_id = $4 and id = any($5::uuid[]) and is_archived = false
     returning id`,
    [
      input.isAvailable ?? null,
      Object.prototype.hasOwnProperty.call(input, 'stockQuantity') ? true : false,
      input.stockQuantity ?? null,
      RESTAURANT_ID,
      input.itemIds,
    ],
  );
  return { updated: result.rowCount ?? 0 };
}

export async function getItemById(id: string): Promise<MenuItemDto> {
  const result = await pool.query<ItemRow>(
    'select * from public.menu_items where id = $1 and restaurant_id = $2 and is_archived = false',
    [id, RESTAURANT_ID],
  );
  if (!result.rows[0]) throw notFound('Menu item not found.');
  const { variants, addons } = await loadVariantsAndAddons([id]);
  return mapItem(result.rows[0], variants.get(id) ?? [], addons.get(id) ?? []);
}

/** Load raw item rows + relations for order pricing (inside a transaction). */
export async function loadOrderableItems(db: Queryable, ids: string[]) {
  if (ids.length === 0) return [];
  const result = await db.query(
    `select i.*, c.is_active as category_active, c.is_archived as category_archived
     from public.menu_items i
     join public.menu_categories c on c.id = i.category_id
     where i.restaurant_id = $1 and i.id = any($2::uuid[])`,
    [RESTAURANT_ID, ids],
  );
  const itemIds = result.rows.map((row) => row.id as string);
  const { variants, addons } = await loadVariantsAndAddons(itemIds, db);
  return result.rows.map((row) => ({
    ...(row as ItemRow),
    categoryActive: Boolean((row as { category_active?: boolean }).category_active),
    categoryArchived: Boolean((row as { category_archived?: boolean }).category_archived),
    variants: variants.get(row.id as string) ?? [],
    addons: addons.get(row.id as string) ?? [],
  }));
}
