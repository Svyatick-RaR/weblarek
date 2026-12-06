
import { Component } from '../base/Component';
import type { IEvents } from '../base/Events';

interface IHeaderData {
    count: number;
}

export class Header extends Component<IHeaderData> {
    private basketButton: HTMLButtonElement;
    private counterElement: HTMLElement;

    constructor(container: HTMLElement, private events: IEvents) {
        super(container);

        this.basketButton = container.querySelector(
            '.header__basket'
        ) as HTMLButtonElement;

        this.counterElement = container.querySelector(
            '.header__basket-counter'
        ) as HTMLElement;

        this.basketButton.addEventListener('click', () => {
            this.events.emit('basket:open');
        });
    }

    render(data?: Partial<IHeaderData>): HTMLElement {
        if (data?.count !== undefined) {
            this.counterElement.textContent = String(data.count);
        }

        return this.container;
    }
}
