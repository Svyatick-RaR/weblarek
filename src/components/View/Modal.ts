import { Component } from '../base/Component';

interface IModal {
    content: HTMLElement;
}

export class Modal extends Component<IModal> {
    private closeButton: HTMLButtonElement;
    private content: HTMLElement;

    constructor(container: HTMLElement) {
        super(container);

        this.closeButton = container.querySelector(
            '.modal__close'
        ) as HTMLButtonElement;

        this.content = container.querySelector(
            '.modal__content'
        ) as HTMLElement;

        this.closeButton.addEventListener('click', () => {
            this.close();
        });

        this.container.addEventListener('click', (event: MouseEvent) => {
            if (event.target === this.container) {
                this.close();
            }
        });
    }

    setContent(content: HTMLElement): void {
        this.content.replaceChildren(content);
    }

    open(): void {
        this.container.classList.add('modal_active');
    }

    close(): void {
        this.container.classList.remove('modal_active');
        this.content.replaceChildren();
    }

    render(data?: Partial<IModal>): HTMLElement {
        if (data?.content) {
            this.setContent(data.content);
        }

        return this.container;
    }
}