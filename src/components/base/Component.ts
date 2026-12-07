
/**
 * Базовый компонент интерфейса
 */
export abstract class Component<T> {
    protected constructor(protected readonly container: HTMLElement) {}

    /**
     * Устанавливает изображение и альтернативный текст
     */
    protected setImage(
        element: HTMLImageElement,
        src: string,
        alt?: string
    ): void {
        if (element) {
            element.src = src;

            if (alt) {
                element.alt = alt;
            }
        }
    }

    /**
     * Возвращает корневой DOM-элемент компонента
     */
    render(_data?: Partial<T>): HTMLElement {
    return this.container;
}
}
