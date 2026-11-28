"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductDB = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dbPath = path_1.default.join(__dirname, '..', 'database.json');
function loadDatabase() {
    if (fs_1.default.existsSync(dbPath)) {
        const data = fs_1.default.readFileSync(dbPath, 'utf-8');
        return JSON.parse(data);
    }
    return { products: [], nextId: 1 };
}
function saveDatabase(data) {
    fs_1.default.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}
exports.ProductDB = {
    findAll() {
        const db = loadDatabase();
        return db.products.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    findById(id) {
        const db = loadDatabase();
        return db.products.find(p => p.id === id) || null;
    },
    create(product) {
        const db = loadDatabase();
        const now = new Date().toISOString();
        const newProduct = {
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
    update(id, updates) {
        const db = loadDatabase();
        const index = db.products.findIndex(p => p.id === id);
        if (index === -1)
            return null;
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
    delete(id) {
        const db = loadDatabase();
        const index = db.products.findIndex(p => p.id === id);
        if (index === -1)
            return false;
        db.products.splice(index, 1);
        saveDatabase(db);
        return true;
    },
};
exports.default = exports.ProductDB;
//# sourceMappingURL=database.js.map