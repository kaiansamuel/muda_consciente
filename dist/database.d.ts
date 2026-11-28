export interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
    image: string;
    createdAt: string;
    updatedAt: string;
}
export declare const ProductDB: {
    findAll(): Product[];
    findById(id: number): Product | null;
    create(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Product;
    update(id: number, updates: Partial<Product>): Product | null;
    delete(id: number): boolean;
};
export default ProductDB;
//# sourceMappingURL=database.d.ts.map