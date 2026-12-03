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
    setupModal();

    if (initialState.productSlug) {
        const targetProduct = products.find(p => p.slug === initialState.productSlug || String(p.id) === initialState.productSlug);
        if (targetProduct) {
            openProductModal(targetProduct);
        }
    }
});

const escapeHTML = (str) => {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const toSlugClass = (text) => {
    return String(text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

const readInitialUrlState = () => {
    const params = new URLSearchParams(window.location.search);
    const validCategories = ['all', 'caes', 'gatos', 'conforto', 'brinquedos', 'tecnologia'];
    const catParam = (params.get('categoria') || 'all').toLowerCase();
    const searchParam = (params.get('busca') || '').trim();
    const productSlug = (params.get('produto') || '').trim();
    return {
        category: validCategories.includes(catParam) ? catParam : 'all',
        search: searchParam,
        productSlug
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

const getCategoryTitle = (key) => {
    const categoryNames = {
        all: 'Curadoria em Destaque',
        caes: 'Seleção para Cães 🐶',
        gatos: 'Seleção para Gatos 🐱',
        conforto: 'Conforto & Bem-Estar 🛏️',
        brinquedos: 'Brinquedos & Enriquecimento 🎾',
        tecnologia: 'Tecnologia Pet & Hidratação 🤖'
    };
    return categoryNames[key] || 'Curadoria em Destaque';
};

const getProductOffers = (product) => {
    if (Array.isArray(product.offers) && product.offers.length > 0) {
        return product.offers.filter(o => o && o.url);
    }
    if (product.link) {
        return [{ store: 'Mercado Livre', url: product.link, primary: true }];
    }
    return [];
};

const getStoreButtonClass = (storeName) => {
    const slug = toSlugClass(storeName);
    if (slug.includes('amazon')) return 'store-amazon';
    if (slug.includes('shopee')) return 'store-shopee';
    return 'store-ml';
};

const buildOfferButtonsHTML = (product) => {
    const offers = getProductOffers(product);
    return offers.map((offer) => {
        const storeClass = getStoreButtonClass(offer.store);
        const safeUrl = escapeHTML(offer.url);
        const safeStore = escapeHTML(offer.store);
        return `
            <a href="${safeUrl}" target="_blank" rel="sponsored noopener noreferrer" class="card-cta-btn ${storeClass}" data-store="${safeStore}">
                <span>Ver Preço no ${safeStore}</span>
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" aria-hidden="true" style="display:inline-block; vertical-align:middle;"><path d="M5 12h14M12 5l7 7-7 7"></path></svg>
            </a>
        `;
    }).join('');
};

// Criação dinâmica de Card honesto (sem preços/avaliações fixas ou desatualizadas)
const createProductCard = (product, index) => {
    const card = document.createElement('article');
    card.className = 'ml-card';
    card.style.animationDelay = `${Math.min(index * 0.03, 0.25)}s`;

    const tagText = product.tag || 'Curadoria Pet';
    const tagClass = toSlugClass(tagText);
    const safeName = escapeHTML(product.name);
    const safeImage = escapeHTML(product.image);
    const safeDesc = escapeHTML(product.description || '');

    card.innerHTML = `
        <button type="button" class="card-img-trigger" aria-label="Ver resumo e checklist de ${safeName}">
            <div class="card-img">
                <span class="card-badge ${tagClass}">${escapeHTML(tagText)}</span>
                <img src="${safeImage}" alt="${safeName}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=500&q=60';">
            </div>
        </button>
        <div class="card-content">
            <button type="button" class="card-title-trigger">
                <h3 class="card-title">${safeName}</h3>
            </button>
            <p class="card-desc">${safeDesc}</p>
            <div class="card-live-price-box">
                <span class="live-price-label">Consulta em tempo real</span>
                <span class="live-price-sub">Veja preço atualizado, frete e avaliações recentes direto no anúncio.</span>
            </div>
            <div class="card-actions">
                ${buildOfferButtonsHTML(product)}
                <button type="button" class="card-details-btn">Ver resumo e checklist</button>
            </div>
            <div class="card-affiliate-hint">Link de afiliado · sem custo extra</div>
        </div>
    `;

    card.querySelectorAll('.card-img-trigger, .card-title-trigger, .card-details-btn').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            openProductModal(product);
        });
    });

    card.querySelectorAll('a.card-cta-btn').forEach((anchor) => {
        anchor.addEventListener('click', () => {
            registrarClique(product, 'vitrine', anchor.dataset.store || 'Mercado Livre');
        });
    });

    return card;
};

// Renderiza a grade ou seções sem duplicação na visão "Todos"
const renderProducts = (filter = 'all', searchQuery = '') => {
    const container = document.getElementById('product-area');
    if (!container) return;

    container.innerHTML = '';

    const matchSearch = (p) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            p.name.toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q)) ||
            (p.tag && p.tag.toLowerCase().includes(q))
        );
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
        // Na home ("Todos"), cada um dos 16 itens aparece uma única vez, com Tecnologia Pet no topo
        const shownIds = new Set();
        const sectionsData = [
            { id: 'tecnologia', title: 'Tecnologia Pet & Hidratação 🤖', filterFn: (p) => p.categories.includes('tecnologia') },
            { id: 'gatos', title: 'Seleção para Gatos 🐱', filterFn: (p) => p.categories.includes('gatos') },
            { id: 'caes', title: 'Seleção para Cães 🐶', filterFn: (p) => p.categories.includes('caes') }
        ];

        let hasAnyProduct = false;

        sectionsData.forEach(sec => {
            const filtered = products.filter(p => !shownIds.has(p.id) && sec.filterFn(p));
            if (filtered.length === 0) return;

            filtered.forEach(p => shownIds.add(p.id));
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

// Modal de Resumo & Checklist do Produto
const setupModal = () => {
    const backdrop = document.getElementById('product-modal-backdrop');
    const closeBtn = document.getElementById('modal-close-btn');
    if (!backdrop || !closeBtn) return;

    closeBtn.addEventListener('click', closeProductModal);
    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
            closeProductModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !backdrop.hidden) {
            closeProductModal();
        }
    });
};

const openProductModal = (product) => {
    const backdrop = document.getElementById('product-modal-backdrop');
    const body = document.getElementById('modal-body-content');
    if (!backdrop || !body) return;

    const checklistItems = (typeof buyerChecklists !== 'undefined' && buyerChecklists[product.checklistType])
        ? buyerChecklists[product.checklistType]
        : [
            'Confira medidas, material e indicação de porte diretamente na descrição do vendedor.',
            'Leia avaliações recentes de compradores e verifique o prazo de entrega para o seu CEP.'
        ];

    const safeName = escapeHTML(product.name);
    const safeImage = escapeHTML(product.image);
    const safeTag = escapeHTML(product.tag || 'Curadoria Pet');
    const safeDesc = escapeHTML(product.description || '');

    body.innerHTML = `
        <div class="modal-grid">
            <div class="modal-img-wrap">
                <img src="${safeImage}" alt="${safeName}">
            </div>
            <div>
                <span class="modal-tag">${safeTag}</span>
                <h3 id="modal-product-title" class="modal-title">${safeName}</h3>
                <p class="modal-desc">${safeDesc}</p>

                <div class="modal-checklist">
                    <h4>O que conferir no anúncio antes de comprar</h4>
                    <ul>
                        ${checklistItems.map(item => `<li>${escapeHTML(item)}</li>`).join('')}
                    </ul>
                </div>

                <div class="modal-editorial-note">
                    <strong>Nota editorial:</strong> curadoria baseada nas informações do catálogo/anúncio. Não realizamos teste físico deste item — consulte preço atualizado, frete, especificações completas e avaliações recentes na página oficial da loja.
                </div>

                <div class="modal-offers">
                    ${buildOfferButtonsHTML(product)}
                </div>
                <p class="modal-affiliate-disclaimer">Link de afiliado: podemos receber comissão em compras qualificadas, sem custo extra para você.</p>
            </div>
        </div>
    `;

    body.querySelectorAll('a.card-cta-btn').forEach((anchor) => {
        anchor.addEventListener('click', () => {
            registrarClique(product, 'modal', anchor.dataset.store || 'Mercado Livre');
        });
    });

    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    if (typeof window.trackSiteEvent === 'function') {
        window.trackSiteEvent('view_product_modal', {
            product_id: String(product.id),
            product_name: product.name
        });
    }
};

const closeProductModal = () => {
    const backdrop = document.getElementById('product-modal-backdrop');
    if (!backdrop) return;
    backdrop.hidden = true;
    document.body.style.overflow = '';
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
    const items = document.querySelectorAll('.category-item[data-category]');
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

// Event Listeners para Banners do Hero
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

// Analytics / Registro de Conversão
const registrarClique = (product, placement = 'vitrine', store = 'Mercado Livre') => {
    if (typeof window.trackAffiliateClick === 'function') {
        window.trackAffiliateClick(product, placement, store);
    }
};
