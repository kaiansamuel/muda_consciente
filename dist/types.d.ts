import { Request } from 'express';
export interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
    image: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface ProductInput {
    name: string;
    price: number;
    description: string;
    image: string;
}
export interface AuthRequest extends Request {
    adminAuthenticated?: boolean;
}
//# sourceMappingURL=types.d.ts.map