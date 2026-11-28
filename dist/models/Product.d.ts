import { Model } from 'sequelize';
export declare class Product extends Model {
    id: number;
    name: string;
    price: number;
    description: string;
    image: string;
    readonly createdAt: Date;
    readonly updatedAt: Date;
}
//# sourceMappingURL=Product.d.ts.map