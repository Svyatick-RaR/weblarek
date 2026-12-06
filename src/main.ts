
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

import type { IBuyer, IProduct, IOrderRequest, TPayment } from './types';

// Модели и сервисы
const products = new Products();
const basket = new Basket();
const buyer = new Buyer();

const events = new EventEmitter();
const apiClient = new ApiClient(new Api(API_URL));

// Основные элементы страницы
const gallery = ensureElement<HTMLElement>('.gallery');
const header = new Header(ensureElement<HTMLElement>('.header'), events);
const modal = new Modal(ensureElement<HTMLElement>('#modal-container'), events);

let orderForm: OrderForm | null = null;
let contactsForm: ContactsForm | null = null;

// Вспомогательные функции
function updateBasketCounter(): void {
    header.render({ count: basket.getCount() });
}

function getErrors(fields: (keyof IBuyer)[]): string[] {
    const validation = buyer.validate();

    return fields
        .map((field) => validation[field])
        .filter((error): error is string => Boolean(error));
}

// Отображение каталога
function renderCatalog(): void {
    const cards = products.getProducts().map((product) => {
        return new CardCatalog(events).render(product);
    });

    gallery.replaceChildren(...cards);
}

// Открытие карточки товара
function showProduct(product: IProduct): void {
    products.setSelectedProduct(product);

    const card = new CardPreview(events);

    modal.setContent(card.render({
        ...product,
        inBasket: basket.hasItem(product.id)
    }));

    modal.open();
}

// Открытие корзины
function showBasket(): void {
    const items = basket.getItems().map((product, index) => {
        return new CardBasket(events).render({
            ...product,
            index: index + 1
        });
    });

    const view = new BasketView(events);

    modal.setContent(view.render({
        items,
        total: basket.getTotal()
    }));

    modal.open();
}

// Первый шаг оформления заказа
function showOrderForm(): void {
    orderForm = new OrderForm(events);
    contactsForm = null;

    const data = buyer.getBuyer();
    const errors = getErrors(['payment', 'address']);

    orderForm.update({
        payment: data.payment,
        address: data.address,
        valid: errors.length === 0,
        errors
    });

    modal.setContent(orderForm.render());
    modal.open();
}

// Второй шаг оформления заказа
function showContactsForm(): void {
    contactsForm = new ContactsForm(events);
    orderForm = null;

    const data = buyer.getBuyer();
    const errors = getErrors(['email', 'phone']);

    contactsForm.update({
        email: data.email,
        phone: data.phone,
        valid: errors.length === 0,
        errors
    });

    modal.setContent(contactsForm.render());
    modal.open();
}

// Отправка заказа
async function submitOrder(): Promise<void> {
    const errors = Object.values(buyer.validate())
        .filter((error): error is string => Boolean(error));

    if (errors.length > 0 || basket.getCount() === 0) {
        contactsForm?.update({ valid: false, errors });
        return;
    }

    const order: IOrderRequest = {
        ...buyer.getBuyer(),
        total: basket.getTotal(),
        items: basket.getItems().map((item) => item.id)
    };

    try {
        const response = await apiClient.createOrder(order);

        basket.clear();
        buyer.clear();
        updateBasketCounter();

        orderForm = null;
        contactsForm = null;

        const success = new Success(events);
        modal.setContent(success.render({ total: response.total }));
        modal.open();
    } catch (error: unknown) {
        const message = error instanceof Error
            ? error.message
            : String(error);

        contactsForm?.update({
            valid: false,
            errors: [message]
        });
    }
}

// Выбор товара
events.on<{ id: string }>('card:select', ({ id }) => {
    const product = products.getProductById(id);

    if (product) showProduct(product);
});

// Добавление или удаление товара
events.on<{ id: string }>('card:buy', ({ id }) => {
    const product = products.getProductById(id);

    if (!product || product.price === null) return;

    if (basket.hasItem(id)) {
        basket.removeItem(id);
    } else {
        basket.addItem(product);
    }

    updateBasketCounter();
    showProduct(product);
});

// Работа с корзиной
events.on('basket:open', showBasket);

events.on<{ id: string }>('basket:remove', ({ id }) => {
    basket.removeItem(id);
    updateBasketCounter();
    showBasket();
});

events.on('basket:checkout', showOrderForm);

// Изменение способа оплаты и адреса
events.on<{ field: string; value: string }>('order:change', ({ field, value }) => {
    if (field === 'payment') {
        buyer.setBuyer({ payment: value as TPayment });
    }

    if (field === 'address') {
        buyer.setBuyer({ address: value });
    }

    const data = buyer.getBuyer();
    const errors = getErrors(['payment', 'address']);

    orderForm?.update({
        payment: data.payment,
        address: data.address,
        valid: errors.length === 0,
        errors
    });
});

// Переход к контактным данным
events.on('order:submit', () => {
    const errors = getErrors(['payment', 'address']);

    if (errors.length > 0) {
        orderForm?.update({ valid: false, errors });
        return;
    }

    showContactsForm();
});

// Изменение контактных данных
events.on<{ field: string; value: string }>('contacts:change', ({ field, value }) => {
    if (field === 'email') buyer.setBuyer({ email: value });
    if (field === 'phone') buyer.setBuyer({ phone: value });

    const data = buyer.getBuyer();
    const errors = getErrors(['email', 'phone']);

    contactsForm?.update({
        email: data.email,
        phone: data.phone,
        valid: errors.length === 0,
        errors
    });
});

// Подтверждение заказа
events.on('contacts:submit', () => {
    void submitOrder();
});

// Закрытие модальных окон
events.on('modal:close', () => modal.close());
events.on('success:close', () => modal.close());

// Загрузка каталога с сервера
async function loadProducts(): Promise<void> {
    try {
        const response = await apiClient.getProducts();

        products.setProducts(response.items);
        renderCatalog();
    } catch {
        gallery.textContent = 'Не удалось загрузить каталог. Попробуйте обновить страницу.';
    }
}

updateBasketCounter();
void loadProducts();
