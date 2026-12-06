
import { cloneTemplate } from '../../utils/utils';
import { Card } from './Card';
import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

interface ICardBasket extends IProduct {
    index?: number;
}

export class CardBasket extends Card {
    private indexElement: HTMLElement;
    private deleteButton: HTMLButtonElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLLIElement>('#card-basket'));

        this.indexElement = this.container.querySelector('.basket__item-index') as HTMLElement;
        this.deleteButton = this.container.querySelector('.basket__item-delete') as HTMLButtonElement;

        this.deleteButton.addEventListener('click', () => {
            const id = this.container.dataset.id;

            if (id) {
                this.events.emit('basket:remove', { id });
            }
        });
    }

    render(data?: Partial<ICardBasket>): HTMLElement {
        if (!data) {
            return this.container;
        }

        this.setProductData(data);
        this.container.dataset.id = data.id ?? '';
        this.indexElement.textContent = String(data.index ?? '');

        return this.container;
    }
}
