(function () {
const STORAGE_KEY = 'nova_wear_wishlist_v1';
let wishlist = loadWishlist();
  // ============================================================
  // 1. ХРАНИЛИЩЕ ИЗБРАННОГО
  // ============================================================

  function loadWishlist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveWishlist(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function isWished(name) {
    return wishlist.some(function (item) {
      return item.name === name;
    });
  }

  // ============================================================
  // 2. ДАННЫЕ ТОВАРА ИЗ КАРТОЧКИ
  // ============================================================

  function getProductData(card) {
    const name =
      card.querySelector('.product-name, .product-title, h3, h4')?.textContent.trim() ||
      card.getAttribute('data-name') ||
      'Товар';

    const price =
      card.querySelector('.product-price, .price')?.textContent.trim() ||
      card.getAttribute('data-price') ||
      '';

    const category =
      card.querySelector('.product-category, .category')?.textContent.trim() ||
      card.getAttribute('data-category') ||
      '';

    const imgEl = card.querySelector('img');
    const img = imgEl?.getAttribute('src') || card.getAttribute('data-img') || '';

    return { name, price, category, img };
  }

  // ============================================================
  // 3. ЗАПОЛНЕНИЕ СТРАНИЦЫ ТОВАРА
  // ============================================================

  function fillProductPage(data) {
    const page = document.getElementById('page-product');
    if (!page) return;

    // Фото
    const pageImg = page.querySelector('.product-gallery img') || page.querySelector('img');
    if (pageImg && data.img) {
      pageImg.src = data.img;
      pageImg.alt = data.name;
    }

    // Название
    const title = page.querySelector('h1');
    if (title) title.textContent = data.name;

    // Цена
    const priceEl = page.querySelector('.price-large, .product-price');
    if (priceEl) priceEl.textContent = data.price;

    // Бренд оставляем, категорию кладём в артикул/подпись
    const brand = page.querySelector('.product-info-detail > div:first-child');
    if (brand) brand.textContent = 'NOVA ESSENTIALS';

    // Описание
    const desc = page.querySelector('.description');
    if (desc) {
      desc.textContent =
        'Модель из коллекции NOVA WEAR. Лёгкая, комфортная и подходит для повседневных образов.';
    }

    // Артикул
     const article = page.querySelector('.article');
    if (article) {
      article.textContent =
        (data.category ? data.category + ' · ' : '') +
        'Артикул: NW-' + Math.floor(1000 + Math.random() * 9000) +
        ' · ★★★★★ (28 отзывов)';
    }

    // Запомнить текущий товар
    page.dataset.currentName = data.name;
    page.dataset.currentPrice = data.price;
    page.dataset.currentCategory = data.category || '';
    page.dataset.currentImg = data.img || '';

    // Кнопка избранного
    const wishBtn = page.querySelector('.wishlist-btn');
    if (wishBtn) {
      const active = isWished(data.name);
      wishBtn.textContent = active ? '♥ В избранном' : '♡ В избранное';
      wishBtn.style.background = active ? '#fce8e8' : '#f0f0f0';
    }
  }

  // ============================================================
  // 4. ПОКАЗ СТРАНИЦЫ
  // ============================================================

  function showPage(pageId) {
    document.querySelectorAll('.page').forEach(function (p) {
      p.classList.remove('active');
    });

    let target = document.getElementById('page-' + pageId);

    if (pageId === 'wishlist') {
      target = ensureWishlistPage();
    }

    if (target) {
      target.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (pageId === 'wishlist') {
      renderWishlist();
    }
  }

  // ============================================================
  // 5. СТРАНИЦА ИЗБРАННОГО
  // ============================================================

  function ensureWishlistPage() {
    let page = document.getElementById('page-wishlist');
    if (page) return page;

    page = document.createElement('main');
    page.id = 'page-wishlist';
    page.className = 'page';
    page.innerHTML =
      '<div class="container">' +
        '<div class="breadcrumbs" style="margin-top:24px;">' +
          '<a href="#" data-page="home">Главная</a> / Избранное' +
        '</div>' +
        '<h1 style="font-size:36px; margin-bottom:8px;">Избранное</h1>' +
        '<p style="color:#6b6b6b; margin-bottom:32px;">Товары, которые вы отметили сердечком</p>' +
        '<div id="wishlist-grid" class="product-grid"></div>' +
        '<div id="wishlist-empty" class="wishlist-empty" style="display:none;">' +
          '<p>В избранном пока ничего нет.</p>' +
          '<a href="#" class="btn" data-page="catalog">Перейти в каталог</a>' +
        '</div>' +
      '</div>';

    const footer = document.querySelector('footer');
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(page, footer);
    } else {
      document.body.appendChild(page);
    }

    return page;
  }

  function renderWishlist() {
    const page = ensureWishlistPage();
    const grid = page.querySelector('#wishlist-grid');
    const empty = page.querySelector('#wishlist-empty');
    if (!grid || !empty) return;

    grid.innerHTML = '';

    if (wishlist.length === 0) {
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';

    wishlist.forEach(function (item) {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.setAttribute('data-name', item.name);
      card.setAttribute('data-price', item.price);
      card.setAttribute('data-category', item.category || '');
      card.setAttribute('data-img', item.img || '');

      card.innerHTML =
        '<div class="image-placeholder">' +
          '<span class="wish-icon" title="Убрать из избранного">♥</span>' +
          '<img src="' + item.img + '" alt="' + item.name + '">' +
        '</div>' +
        '<div class="product-info">' +
          '<div class="product-category">' + (item.category || '') + '</div>' +
          '<div class="product-name">' + item.name + '</div>' +
          '<div class="product-price">' + item.price + '</div>' +
        '</div>';

      card.addEventListener('click', function (e) {
        if (e.target.closest('.wish-icon')) return;
        fillProductPage({
          name: item.name,
          price: item.price,
          category: item.category || '',
          img: item.img || ''
        });
        showPage('product');
      });

      card.querySelector('.wish-icon').addEventListener('click', function (e) {
        e.stopPropagation();
        wishlist = wishlist.filter(function (i) {
          return i.name !== item.name;
        });
        saveWishlist(wishlist);
        updateCounters();
        renderWishlist();
        syncIcons();
      });

      grid.appendChild(card);
    });
  }

  // ============================================================
  // 6. СИНХРОНИЗАЦИЯ СЕРДЕЧЕК
  // ============================================================

  function getAllWishIcons() {
    return Array.from(document.querySelectorAll('.wish-icon, [data-wish]'));
  }

  function getCardForIcon(icon) {
    return icon.closest('.product-card, .card, [data-product]') || icon.parentElement;
  }

  function syncIcons() {
    getAllWishIcons().forEach(function (icon) {
      if (icon.closest('#wishlist-grid')) return;

      const card = getCardForIcon(icon);
      if (!card) return;

      const data = getProductData(card);
      const active = isWished(data.name);

      icon.textContent = active ? '♥' : '♡';
      icon.style.color = active ? '#d9534f' : '';
    });
  }

  function updateCounters() {
    document.querySelectorAll('.wishlist-count, [data-wishlist-count]').forEach(function (el) {
      el.textContent = wishlist.length;
    });
  }

  // ============================================================
  // 7. ОБРАБОТЧИКИ КЛИКОВ
  // ============================================================

  // Клик по сердечку в карточке товара (фаза захвата, чтобы не уйти на товар)
  document.addEventListener('click', function (e) {
    const icon = e.target.closest('.wish-icon, [data-wish]');
    if (!icon) return;
    if (icon.closest('#wishlist-grid')) return;

    const card = getCardForIcon(icon);
    if (!card) return;

    e.preventDefault();
    e.stopPropagation();

    const data = getProductData(card);

    if (isWished(data.name)) {
      wishlist = wishlist.filter(function (i) {
        return i.name !== data.name;
      });
    } else {
      wishlist.push(data);
    }

    saveWishlist(wishlist);
    updateCounters();
    syncIcons();
    renderWishlist();
  }, true);

    // Клик по карточке товара — открыть страницу товара с его данными
  document.addEventListener('click', function (e) {
    if (e.target.closest('.wish-icon, [data-wish]')) return;

    const card = e.target.closest('.product-card');
    if (!card) return;
    if (card.closest('#wishlist-grid')) return;
    if (!card.hasAttribute('data-page')) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const data = getProductData(card);
    console.log('CARD CLICK:', data);
    fillProductPage(data);
    showPage('product');
  }, true);
  
  // Кнопка "В избранное" в карточке товара
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.wishlist-btn');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const page = document.getElementById('page-product');
    const name =
      page?.dataset.currentName ||
      page?.querySelector('h1')?.textContent.trim() ||
      'Товар';
    const price =
      page?.dataset.currentPrice ||
      page?.querySelector('.price-large')?.textContent.trim() ||
      '';
    const category = page?.dataset.currentCategory || 'NOVA ESSENTIALS';
    const img =
      page?.dataset.currentImg ||
      page?.querySelector('.product-gallery img')?.getAttribute('src') ||
      '';

    if (isWished(name)) {
      wishlist = wishlist.filter(function (i) {
        return i.name !== name;
      });
      btn.textContent = '♡ В избранное';
      btn.style.background = '#f0f0f0';
    } else {
      wishlist.push({ name, price, category, img });
      btn.textContent = '♥ В избранном';
      btn.style.background = '#fce8e8';
    }

    saveWishlist(wishlist);
    updateCounters();
    syncIcons();
    renderWishlist();
  }, true);

  // Переходы (кнопки, ссылки), кроме карточек товара
  document.addEventListener('click', function (e) {
    const trigger = e.target.closest('[data-page]');
    if (!trigger) return;
    if (e.target.closest('.wish-icon, [data-wish]')) return;
    if (trigger.classList.contains('product-card')) return;
    if (trigger.closest('.product-card')) return;

    e.preventDefault();
    showPage(trigger.getAttribute('data-page'));
  });

  // ============================================================
  // 8. КОРЗИНА: КОЛИЧЕСТВО, УДАЛЕНИЕ, ПЕРЕСЧЁТ
  // ============================================================

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.quantity-selector button');
    if (!btn) return;

    const selector = btn.closest('.quantity-selector');
    const valueEl = selector.querySelector('span');
    if (!valueEl) return;

    let value = parseInt(valueEl.textContent, 10) || 1;
    const action = btn.textContent.trim();

    if (action === '−') {
      value = Math.max(1, value - 1);
    } else if (action === '+') {
      value += 1;
    }

    valueEl.textContent = value;

    if (btn.closest('#page-cart')) {
      updateCartSummary();
    }
  });

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.remove-link');
    if (!btn) return;
    e.preventDefault();

    const item = btn.closest('.cart-item');
    if (item) {
      item.remove();
      updateCartSummary();
    }
  });

  function updateCartSummary() {
    const items = document.querySelectorAll('#page-cart .cart-item');
    const countEl = document.querySelector('#page-cart .summary-row span:first-child');
    const totalEl = document.querySelector('#page-cart .summary-row.total span:last-child');

    let total = 0;

    items.forEach(function (item) {
      const priceText = item.querySelector('.cart-item-price')?.textContent || '0';
      const price = parseInt(priceText.replace(/\D/g, ''), 10) || 0;

      const qtyEl = item.querySelector('.quantity-selector span');
      const qty = qtyEl ? parseInt(qtyEl.textContent, 10) || 1 : 1;

      total += price * qty;
    });

    if (countEl) {
      countEl.textContent = 'Товары (' + items.length + ')';
    }

    if (totalEl) {
      totalEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
    }
  }

  // ============================================================
  // 9. ПРОЧЕЕ: РАЗМЕРЫ, ФИЛЬТРЫ, ПРОМОКОД, ДЕМО-КНОПКИ
  // ============================================================

  // Выбор размера в карточке товара
  document.addEventListener('click', function (e) {
    const sizeBtn = e.target.closest('.size-buttons span');
    if (!sizeBtn) return;

    const isColor =
      sizeBtn.closest('.size-buttons') &&
      sizeBtn.parentElement.previousElementSibling &&
      sizeBtn.parentElement.previousElementSibling.textContent.includes('ЦВЕТ');
    if (isColor) return;

    const parent = sizeBtn.closest('.size-buttons');
    parent.querySelectorAll('span').forEach(function (s) {
      s.classList.remove('selected');
      s.style.background = '';
      s.style.borderColor = '';
    });

    sizeBtn.classList.add('selected');
  });

  // Выбор размера в фильтрах
  document.addEventListener('click', function (e) {
    const sizeBtn = e.target.closest('.size-list span');
    if (!sizeBtn) return;

    sizeBtn.classList.toggle('selected');
  });

  // Применить фильтры — демо
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.filter-sidebar .btn');
    if (!btn) return;
    e.preventDefault();
    alert('Фильтры применены (демо)');
  });

  // Промокод — демо
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.promo-input button');
    if (!btn) return;
    e.preventDefault();

    const input = btn.closest('.promo-input').querySelector('input');
    if (input && input.value.trim()) {
      alert('Промокод "' + input.value.trim() + '" применён (демо)');
    } else {
      alert('Введите промокод');
    }
  });

  // Перейти к оформлению — демо
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.contact-form .btn');
    if (!btn) return;
    e.preventDefault();
    alert('Переход к оформлению заказа (демо-экран)');
  });

  // ============================================================
  // 10. ИНИЦИАЛИЗАЦИЯ
  // ============================================================

  function init() {
    updateCounters();
    syncIcons();
    renderWishlist();
    showPage('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();