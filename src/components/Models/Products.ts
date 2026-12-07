import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

export class Products {
    private products: IProduct[] = [];
    private selectedProduct: IProduct | null = null;

    constructor(private events: IEvents) {}

    /** Сохранить список товаров */
    setProducts(products: IProduct[]): void {
        this.products = products;
        this.events.emit('products:changed');
    }

    /** Получить список всех товаров */
    getProducts(): IProduct[] {
        return this.products;
    }

    /** Найти товар по идентификатору */
    getProductById(id: string): IProduct | undefined {
        return this.products.find(product => product.id === id);
    }

    /** Сохранить выбранный товар */
    setSelectedProduct(product: IProduct): void {
        this.selectedProduct = product;
        this.events.emit('product:selected');
    }

    /** Получить выбранный товар */
    getSelectedProduct(): IProduct | null {
        return this.selectedProduct;
    }
}