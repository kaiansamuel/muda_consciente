"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductDB = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const serverless_1 = require("@neondatabase/serverless");
const dbPath = path_1.default.join(__dirname, '..', 'database.json');
let sqlClient = null;
let schemaReady = null;
function getConnectionString() {
    return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}
function getSql() {
    const connectionString = getConnectionString();
    if (!connectionString) {
        if (process.env.VERCEL) {
            throw new Error('DATABASE_URL não configurada. Conecte o banco Neon no painel da Vercel.');
        }
        return null;
    }
    if (!sqlClient) {
        sqlClient = (0, serverless_1.neon)(connectionString);
    }
    return sqlClient;
}
async function ensureSchema(sql) {
    if (!schemaReady) {
        schemaReady = sql `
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
function mapRow(row) {
    return {
        id: Number(row.id),
        name: String(row.name),
        price: Number(row.price),
        description: String(row.description ?? ''),
        image: String(row.image ?? ''),
        createdAt: new Date(row.created_at).toISOString(),
        updatedAt: new Date(row.updated_at).toISOString(),
    };
}
function loadLocalDatabase() {
    if (fs_1.default.existsSync(dbPath)) {
        const data = fs_1.default.readFileSync(dbPath, 'utf-8');
        return JSON.parse(data);
    }
    return { products: [], nextId: 1 };
}
function saveLocalDatabase(data) {
    fs_1.default.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}
exports.ProductDB = {
    async findAll() {
        const sql = getSql();
        if (sql) {
            await ensureSchema(sql);
            const rows = (await sql `
        SELECT id, name, price, description, image, created_at, updated_at
        FROM products
        ORDER BY created_at DESC
      `);
            return rows.map(mapRow);
        }
        const db = loadLocalDatabase();
        return db.products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    async findById(id) {
        const sql = getSql();
        if (sql) {
            await ensureSchema(sql);
            const rows = (await sql `
        SELECT id, name, price, description, image, created_at, updated_at
        FROM products
        WHERE id = ${id}
        LIMIT 1
      `);
            return rows.length > 0 ? mapRow(rows[0]) : null;
        }
        const db = loadLocalDatabase();
        return db.products.find((p) => p.id === id) || null;
    },
    async create(product) {
        const sql = getSql();
        if (sql) {
            await ensureSchema(sql);
            const rows = (await sql `
        INSERT INTO products (name, price, description, image)
        VALUES (${product.name}, ${product.price}, ${product.description}, ${product.image})
        RETURNING id, name, price, description, image, created_at, updated_at
      `);
            return mapRow(rows[0]);
        }
        const db = loadLocalDatabase();
        const now = new Date().toISOString();
        const newProduct = {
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
    async update(id, updates) {
        const sql = getSql();
        if (sql) {
            await ensureSchema(sql);
            const existing = await this.findById(id);
            if (!existing)
                return null;
            const name = updates.name ?? existing.name;
            const price = updates.price ?? existing.price;
            const description = updates.description !== undefined
                ? updates.description
                : existing.description;
            const image = updates.image !== undefined ? updates.image : existing.image;
            const rows = (await sql `
        UPDATE products
        SET
          name = ${name},
          price = ${price},
          description = ${description},
          image = ${image},
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING id, name, price, description, image, created_at, updated_at
      `);
            return rows.length > 0 ? mapRow(rows[0]) : null;
        }
        const db = loadLocalDatabase();
        const index = db.products.findIndex((p) => p.id === id);
        if (index === -1)
            return null;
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
    async delete(id) {
        const sql = getSql();
        if (sql) {
            await ensureSchema(sql);
            const rows = (await sql `
        DELETE FROM products
        WHERE id = ${id}
        RETURNING id
      `);
            return rows.length > 0;
        }
        const db = loadLocalDatabase();
        const index = db.products.findIndex((p) => p.id === id);
        if (index === -1)
            return false;
        db.products.splice(index, 1);
        saveLocalDatabase(db);
        return true;
    },
};
exports.default = exports.ProductDB;
//# sourceMappingURL=database.js.map