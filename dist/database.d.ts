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
    findAll(): Promise<Product[]>;
    findById(id: number): Promise<Product | null>;
    create(product: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product>;
    update(id: number, updates: Partial<Product>): Promise<Product | null>;
    delete(id: number): Promise<boolean>;
};
export default ProductDB;
//# sourceMappingURL=database.d.ts.map