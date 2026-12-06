
import { cloneTemplate } from '../../utils/utils';
import { CDN_URL, categoryMap } from '../../utils/constants';
import { Card } from './Card';
import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

export class CardCatalog extends Card {
    private categoryElement: HTMLElement;
    private imageElement: HTMLImageElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLButtonElement>('#card-catalog'));

        this.categoryElement = this.container.querySelector('.card__category') as HTMLElement;
        this.imageElement = this.container.querySelector('.card__image') as HTMLImageElement;

        this.container.addEventListener('click', () => {
            this.events.emit('card:select', {
                id: this.container.dataset.id
            });
        });
    }

    render(data?: Partial<IProduct>): HTMLElement {
        if (!data) {
            return this.container;
        }

        this.setProductData(data);

        this.container.dataset.id = data.id ?? '';

        if (data.category) {
            this.categoryElement.textContent = data.category;

            this.categoryElement.className = 'card__category';

            const categoryClass = categoryMap[data.category as keyof typeof categoryMap];

            if (categoryClass) {
                this.categoryElement.classList.add(categoryClass);
            }
        }

        if (data.image) {
            this.setImage(
                this.imageElement,
                `${CDN_URL}${data.image}`,
                data.title
            );
        }

        return this.container;
    }
}
