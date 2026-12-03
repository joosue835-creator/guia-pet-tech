document.addEventListener('DOMContentLoaded', () => {
    const initialState = readInitialUrlState();
    applyActiveCategory(initialState.category);

    const searchInput = document.getElementById('search-input');
    if (searchInput && initialState.search) {
        searchInput.value = initialState.search;
    }

    renderProducts(initialState.category, initialState.search);
    setupFilters();
    setupSearch();
    setupFooterLinks();
    setupHeroCTAs();
});

const escapeHTML = (str) => {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const readInitialUrlState = () => {
    const params = new URLSearchParams(window.location.search);
    const validCategories = ['all', 'caes', 'gatos', 'conforto', 'brinquedos', 'tecnologia'];
    const catParam = (params.get('categoria') || 'all').toLowerCase();
    const searchParam = (params.get('busca') || '').trim();
    return {
        category: validCategories.includes(catParam) ? catParam : 'all',
        search: searchParam
    };
};

const applyActiveCategory = (category) => {
    const items = document.querySelectorAll('.category-item');
    items.forEach(i => i.classList.remove('active'));
    const target = document.querySelector(`.category-item[data-category="${category}"]`);
    if (target) {
        target.classList.add('active');
    }
};

// Helper para traduzir chaves de categoria em títulos amigáveis
const getCategoryTitle = (key) => {
    const categoryNames = {
        all: 'Produtos em Destaque',
        caes: 'Produtos para Cães 🐶',
        gatos: 'Produtos para Gatos 🐱',
        conforto: 'Conforto & Bem-Estar 🛏️',
        brinquedos: 'Brinquedos & Diversão 🎾',
        tecnologia: 'Tecnologia Pet 🤖'
    };
    return categoryNames[key] || 'Produtos em Destaque';
};

// Gerador de Estrelas de Avaliação
const generateStarsHTML = (rating) => {
    const rounded = Math.round(rating);
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += i <= rounded ? '★' : '☆';
    }
    return stars;
};

// Criação dinâmica de um Card de Produto com links reais <a href>
const createProductCard = (product, index) => {
    const card = document.createElement('article');
    card.className = 'ml-card';
    card.style.animationDelay = `${Math.min(index * 0.03, 0.3)}s`;

    const oldPrice = product.originalPrice || calculateOldPrice(product.price);
    const badgeClass = product.badge
        ? product.badge.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        : '';

    const safeName = escapeHTML(product.name);
    const safeLink = escapeHTML(product.link);
    const safeImage = escapeHTML(product.image);

    card.innerHTML = `
        <a href="${safeLink}" target="_blank" rel="sponsored noopener noreferrer" class="card-img-link" aria-label="Ver ${safeName} no Mercado Livre">
            <div class="card-img">
                ${product.badge ? `<span class="card-badge ${badgeClass}">${escapeHTML(product.badge)}</span>` : ''}
                <img src="${safeImage}" alt="${safeName}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=500&q=60';">
            </div>
        </a>
        <div class="card-content">
            <a href="${safeLink}" target="_blank" rel="sponsored noopener noreferrer" class="card-title-link">
                <h3 class="card-title">${safeName}</h3>
            </a>
            <div class="card-rating">
                <span class="rating-stars" aria-hidden="true">${generateStarsHTML(product.rating)}</span>
                <span class="rating-value">${product.rating.toFixed(1)}</span>
                <span class="rating-count">(${product.reviewsCount} avaliações)</span>
            </div>
            <div class="card-price-row">
                <span class="old-price">${escapeHTML(oldPrice)}</span>
                <span class="new-price">${escapeHTML(product.price)}</span>
                <span class="installments">em 10x de ${calculateInstallment(product.price)} sem juros</span>
            </div>
            ${product.freeShipping ? `
                <div class="shipping-badge">🟢 Frete grátis</div>
                <div class="delivery-info">🚚 Chega amanhã</div>
            ` : ''}
            <a href="${safeLink}" target="_blank" rel="sponsored noopener noreferrer" class="card-cta-btn">
                <span>Ver no Mercado Livre</span>
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" aria-hidden="true" style="display:inline-block; vertical-align:middle;"><path d="M5 12h14M12 5l7 7-7 7"></path></svg>
            </a>
        </div>
    `;

    card.querySelectorAll('a[href]').forEach((anchor) => {
        anchor.addEventListener('click', () => {
            registrarClique(product, 'vitrine');
        });
    });

    return card;
};

// Renderiza a grade ou seções de produtos instantaneamente (sem atraso artificial)
const renderProducts = (filter = 'all', searchQuery = '') => {
    const container = document.getElementById('product-area');
    if (!container) return;

    container.innerHTML = '';

    const matchSearch = (p) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    };

    if (searchQuery || filter !== 'all') {
        let filtered = products.filter(matchSearch);

        if (filter !== 'all') {
            filtered = filtered.filter(p => p.categories.includes(filter));
        }

        const titleText = searchQuery ? `Resultados para "${searchQuery}"` : getCategoryTitle(filter);

        const heading = document.createElement('h2');
        heading.className = 'section-heading';
        heading.textContent = titleText;
        container.appendChild(heading);

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.innerHTML = `<span>🔍</span><p>Nenhum produto encontrado. Tente outro termo.</p>`;
            container.appendChild(empty);
            return;
        }

        const grid = document.createElement('div');
        grid.className = 'marketplace-grid';

        filtered.forEach((product, index) => {
            grid.appendChild(createProductCard(product, index));
        });

        container.appendChild(grid);
    } else {
        const sectionsData = [
            { id: 'caes', title: 'Produtos para Cães 🐶', filterKey: 'caes' },
            { id: 'gatos', title: 'Produtos para Gatos 🐱', filterKey: 'gatos' },
            { id: 'tecnologia', title: 'Tecnologia Pet 🤖', filterKey: 'tecnologia' },
            { id: 'conforto', title: 'Conforto & Bem-estar 🛏️', filterKey: 'conforto' }
        ];

        let hasAnyProduct = false;

        sectionsData.forEach(sec => {
            const filtered = products.filter(p => p.categories.includes(sec.filterKey));
            if (filtered.length === 0) return;

            hasAnyProduct = true;

            const sectionEl = document.createElement('section');
            sectionEl.className = 'section-category';
            sectionEl.id = `section-${sec.id}`;

            const heading = document.createElement('h2');
            heading.className = 'section-heading';
            heading.textContent = sec.title;
            sectionEl.appendChild(heading);

            const grid = document.createElement('div');
            grid.className = 'marketplace-grid';

            filtered.forEach((product, idx) => {
                grid.appendChild(createProductCard(product, idx));
            });

            sectionEl.appendChild(grid);
            container.appendChild(sectionEl);
        });

        if (!hasAnyProduct) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.innerHTML = `<span>📦</span><p>Nenhum produto cadastrado no momento.</p>`;
            container.appendChild(empty);
        }
    }
};

// Event Listeners para Busca
const setupSearch = () => {
    const input = document.getElementById('search-input');
    if (!input) return;
    let debounceTimer;
    input.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const active = document.querySelector('.category-item.active');
            const cat = active ? active.dataset.category : 'all';
            renderProducts(cat, e.target.value.trim());
        }, 180);
    });
};

// Event Listeners para Filtros do Menu
const setupFilters = () => {
    const items = document.querySelectorAll('.category-item');
    items.forEach(item => {
        item.addEventListener('click', () => {
            const category = item.dataset.category;
            applyActiveCategory(category);

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';

            renderProducts(category, '');

            if (typeof window.trackSiteEvent === 'function') {
                window.trackSiteEvent('filter_category', { category });
            }
        });
    });
};

// Event Listeners para Banners do Hero (Scroll & Auto-Filtro)
const setupHeroCTAs = () => {
    document.querySelectorAll('.hero-cta').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetCat = btn.dataset.target;
            applyActiveCategory(targetCat);

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';

            renderProducts(targetCat, '');

            const productArea = document.getElementById('product-area');
            if (productArea) {
                productArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
};

// Event Listeners para Links do Footer
const setupFooterLinks = () => {
    document.querySelectorAll('[data-cat]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const cat = link.dataset.cat;
            applyActiveCategory(cat);

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';

            renderProducts(cat, '');

            const productArea = document.getElementById('product-area');
            if (productArea) {
                productArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
};

// Cálculos automáticos de preço (serão substituídos na Fase 2 por aviso de preço atualizado na loja)
const calculateInstallment = (priceString) => {
    const num = parseFloat(priceString.replace('R$', '').replace(/\./g, '').replace(',', '.').trim());
    return `R$ ${(num / 10).toFixed(2).replace('.', ',')}`;
};

const calculateOldPrice = (priceString) => {
    const num = parseFloat(priceString.replace('R$', '').replace(/\./g, '').replace(',', '.').trim());
    return `R$ ${(num * 1.25).toFixed(2).replace('.', ',')}`;
};

// Analytics / Registro de Conversão
const registrarClique = (product, placement = 'vitrine', store = 'Mercado Livre') => {
    if (typeof window.trackAffiliateClick === 'function') {
        window.trackAffiliateClick(product, placement, store);
    }
};
