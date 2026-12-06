
import { Component } from '../base/Component';
import { cloneTemplate } from '../../utils/utils';
import type { IEvents } from '../base/Events';

interface ISuccessData {
    total: number;
}

export class Success extends Component<ISuccessData> {
    private descriptionElement: HTMLElement;
    private closeButton: HTMLButtonElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLDivElement>('#success'));

        this.descriptionElement = this.container.querySelector(
            '.order-success__description'
        ) as HTMLElement;

        this.closeButton = this.container.querySelector(
            '.order-success__close'
        ) as HTMLButtonElement;

        this.closeButton.addEventListener('click', () => {
            this.events.emit('success:close');
        });
    }

    render(data?: Partial<ISuccessData>): HTMLElement {
        if (data?.total !== undefined) {
            this.descriptionElement.textContent =
                `Списано ${data.total} синапсов`;
        }

        return this.container;
    }
}
