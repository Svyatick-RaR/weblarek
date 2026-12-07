
import { cloneTemplate } from '../../utils/utils';
import { Form } from './Form';
import type { IEvents } from '../base/Events';
import type { TPayment } from '../../types';

interface IOrderFormData {
    payment: TPayment;
    address: string;
    valid: boolean;
    errors: string[];
}

export class OrderForm extends Form<IOrderFormData> {
    private cardButton: HTMLButtonElement;
    private cashButton: HTMLButtonElement;
    private addressInput: HTMLInputElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLFormElement>('#order'));

        this.cardButton = this.container.querySelector(
            'button[name="card"]'
        ) as HTMLButtonElement;

        this.cashButton = this.container.querySelector(
            'button[name="cash"]'
        ) as HTMLButtonElement;

        this.addressInput = this.container.querySelector(
            'input[name="address"]'
        ) as HTMLInputElement;

        this.cardButton.addEventListener('click', () => {
            this.events.emit('order:change', {
                field: 'payment',
                value: 'card'
            });
        });

        this.cashButton.addEventListener('click', () => {
            this.events.emit('order:change', {
                field: 'payment',
                value: 'cash'
            });
        });

        this.addressInput.addEventListener('input', () => {
            this.events.emit('order:change', {
                field: 'address',
                value: this.addressInput.value
            });
        });

        this.container.addEventListener('submit', (event: Event) => {
            event.preventDefault();
            this.events.emit('order:submit');
        });
    }

    update(data: Partial<IOrderFormData>): void {
        if (data.payment !== undefined) {
            this.cardButton.classList.toggle(
                'button_alt-active',
                data.payment === 'card'
            );

            this.cashButton.classList.toggle(
                'button_alt-active',
                data.payment === 'cash'
            );
        }

        if (
            data.address !== undefined &&
            this.addressInput.value !== data.address
        ) {
            this.addressInput.value = data.address;
        }

        if (data.valid !== undefined || data.errors !== undefined) {
            this.setFormState(
                data.valid ?? false,
                data.errors ?? []
            );
        }
    }
}
