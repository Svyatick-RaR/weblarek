import { cloneTemplate } from '../../utils/utils';
import { CDN_URL, categoryMap } from '../../utils/constants';
import { Card } from './Card';
import type { IProduct } from '../../types';
import type { IEvents } from '../base/Events';

interface ICardPreview extends IProduct {
    inBasket?: boolean;
}

export class CardPreview extends Card {
    private categoryElement: HTMLElement;
    private imageElement: HTMLImageElement;
    private descriptionElement: HTMLElement;
    private buttonElement: HTMLButtonElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLDivElement>('#card-preview'));

        this.categoryElement = this.container.querySelector(
            '.card__category'
        ) as HTMLElement;

        this.imageElement = this.container.querySelector(
            '.card__image'
        ) as HTMLImageElement;

        this.descriptionElement = this.container.querySelector(
            '.card__text'
        ) as HTMLElement;

        this.buttonElement = this.container.querySelector(
            '.card__button'
        ) as HTMLButtonElement;

        this.buttonElement.addEventListener('click', () => {
            this.events.emit('card:buy');
        });
    }

    render(data?: Partial<ICardPreview>): HTMLElement {
        if (!data) {
            return this.container;
        }

        this.setProductData(data);

        if (data.description !== undefined) {
            this.descriptionElement.textContent = data.description;
        }

        if (data.category) {
            this.categoryElement.textContent = data.category;
            this.categoryElement.className = 'card__category';

            const categoryClass =
                categoryMap[data.category as keyof typeof categoryMap];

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

        this.buttonElement.disabled = data.price === null;

        if (data.price === null) {
            this.buttonElement.textContent = 'Недоступно';
        } else if (data.inBasket) {
            this.buttonElement.textContent = 'Удалить из корзины';
        } else {
            this.buttonElement.textContent = 'В корзину';
        }

        return this.container;
    }
}