
import './scss/styles.scss';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';

import { Products } from './components/Models/Products';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';

import { ApiClient } from './components/ApiClient';

import { Modal } from './components/View/Modal';
import { Header } from './components/View/Header';
import { CardCatalog } from './components/View/CardCatalog';
import { CardPreview } from './components/View/CardPreview';
import { CardBasket } from './components/View/CardBasket';
import { BasketView } from './components/View/BasketView';
import { OrderForm } from './components/View/OrderForm';
import { ContactsForm } from './components/View/ContactsForm';
import { Success } from './components/View/Success';

import { API_URL } from './utils/constants';
import { ensureElement } from './utils/utils';

import type { IBuyer, IOrderRequest, TPayment } from './types';

// Брокер событий, модели и API-клиент
const events = new EventEmitter();

const products = new Products(events);
const basket = new Basket(events);
const buyer = new Buyer(events);

const apiClient = new ApiClient(new Api(API_URL));

// Основные элементы страницы и постоянные представления
const gallery = ensureElement<HTMLElement>('.gallery');

const header = new Header(
    ensureElement<HTMLElement>('.header'),
    events
);

const modal = new Modal(
    ensureElement<HTMLElement>('#modal-container')
);

const cardPreview = new CardPreview(events);
const basketView = new BasketView(events);
const orderForm = new OrderForm(events);
const contactsForm = new ContactsForm(events);
const success = new Success(events);

// Получение ошибок валидации для выбранных полей покупателя
function getErrors(fields: (keyof IBuyer)[]): string[] {
    const validation = buyer.validate();

    return fields
        .map((field) => validation[field])
        .filter((error): error is string => Boolean(error));
}

// Создание карточек каталога
function renderCatalog(): void {
    const cards = products.getProducts().map((product) => {
        const card = new CardCatalog(() => {
            events.emit('card:select', { id: product.id });
        });

        return card.render(product);
    });

    gallery.replaceChildren(...cards);
}

// Обновление содержимого представления корзины
function updateBasketView(): void {
    const items = basket.getItems().map((product, index) => {
        const card = new CardBasket(() => {
            events.emit('basket:remove', { id: product.id });
        });

        return card.render({
            ...product,
            index: index + 1
        });
    });

    basketView.render({
        items,
        total: basket.getTotal()
    });
}

// Отправка заказа
async function submitOrder(): Promise<void> {
    const order: IOrderRequest = {
        ...buyer.getBuyer(),
        total: basket.getTotal(),
        items: basket.getItems().map((item) => item.id)
    };

    try {
        const response = await apiClient.createOrder(order);

        // Очистка моделей вызовет события обновления представлений
        basket.clear();
        buyer.clear();

        modal.setContent(success.render({
            total: response.total
        }));

        modal.open();
    } catch (error: unknown) {
        const message = error instanceof Error
            ? error.message
            : String(error);

        // Ошибка сервера не должна блокировать повторную отправку
        contactsForm.update({
            valid: true,
            errors: [message]
        });
    }
}

// Обновление каталога после изменения модели Products
events.on('products:changed', () => {
    renderCatalog();
});

// Обновление превью после выбора товара в модели Products
events.on('product:selected', () => {
    const product = products.getSelectedProduct();

    if (!product) {
        return;
    }

    modal.setContent(cardPreview.render({
        ...product,
        inBasket: basket.hasItem(product.id)
    }));

    modal.open();
});

// Обновление всех представлений, зависящих от корзины
events.on('basket:changed', () => {
    header.render({
        count: basket.getCount()
    });

    updateBasketView();

    // Состояние кнопки превью тоже зависит от содержимого корзины
    const product = products.getSelectedProduct();

    if (product) {
        cardPreview.render({
            ...product,
            inBasket: basket.hasItem(product.id)
        });
    }
});

// Обновление обеих форм после любого изменения модели Buyer
events.on('buyer:changed', () => {
    const data = buyer.getBuyer();

    const orderErrors = getErrors(['payment', 'address']);
    const contactsErrors = getErrors(['email', 'phone']);

    orderForm.update({
        payment: data.payment,
        address: data.address,
        valid: orderErrors.length === 0,
        errors: orderErrors
    });

    contactsForm.update({
        email: data.email,
        phone: data.phone,
        valid: contactsErrors.length === 0,
        errors: contactsErrors
    });
});

// Выбор товара в каталоге
events.on<{ id: string }>('card:select', ({ id }) => {
    const product = products.getProductById(id);

    if (product) {
        products.setSelectedProduct(product);
    }
});

// Добавление или удаление выбранного товара
events.on('card:buy', () => {
    const product = products.getSelectedProduct();

    if (!product || product.price === null) {
        return;
    }

    if (basket.hasItem(product.id)) {
        basket.removeItem(product.id);
    } else {
        basket.addItem(product);
    }

    modal.close();
});

// Открытие уже подготовленного представления корзины
events.on('basket:open', () => {
    modal.setContent(basketView.render());
    modal.open();
});

// Удаление товара из корзины
events.on<{ id: string }>('basket:remove', ({ id }) => {
    basket.removeItem(id);
});

// Открытие первого шага оформления заказа
events.on('basket:checkout', () => {
    modal.setContent(orderForm.render());
    modal.open();
});

// Изменение данных первого шага оформления заказа
events.on<{ field: string; value: string }>(
    'order:change',
    ({ field, value }) => {
        if (field === 'payment') {
            buyer.setBuyer({
                payment: value as TPayment
            });
        }

        if (field === 'address') {
            buyer.setBuyer({
                address: value
            });
        }
    }
);

// Переход ко второму шагу оформления заказа
events.on('order:submit', () => {
    modal.setContent(contactsForm.render());
    modal.open();
});

// Изменение контактных данных
events.on<{ field: string; value: string }>(
    'contacts:change',
    ({ field, value }) => {
        if (field === 'email') {
            buyer.setBuyer({
                email: value
            });
        }

        if (field === 'phone') {
            buyer.setBuyer({
                phone: value
            });
        }
    }
);

// Отправка заказа
events.on('contacts:submit', () => {
    void submitOrder();
});

// Закрытие окна успешного оформления
events.on('success:close', () => {
    modal.close();
});

// Загрузка каталога с сервера.
// Отрисовка произойдёт в обработчике products:changed.
async function loadProducts(): Promise<void> {
    try {
        const response = await apiClient.getProducts();
        products.setProducts(response.items);
    } catch {
        gallery.textContent =
            'Не удалось загрузить каталог. Попробуйте обновить страницу.';
    }
}

void loadProducts();
