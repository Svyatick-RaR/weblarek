
import { cloneTemplate } from '../../utils/utils';
import { Form } from './Form';
import type { IEvents } from '../base/Events';

interface IContactsFormData {
    email: string;
    phone: string;
    valid: boolean;
    errors: string[];
}

export class ContactsForm extends Form<IContactsFormData> {
    private emailInput: HTMLInputElement;
    private phoneInput: HTMLInputElement;

    constructor(private events: IEvents) {
        super(cloneTemplate<HTMLFormElement>('#contacts'));

        this.emailInput = this.container.querySelector(
            'input[name="email"]'
        ) as HTMLInputElement;

        this.phoneInput = this.container.querySelector(
            'input[name="phone"]'
        ) as HTMLInputElement;

        this.emailInput.addEventListener('input', () => {
            this.events.emit('contacts:change', {
                field: 'email',
                value: this.emailInput.value
            });
        });

        this.phoneInput.addEventListener('input', () => {
            this.events.emit('contacts:change', {
                field: 'phone',
                value: this.phoneInput.value
            });
        });

        this.container.addEventListener('submit', (event: Event) => {
            event.preventDefault();
            this.events.emit('contacts:submit');
        });
    }

    update(data: Partial<IContactsFormData>): void {
        if (
            data.email !== undefined &&
            this.emailInput.value !== data.email
        ) {
            this.emailInput.value = data.email;
        }

        if (
            data.phone !== undefined &&
            this.phoneInput.value !== data.phone
        ) {
            this.phoneInput.value = data.phone;
        }

        if (data.valid !== undefined || data.errors !== undefined) {
            this.setFormState(
                data.valid ?? false,
                data.errors ?? []
            );
        }
    }
}
