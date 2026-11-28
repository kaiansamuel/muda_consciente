import fs from 'fs';
import path from 'path';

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

interface Database {
  products: Product[];
  nextId: number;
}

function loadDatabase(): Database {
  if (fs.existsSync(dbPath)) {
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  }
  return { products: [], nextId: 1 };
}

function saveDatabase(data: Database): void {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export const ProductDB = {
  findAll(): Product[] {
    const db = loadDatabase();
    return db.products.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  findById(id: number): Product | null {
    const db = loadDatabase();
    return db.products.find(p => p.id === id) || null;
  },

  create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...product,
      id: db.nextId,
      createdAt: now,
      updatedAt: now,
    };
    db.products.push(newProduct);
    db.nextId++;
    saveDatabase(db);
    return newProduct;
  },

  update(id: number, updates: Partial<Product>): Product | null {
    const db = loadDatabase();
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) return null;

    db.products[index] = {
      ...db.products[index],
      ...updates,
      id: db.products[index].id,
      createdAt: db.products[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    return db.products[index];
  },

  delete(id: number): boolean {
    const db = loadDatabase();
    const index = db.products.findIndex(p => p.id === id);
    if (index === -1) return false;

    db.products.splice(index, 1);
    saveDatabase(db);
    return true;
  },
};

export default ProductDB;