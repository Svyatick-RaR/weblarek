
import type { IBuyer } from '../../types';
import type { IEvents } from '../base/Events';

export class Buyer {
    private buyer: IBuyer = {
        payment: '',
        email: '',
        phone: '',
        address: ''
    };

    constructor(private events: IEvents) {}

    /** Сохранить данные покупателя */
    setBuyer(data: Partial<IBuyer>): void {
        this.buyer = {
            ...this.buyer,
            ...data
        };

        this.events.emit('buyer:changed');
    }

    /** Получить данные покупателя */
    getBuyer(): IBuyer {
        return this.buyer;
    }

    /** Очистить данные покупателя */
    clear(): void {
        this.buyer = {
            payment: '',
            email: '',
            phone: '',
            address: ''
        };

        this.events.emit('buyer:changed');
    }

    /** Проверить заполнение и корректность данных покупателя */
    validate(): Partial<Record<keyof IBuyer, string>> {
        const errors: Partial<Record<keyof IBuyer, string>> = {};

        if (!this.buyer.payment) {
            errors.payment = 'Не выбран способ оплаты';
        }

        if (!this.buyer.address.trim()) {
            errors.address = 'Не указан адрес';
        }

        const email = this.buyer.email.trim();

        if (!email) {
            errors.email = 'Не указан email';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = 'Введите корректный email';
        }

        const phone = this.buyer.phone.replace(/\D/g, '');

        if (!phone) {
            errors.phone = 'Не указан телефон';
        } else if (!/^[78]\d{10}$/.test(phone)) {
            errors.phone = 'Введите корректный номер телефона';
        }

        return errors;
    }
}
