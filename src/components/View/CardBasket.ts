import { cloneTemplate } from '../../utils/utils';
import { Card } from './Card';
import type { IProduct } from '../../types';

interface ICardBasket extends IProduct {
    index?: number;
}

export class CardBasket extends Card {
    private indexElement: HTMLElement;
    private deleteButton: HTMLButtonElement;

    constructor(onDelete: () => void) {
        super(cloneTemplate<HTMLLIElement>('#card-basket'));

        this.indexElement = this.container.querySelector(
            '.basket__item-index'
        ) as HTMLElement;

        this.deleteButton = this.container.querySelector(
            '.basket__item-delete'
        ) as HTMLButtonElement;

        this.deleteButton.addEventListener('click', onDelete);
    }

    render(data?: Partial<ICardBasket>): HTMLElement {
        if (!data) {
            return this.container;
        }

        this.setProductData(data);
        this.indexElement.textContent = String(data.index ?? '');

        return this.container;
    }
}