
import { Component } from '../base/Component';
import { cloneTemplate } from '../../utils/utils';
import type { IEvents } from '../base/Events';

interface IBasketViewData {
    items: HTMLElement[];
    total: number;
}

export class BasketView extends Component<IBasketViewData> {
    private listElement: HTMLUListElement;
    private totalElement: HTMLElement;
    private checkoutButton: HTMLButtonElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLDivElement>('#basket'));

        this.listElement = this.container.querySelector(
            '.basket__list'
        ) as HTMLUListElement;

        this.totalElement = this.container.querySelector(
            '.basket__price'
        ) as HTMLElement;

        this.checkoutButton = this.container.querySelector(
            '.basket__button'
        ) as HTMLButtonElement;

        // Пока корзина пустая, оформление заказа недоступно
        this.checkoutButton.disabled = true;

        this.checkoutButton.addEventListener('click', () => {
            this.events.emit('basket:checkout');
        });
    }

    render(data?: Partial<IBasketViewData>): HTMLElement {
        if (!data) {
            return this.container;
        }

        if (data.items !== undefined) {
            this.listElement.replaceChildren(...data.items);

            if (data.items.length === 0) {
                const emptyMessage = document.createElement('li');
                emptyMessage.textContent = 'Корзина пуста';

                this.listElement.append(emptyMessage);
            }

            this.checkoutButton.disabled = data.items.length === 0;
        }

        if (data.total !== undefined) {
            this.totalElement.textContent =
                `${data.total} синапсов`;
        }

        return this.container;
    }
}
