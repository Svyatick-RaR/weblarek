
import { Component } from '../base/Component';

export abstract class Form<T> extends Component<T> {
    protected submitButton: HTMLButtonElement;
    protected errorsElement: HTMLElement;

    protected constructor(container: HTMLFormElement) {
        super(container);

        this.submitButton = container.querySelector(
            'button[type="submit"]'
        ) as HTMLButtonElement;

        this.errorsElement = container.querySelector(
            '.form__errors'
        ) as HTMLElement;
    }

    protected setFormState(isValid: boolean, errors: string[] = []): void {
        this.submitButton.disabled = !isValid;
        this.errorsElement.textContent = errors.join('; ');
    }
}
