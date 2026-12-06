
import { Component } from '../base/Component';
import type { IProduct } from '../../types';

export abstract class Card extends Component<IProduct> {
    protected titleElement: HTMLElement;
    protected priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);

        this.titleElement = container.querySelector('.card__title') as HTMLElement;
        this.priceElement = container.querySelector('.card__price') as HTMLElement;
    }

    protected setProductData(data: Partial<IProduct>): void {
        if (data.title !== undefined) {
            this.titleElement.textContent = data.title;
        }

        if (data.price !== undefined) {
            this.priceElement.textContent =
                data.price === null ? 'Бесценно' : `${data.price} синапсов`;
        }
    }
}
