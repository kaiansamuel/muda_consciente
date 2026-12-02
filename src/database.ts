import fs from 'fs';
import path from 'path';
import { neon, NeonQueryFunction } from '@neondatabase/serverless';

const dbPath = path.join(__dirname, '..', 'database.json');

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

interface LocalDatabase {
  products: Product[];
  nextId: number;
}

let sqlClient: NeonQueryFunction<false, false> | null = null;
let schemaReady: Promise<void> | null = null;

function getConnectionString(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}

function getSql(): NeonQueryFunction<false, false> | null {
  const connectionString = getConnectionString();
  if (!connectionString) {
    if (process.env.VERCEL) {
      throw new Error(
        'DATABASE_URL não configurada. Conecte o banco Neon no painel da Vercel.'
      );
    }
    return null;
  }

  if (!sqlClient) {
    sqlClient = neon(connectionString);
  }
  return sqlClient;
}

async function ensureSchema(sql: NeonQueryFunction<false, false>): Promise<void> {
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price DOUBLE PRECISION NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        image TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }
  await schemaReady;
}

function mapRow(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    name: String(row.name),
    price: Number(row.price),
    description: String(row.description ?? ''),
    image: String(row.image ?? ''),
    createdAt: new Date(row.created_at as string | Date).toISOString(),
    updatedAt: new Date(row.updated_at as string | Date).toISOString(),
  };
}

function loadLocalDatabase(): LocalDatabase {
  if (fs.existsSync(dbPath)) {
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  }
  return { products: [], nextId: 1 };
}

function saveLocalDatabase(data: LocalDatabase): void {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export const ProductDB = {
  async findAll(): Promise<Product[]> {
    const sql = getSql();
    if (sql) {
      await ensureSchema(sql);
      const rows = (await sql`
        SELECT id, name, price, description, image, created_at, updated_at
        FROM products
        ORDER BY created_at DESC
      `) as Record<string, unknown>[];
      return rows.map(mapRow);
    }

    const db = loadLocalDatabase();
    return db.products.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async findById(id: number): Promise<Product | null> {
    const sql = getSql();
    if (sql) {
      await ensureSchema(sql);
      const rows = (await sql`
        SELECT id, name, price, description, image, created_at, updated_at
        FROM products
        WHERE id = ${id}
        LIMIT 1
      `) as Record<string, unknown>[];
      return rows.length > 0 ? mapRow(rows[0]) : null;
    }

    const db = loadLocalDatabase();
    return db.products.find((p) => p.id === id) || null;
  },

  async create(
    product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Product> {
    const sql = getSql();
    if (sql) {
      await ensureSchema(sql);
      const rows = (await sql`
        INSERT INTO products (name, price, description, image)
        VALUES (${product.name}, ${product.price}, ${product.description}, ${product.image})
        RETURNING id, name, price, description, image, created_at, updated_at
      `) as Record<string, unknown>[];
      return mapRow(rows[0]);
    }

    const db = loadLocalDatabase();
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...product,
      id: db.nextId,
      createdAt: now,
      updatedAt: now,
    };
    db.products.push(newProduct);
    db.nextId++;
    saveLocalDatabase(db);
    return newProduct;
  },

  async update(
    id: number,
    updates: Partial<Product>
  ): Promise<Product | null> {
    const sql = getSql();
    if (sql) {
      await ensureSchema(sql);
      const existing = await this.findById(id);
      if (!existing) return null;

      const name = updates.name ?? existing.name;
      const price = updates.price ?? existing.price;
      const description =
        updates.description !== undefined
          ? updates.description
          : existing.description;
      const image =
        updates.image !== undefined ? updates.image : existing.image;

      const rows = (await sql`
        UPDATE products
        SET
          name = ${name},
          price = ${price},
          description = ${description},
          image = ${image},
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING id, name, price, description, image, created_at, updated_at
      `) as Record<string, unknown>[];
      return rows.length > 0 ? mapRow(rows[0]) : null;
    }

    const db = loadLocalDatabase();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    db.products[index] = {
      ...db.products[index],
      ...updates,
      id: db.products[index].id,
      createdAt: db.products[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    saveLocalDatabase(db);
    return db.products[index];
  },

  async delete(id: number): Promise<boolean> {
    const sql = getSql();
    if (sql) {
      await ensureSchema(sql);
      const rows = (await sql`
        DELETE FROM products
        WHERE id = ${id}
        RETURNING id
      `) as Record<string, unknown>[];
      return rows.length > 0;
    }

    const db = loadLocalDatabase();
    const index = db.products.findIndex((p) => p.id === id);
    if (index === -1) return false;

    db.products.splice(index, 1);
    saveLocalDatabase(db);
    return true;
  },
};

export default ProductDB;
