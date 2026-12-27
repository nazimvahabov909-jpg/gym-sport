# -*- coding: utf-8 -*-
"""Single source of truth for UI copy -> src/messages/<locale>.json.

Keeping all three locales in one table makes a missing translation impossible:
every entry must supply ru / uz / en or the build fails.
"""
import json, os, sys

L = ["ru", "uz", "en"]

M = {
"common.siteName": ("United Sport", "United Sport", "United Sport"),
"common.tagline": (
 "Оборудование для фитнес-клубов и дома",
 "Fitnes-klublar va uy uchun jihozlar",
 "Equipment for gyms and home training"),
"common.search": ("Поиск", "Qidirish", "Search"),
"common.searchPlaceholder": (
 "Найти тренажёр, бренд или артикул…",
 "Trenajyor, brend yoki artikul toping…",
 "Search machines, brands or SKU…"),
"common.menu": ("Меню", "Menyu", "Menu"),
"common.close": ("Закрыть", "Yopish", "Close"),
"common.viewAll": ("Смотреть все", "Barchasini ko‘rish", "View all"),
"common.readMore": ("Подробнее", "Batafsil", "Read more"),
"common.back": ("Назад", "Orqaga", "Back"),
"common.phone": ("Телефон", "Telefon", "Phone"),
"common.email": ("E-mail", "E-pochta", "Email"),
"common.address": ("Адрес", "Manzil", "Address"),
"common.send": ("Отправить", "Yuborish", "Send"),
"common.sending": ("Отправляем…", "Yuborilmoqda…", "Sending…"),
"common.apply": ("Применить", "Qo‘llash", "Apply"),
"common.reset": ("Сбросить", "Tozalash", "Reset"),
"common.required": ("Обязательное поле", "Majburiy maydon", "This field is required"),
"common.somethingWrong": (
 "Что-то пошло не так. Попробуйте ещё раз.",
 "Nimadir xato ketdi. Qayta urinib ko‘ring.",
 "Something went wrong. Please try again."),

"common.prev": ("Назад", "Oldingi", "Previous"),
"common.next": ("Вперёд", "Keyingi", "Next"),
"common.skipToContent": ("Перейти к содержимому", "Kontentga o‘tish", "Skip to content"),
"common.page": ("Страница", "Sahifa", "Page"),
"nav.home": ("Главная", "Bosh sahifa", "Home"),
"nav.catalog": ("Каталог", "Katalog", "Catalogue"),
"nav.brands": ("Бренды", "Brendlar", "Brands"),
"nav.blog": ("Блог", "Blog", "Blog"),
"nav.contacts": ("Контакты", "Kontaktlar", "Contacts"),
"nav.about": ("О нас", "Biz haqimizda", "About us"),
"nav.account": ("Кабинет", "Kabinet", "Account"),
"nav.wishlist": ("Избранное", "Saralangan", "Wishlist"),

"home.heroTitle": (
 "Профессиональные тренажёры для зала и дома",
 "Zal va uy uchun professional trenajyorlar",
 "Professional gym equipment for clubs and home"),
"home.categoriesTitle": ("Категории", "Kategoriyalar", "Categories"),
"home.latestTitle": ("Новинки", "Yangiliklar", "New arrivals"),
"home.featuredTitle": ("Рекомендуем", "Tavsiya etamiz", "Featured"),
"home.brandsTitle": ("Наши бренды", "Bizning brendlar", "Our brands"),
"home.blogTitle": ("Статьи", "Maqolalar", "From the blog"),
"home.seoTitle": (
 "Спортивные товары для фитнес-клубов и залов. Тренажёры для дома.",
 "Fitnes-klublar va zallar uchun sport tovarlari. Uy uchun trenajyorlar.",
 "Sports equipment for fitness clubs and gyms. Home training machines."),
"home.seoText": (
 "В нашем каталоге вы можете выбрать оборудование для фитнес-клуба в Ташкенте. Большой ассортимент качественного оборудования для тренажёрного зала по выгодным ценам: силовые и кардиотренажёры, тренажёры для фитнеса, свободные веса, стойки для хранения инвентаря, напольные покрытия. Укомплектовать зал полностью вместе с нами очень удобно.",
 "Katalogimizdan Toshkentdagi fitnes-klub uchun jihozlarni tanlashingiz mumkin. Trenajyor zali uchun sifatli jihozlarning katta assortimenti qulay narxlarda: kuch va kardio trenajyorlar, fitnes jihozlari, erkin yuklar, inventar tayanchlari va pol qoplamalari. Zalni to‘liq jihozlashda biz yordam beramiz.",
 "Our catalogue covers everything a fitness club in Tashkent needs: strength and cardio machines, fitness accessories, free weights, storage racks and flooring — quality equipment at fair prices. Fitting out a full gym with us is straightforward."),
"home.benefits.delivery.title": ("Доставка по Узбекистану", "O‘zbekiston bo‘ylab yetkazib berish", "Delivery across Uzbekistan"),
"home.benefits.delivery.text": ("Доставим и занесём в зал", "Zalgacha yetkazib beramiz", "Delivered and carried into your gym"),
"home.benefits.warranty.title": ("Официальная гарантия", "Rasmiy kafolat", "Official warranty"),
"home.benefits.warranty.text": ("Гарантия от производителя", "Ishlab chiqaruvchi kafolati", "Manufacturer-backed warranty"),
"home.benefits.service.title": ("Сервис и монтаж", "Servis va montaj", "Service & assembly"),
"home.benefits.service.text": ("Собственная сервисная служба", "O‘z servis xizmatimiz", "Our own service team"),
"home.benefits.support.title": ("Подбор оборудования", "Jihozlarni tanlash", "Equipment consulting"),
"home.benefits.support.text": ("Поможем укомплектовать зал", "Zalni jihozlashda yordam", "We help you plan the whole floor"),

"catalog.title": ("Каталог", "Katalog", "Catalogue"),
"home.stats.models": ("моделей в каталоге", "katalogdagi model", "models in stock"),
"home.stats.brands": (
 "{count, plural, one {официальный бренд} few {официальных бренда} other {официальных брендов}}",
 "{count, plural, other {rasmiy brend}}",
 "{count, plural, one {official brand} other {official brands}}"),
"home.stats.years": ("лет на рынке", "yil bozorda", "years in business"),
"home.talkToUs": ("Подобрать оборудование", "Jihozlarni tanlash", "Plan your gym"),
"home.turnkeyEyebrow": ("Под ключ", "Kalit topshirish", "Turn-key"),
"home.turnkeyTitle": (
 "Спроектируем и соберём зал целиком",
 "Zalni to‘liq loyihalab yig‘amiz",
 "We plan, deliver and build the whole floor"),
"home.turnkeyText": (
 "От расстановки тренажёров и напольных покрытий до сборки на месте и сервисного обслуживания. Работаем с клубами, отелями и корпоративными залами по всему Узбекистану.",
 "Trenajyorlarni joylashtirish va pol qoplamalaridan tortib, joyida yig‘ish va servisgacha. O‘zbekiston bo‘ylab klublar, mehmonxonalar va korporativ zallar bilan ishlaymiz.",
 "From equipment layout and flooring to on-site assembly and ongoing service. We work with clubs, hotels and corporate gyms across Uzbekistan."),
"home.heroFormTitle": ("Начните прямо сейчас", "Hoziroq boshlang", "Get started today"),
"home.heroFormText": (
 "Оставьте контакты — эксперт по оборудованию свяжется с вами.",
 "Kontaktlaringizni qoldiring — jihozlar bo‘yicha mutaxassis siz bilan bog‘lanadi.",
 "Leave your details and an equipment expert will get in touch."),
"home.heroFormSubmit": ("Отправить заявку", "So‘rov yuborish", "Submit request"),
"home.statsTitle": (
 "Оснащаем залы, которые работают на результат",
 "Natija uchun ishlaydigan zallarni jihozlaymiz",
 "Equipping gyms that are built for results"),
"home.ctaTitle": (
 "Спроектируем ваш будущий зал",
 "Kelajakdagi zalingizni loyihalashtiramiz",
 "Let’s design your next gym"),
"home.ctaButton": ("Получить консультацию", "Maslahat olish", "Request a consultation"),
"home.videoPause": ("Остановить видео", "Videoni to‘xtatish", "Pause video"),
"home.videoPlay": ("Включить видео", "Videoni yoqish", "Play video"),
"catalog.productCount": (
 "{count, plural, one {# товар} few {# товара} many {# товаров} other {# товара}}",
 "{count, plural, other {# ta mahsulot}}",
 "{count, plural, one {# product} other {# products}}"),
"catalog.allProducts": ("Все товары", "Barcha mahsulotlar", "All products"),
"catalog.filters": ("Фильтры", "Filtrlar", "Filters"),
"catalog.sort": ("Сортировка", "Saralash", "Sort"),
"catalog.sortNewest": ("Сначала новые", "Avval yangilari", "Newest first"),
"catalog.sortNameAsc": ("По названию А-Я", "Nomi bo‘yicha A-Z", "Name A-Z"),
"catalog.sortPriceAsc": ("Сначала дешёвые", "Avval arzonlari", "Price: low to high"),
"catalog.sortPriceDesc": ("Сначала дорогие", "Avval qimmatlari", "Price: high to low"),
"catalog.brand": ("Бренд", "Brend", "Brand"),
"catalog.inStockOnly": ("Только в наличии", "Faqat mavjudlari", "In stock only"),
"catalog.nothingFound": ("Товары не найдены", "Mahsulot topilmadi", "No products found"),
"catalog.nothingFoundText": (
 "Попробуйте изменить фильтры или поисковый запрос.",
 "Filtrlarni yoki so‘rovni o‘zgartirib ko‘ring.",
 "Try changing the filters or your search term."),
"catalog.subcategories": ("Подкатегории", "Ichki kategoriyalar", "Subcategories"),

"product.sku": ("Артикул", "Artikul", "SKU"),
"product.availability": ("Наличие", "Mavjudligi", "Availability"),
"product.inStock": ("В наличии", "Mavjud", "In stock"),
"product.outOfStock": ("Нет в наличии", "Mavjud emas", "Out of stock"),
"product.preOrder": ("Предзаказ", "Oldindan buyurtma", "Pre-order"),
"product.onOrder": ("Под заказ", "Buyurtma asosida", "On order"),
"product.view": ("Смотреть товар", "Mahsulotni ko‘rish", "View product"),
"product.priceOnRequest": ("Цена по запросу", "Narx so‘rov bo‘yicha", "Price on request"),
"product.requestPrice": ("Узнать цену", "Narxni bilish", "Request a price"),
"product.description": ("Описание", "Tavsif", "Description"),
"product.noDescription": (
 "Описание скоро появится. Позвоните нам — расскажем всё об этой модели.",
 "Tavsif tez orada qo‘shiladi. Bizga qo‘ng‘iroq qiling — model haqida batafsil aytamiz.",
 "A full description is on its way. Call us and we will walk you through this model."),
"product.specs": ("Характеристики", "Xususiyatlari", "Specifications"),
"product.related": ("Похожие товары", "O‘xshash mahsulotlar", "You may also like"),
"product.gallery": ("Фотографии товара", "Mahsulot rasmlari", "Product photos"),

"common.continueShopping": ("Продолжить покупки", "Xaridni davom ettirish", "Continue shopping"),

"account.firstName": ("Имя", "Ism", "First name"),
"account.lastName": ("Фамилия", "Familiya", "Last name"),

"lead.title": ("Узнать цену", "Narxni bilish", "Request a price"),
"lead.text": (
 "Оставьте контакты — менеджер перезвонит и назовёт актуальную цену.",
 "Kontaktlaringizni qoldiring — menejer qo‘ng‘iroq qilib narxni aytadi.",
 "Leave your contacts and a manager will call you back with the current price."),
"lead.name": ("Ваше имя", "Ismingiz", "Your name"),
"lead.message": ("Сообщение", "Xabar", "Message"),
"lead.sent": ("Заявка отправлена", "So‘rov yuborildi", "Request sent"),
"lead.sentText": (
 "Мы свяжемся с вами в рабочее время.",
 "Ish vaqtida siz bilan bog‘lanamiz.",
 "We will get back to you during business hours."),
"lead.callback": ("Заказать звонок", "Qo‘ng‘iroq buyurtma qilish", "Request a call"),

"account.login": ("Войти", "Kirish", "Sign in"),
"account.register": ("Регистрация", "Ro‘yxatdan o‘tish", "Create account"),
"account.logout": ("Выйти", "Chiqish", "Sign out"),
"account.title": ("Личный кабинет", "Shaxsiy kabinet", "My account"),
"account.profile": ("Профиль", "Profil", "Profile"),
"account.password": ("Пароль", "Parol", "Password"),
"account.noAccount": ("Нет аккаунта?", "Akkaunt yo‘qmi?", "No account yet?"),
"account.haveAccount": ("Уже есть аккаунт?", "Akkaunt bormi?", "Already registered?"),
"account.invalidCredentials": (
 "Неверный e-mail или пароль",
 "E-pochta yoki parol noto‘g‘ri",
 "Wrong email or password"),
"account.emailTaken": (
 "Этот e-mail уже зарегистрирован",
 "Bu e-pochta allaqachon ro‘yxatdan o‘tgan",
 "That email is already registered"),
"account.passwordTooShort": (
 "Пароль должен быть не короче 8 символов",
 "Parol kamida 8 belgidan iborat bo‘lsin",
 "Password must be at least 8 characters"),

"search.title": ("Поиск", "Qidiruv", "Search"),
"search.resultsFor": ("Результаты по запросу", "So‘rov natijalari", "Results for"),

"blog.title": ("Блог", "Blog", "Blog"),
"blog.empty": ("Статей пока нет", "Hozircha maqola yo‘q", "No articles yet"),

"footer.info": ("Информация", "Ma‘lumot", "Information"),
"footer.catalogue": ("Каталог", "Katalog", "Catalogue"),
"footer.contacts": ("Контакты", "Kontaktlar", "Contacts"),
"footer.followUs": ("Мы в соцсетях", "Ijtimoiy tarmoqlarda", "Follow us"),
"footer.rights": ("Все права защищены", "Barcha huquqlar himoyalangan", "All rights reserved"),

"brands.title": ("Бренды", "Brendlar", "Brands"),
"brands.subtitle": (
 "Официальные поставки оборудования от проверенных производителей.",
 "Ishonchli ishlab chiqaruvchilardan rasmiy yetkazib berish.",
 "Official supply from manufacturers we work with directly."),
"contacts.title": ("Контакты", "Kontaktlar", "Contacts"),
"contacts.writeUs": ("Напишите нам", "Bizga yozing", "Write to us"),
"contacts.workingHours": ("Часы работы", "Ish vaqti", "Opening hours"),
"blog.backToBlog": ("Все статьи", "Barcha maqolalar", "All articles"),
"errors.notFoundTitle": ("Страница не найдена", "Sahifa topilmadi", "Page not found"),
"errors.notFoundText": (
 "Возможно, товар снят с продажи или адрес введён неверно.",
 "Balki mahsulot sotuvdan olingan yoki manzil noto‘g‘ri kiritilgan.",
 "The product may have been discontinued, or the address is mistyped."),
"errors.goHome": ("На главную", "Bosh sahifaga", "Go home"),
"errors.serverTitle": ("Не удалось открыть страницу", "Sahifani ochib bo‘lmadi", "This page could not be opened"),
"errors.serverText": (
 "Попробуйте ещё раз через минуту или позвоните нам.",
 "Bir daqiqadan so‘ng qayta urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.",
 "Please try again in a minute, or give us a call."),
"errors.retry": ("Повторить", "Qayta urinish", "Try again"),
"contacts.openMap": ("Открыть на карте", "Xaritada ochish", "Open on the map"),
"product.brand": ("Бренд", "Brend", "Brand"),
"product.category": ("Категория", "Kategoriya", "Category"),

# Titles and descriptions for search engines. A page's own "SEO title" and
# "SEO description" in admin win over these templates.
"seo.homeTitle": (
 "Тренажёры и фитнес-оборудование в Ташкенте",
 "Toshkentda trenajyorlar va fitnes jihozlari",
 "Gym and fitness equipment in Tashkent"),
"seo.homeDescription": (
 "Кардио- и силовые тренажёры, свободные веса и аксессуары для фитнес-клубов и дома. Доставка по Узбекистану, монтаж, гарантия и сервис.",
 "Fitnes-klublar va uy uchun kardio va kuch trenajyorlari, erkin yuklar, aksessuarlar. O‘zbekiston bo‘ylab yetkazib berish, montaj, kafolat va servis.",
 "Cardio and strength machines, free weights and accessories for gyms and homes. Delivery across Uzbekistan, installation, warranty and service."),
"seo.catalogTitle": (
 "Каталог тренажёров и фитнес-оборудования",
 "Trenajyorlar va fitnes jihozlari katalogi",
 "Gym and fitness equipment catalogue"),
"seo.catalogDescription": (
 "Каталог United Sport: кардиотренажёры, силовые тренажёры, скамьи, стойки и аксессуары. Цена по запросу, доставка по Ташкенту и всему Узбекистану.",
 "United Sport katalogi: kardio va kuch trenajyorlari, skameykalar, ustunlar va aksessuarlar. Narx so‘rov bo‘yicha, Toshkent va butun O‘zbekiston bo‘ylab yetkazib berish.",
 "The United Sport catalogue: cardio and strength machines, benches, racks and accessories. Prices on request, delivery in Tashkent and across Uzbekistan."),
"seo.categoryTitle": ("{name} в Ташкенте", "{name} — Toshkentda", "{name} in Tashkent"),
"seo.categoryDescription": (
 "{name}: {count, plural, one {# модель} few {# модели} many {# моделей} other {# модели}} в каталоге United Sport. Доставка по Ташкенту и Узбекистану, монтаж, официальная гарантия и сервис.",
 "{name}: United Sport katalogida {count, plural, other {# ta model}}. Toshkent va O‘zbekiston bo‘ylab yetkazib berish, montaj, rasmiy kafolat va servis.",
 "{name}: {count, plural, one {# model} other {# models}} in the United Sport catalogue. Delivery in Tashkent and across Uzbekistan, installation, official warranty and service."),
"seo.productTitle": ("{name} — {category}", "{name} — {category}", "{name} — {category}"),
"seo.productDescription": (
 "{name} в Ташкенте, раздел «{category}». Узнайте актуальную цену у менеджера. Доставка по Узбекистану, монтаж, официальная гарантия и сервис.",
 "{name} Toshkentda, «{category}» bo‘limi. Joriy narxni menejerdan bilib oling. O‘zbekiston bo‘ylab yetkazib berish, montaj, rasmiy kafolat va servis.",
 "{name} in Tashkent, from our “{category}” range. Ask a manager for the current price. Delivery across Uzbekistan, installation, official warranty and service."),
"seo.brandTitle": ("{name} в Узбекистане — каталог", "{name} O‘zbekistonda — katalog", "{name} in Uzbekistan — catalogue"),
"seo.brandDescription": (
 "Оборудование {name} в United Sport, Ташкент: подбор моделей, цена по запросу, доставка по Узбекистану, монтаж и сервис.",
 "{name} jihozlari United Sport’da, Toshkent: model tanlash, narx so‘rov bo‘yicha, O‘zbekiston bo‘ylab yetkazib berish, montaj va servis.",
 "{name} equipment at United Sport, Tashkent: help choosing a model, prices on request, delivery across Uzbekistan, installation and service."),
"seo.brandsTitle": ("Бренды фитнес-оборудования", "Fitnes jihozlari brendlari", "Fitness equipment brands"),
"seo.blogTitle": ("Статьи о тренажёрах и открытии залов", "Trenajyorlar va zal ochish haqida maqolalar", "Articles on gym equipment and opening a gym"),
"seo.blogDescription": (
 "Как выбрать тренажёр, что нужно для открытия фитнес-клуба и как ухаживать за оборудованием — советы специалистов United Sport.",
 "Trenajyorni qanday tanlash, fitnes-klub ochish uchun nima kerak va jihozlarga qanday qarash — United Sport mutaxassislari maslahatlari.",
 "How to choose a machine, what it takes to open a gym and how to look after equipment — advice from United Sport."),
"seo.contactsTitle": ("Контакты в Ташкенте: телефон и адрес", "Toshkentdagi kontaktlar: telefon va manzil", "Contacts in Tashkent: phone and address"),

# Questions and answers on the home page; also published as FAQPage data and
# in /llms.txt. Every answer repeats what the info pages already promise.
"faq.title": ("Частые вопросы", "Ko‘p so‘raladigan savollar", "Frequently asked questions"),
"faq.q1": ("Доставляете ли вы тренажёры по Узбекистану?", "Trenajyorlarni O‘zbekiston bo‘ylab yetkazib berasizmi?", "Do you deliver across Uzbekistan?"),
"faq.a1": (
 "Да. Доставляем по Ташкенту и во все регионы Узбекистана. Крупногабаритное оборудование заносим в зал и собираем на месте.",
 "Ha. Toshkent va O‘zbekistonning barcha hududlariga yetkazib beramiz. Yirik jihozlarni zalga kiritib, joyida yig‘ib beramiz.",
 "Yes. We deliver in Tashkent and to every region of Uzbekistan. Large machines are carried into the room and assembled on site."),
"faq.q2": ("Сколько ждать заказ?", "Buyurtmani qancha kutish kerak?", "How long does delivery take?"),
"faq.a2": (
 "Позиции в наличии доставляем за 1–3 рабочих дня. По оборудованию под заказ срок уточняет менеджер.",
 "Mavjud mahsulotlarni 1–3 ish kunida yetkazib beramiz. Buyurtma asosidagi jihozlar muddatini menejer aniqlaydi.",
 "Items in stock are delivered within 1–3 working days. For equipment made to order, a manager confirms the lead time."),
"faq.q3": ("Как узнать цену тренажёра?", "Trenajyor narxini qanday bilish mumkin?", "How do I find out the price?"),
"faq.a3": (
 "Нажмите «Узнать цену» на странице товара или позвоните нам — менеджер назовёт актуальную цену и комплектацию.",
 "Mahsulot sahifasidagi narx so‘rash tugmasini bosing yoki bizga qo‘ng‘iroq qiling — menejer joriy narx va komplektatsiyani aytadi.",
 "Use the price request button on the product page or call us — a manager will confirm the current price and configuration."),
"faq.q4": ("Есть ли гарантия и сервис?", "Kafolat va servis bormi?", "Is there a warranty and after-sales service?"),
"faq.a4": (
 "На всё оборудование действует официальная гарантия производителя, срок указан в гарантийном талоне. Диагностику, ремонт и поставку запчастей выполняет собственная сервисная служба.",
 "Barcha jihozlarga ishlab chiqaruvchining rasmiy kafolati amal qiladi, muddati kafolat talonida ko‘rsatiladi. Diagnostika, ta’mirlash va ehtiyot qismlarni o‘z servis xizmatimiz ta’minlaydi.",
 "All equipment carries the manufacturer’s official warranty; the term is stated on the warranty card. Diagnostics, repairs and spare parts are handled by our own service team."),
"faq.q5": ("Можно ли оснастить зал под ключ?", "Zalni to‘liq jihozlab bera olasizmi?", "Can you fit out a whole gym?"),
"faq.a5": (
 "Да. Проектируем зал, подбираем кардио- и силовое оборудование, привозим, собираем и обслуживаем. Работаем с фитнес-клубами, отелями и корпоративными залами.",
 "Ha. Zalni loyihalaymiz, kardio va kuch jihozlarini tanlaymiz, yetkazib beramiz, yig‘amiz va xizmat ko‘rsatamiz. Fitnes-klublar, mehmonxonalar va korporativ zallar bilan ishlaymiz.",
 "Yes. We plan the room, choose the cardio and strength equipment, deliver, assemble and maintain it. We work with fitness clubs, hotels and corporate gyms."),
"faq.q6": ("Как можно оплатить?", "Qanday to‘lash mumkin?", "How can I pay?"),
"faq.a6": (
 "Наличными или картой при получении, а юридические лица — банковским переводом.",
 "Qabul qilishda naqd pul yoki karta orqali, yuridik shaxslar esa bank o‘tkazmasi orqali.",
 "In cash or by card on delivery; companies can pay by bank transfer."),
}

def nest(flat):
    out = {}
    for path, value in flat.items():
        node = out
        parts = path.split(".")
        for p in parts[:-1]:
            node = node.setdefault(p, {})
        node[parts[-1]] = value
    return out

os.makedirs("src/messages", exist_ok=True)
for i, loc in enumerate(L):
    flat = {}
    for key, values in M.items():
        if len(values) != len(L):
            sys.exit(f"'{key}' has {len(values)} translations, expected {len(L)}")
        flat[key] = values[i]
    with open(f"src/messages/{loc}.json", "w", encoding="utf-8") as f:
        json.dump(nest(flat), f, ensure_ascii=False, indent=2)
        f.write("\n")
print(f"✓ {len(M)} keys × {len(L)} locales")
