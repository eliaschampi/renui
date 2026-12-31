export interface Product {
	id: number;
	name: string;
	brand: string;
	price: number;
	offer: boolean;
	stock: number;
}

export const products: Product[] = Array.from({ length: 24 }, (_, i) => ({
	id: i + 1,
	name: `Audífono ${i + 1}`,
	brand: ['KZ', 'Moondrop', 'Sony'][i % 3],
	price: 49.9 + i * 10,
	offer: i % 4 === 0,
	stock: i % 5
}));
