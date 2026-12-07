import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

export class Basket {
    private items: IProduct[] = [];

    constructor(private events: IEvents) {}

    /** Получить все товары в корзине */
    getItems(): IProduct[] {
        return this.items;
    }

    /** Добавить товар в корзину */
    addItem(product: IProduct): void {
        if (this.hasItem(product.id)) {
            return;
        }

        this.items.push(product);
        this.events.emit('basket:changed');
    }

    /** Удалить товар из корзины по идентификатору */
    removeItem(id: string): void {
        this.items = this.items.filter(item => item.id !== id);
        this.events.emit('basket:changed');
    }

    /** Очистить корзину */
    clear(): void {
        this.items = [];
        this.events.emit('basket:changed');
    }

    /** Получить общую стоимость товаров */
    getTotal(): number {
        return this.items.reduce(
            (total, item) => total + (item.price ?? 0),
            0
        );
    }

    /** Получить количество товаров */
    getCount(): number {
        return this.items.length;
    }

    /** Проверить наличие товара */
    hasItem(id: string): boolean {
        return this.items.some(item => item.id === id);
    }
}