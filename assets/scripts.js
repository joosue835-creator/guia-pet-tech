document.addEventListener('DOMContentLoaded', () => {
    const initialState = readInitialUrlState();
    applyActiveCategory(initialState.category);

    const searchInput = document.getElementById('search-input');
    if (searchInput && initialState.search) {
        searchInput.value = initialState.search;
    }

    filterEditorialArticles(initialState.category, initialState.search);
    renderProducts(initialState.category, initialState.search);
    setupFilters();
    setupSearch();
    setupFooterLinks();
    setupHeroCTAs();
    setupResetFilterButton();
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
    const validCategories = ['all', 'caes', 'gatos', 'saude', 'alimentacao', 'produtos', 'conforto', 'brinquedos', 'tecnologia'];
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
    const items = document.querySelectorAll('.category-item[data-category]');
    items.forEach(i => i.classList.remove('active'));
    const target = document.querySelector(`.category-item[data-category="${category}"]`);
    if (target) {
        target.classList.add('active');
    } else if (['conforto', 'brinquedos', 'tecnologia'].includes(category)) {
        const prodTab = document.querySelector('.category-item[data-category="produtos"]');
        if (prodTab) prodTab.classList.add('active');
    }
};

const getCategoryTitle = (key) => {
    const categoryNames = {
        all: 'Seleção completa da redação',
        caes: 'Seleção para Cães',
        gatos: 'Seleção para Gatos',
        saude: 'Saúde, Hidratação & Higiene',
        alimentacao: 'Hidratação & Alimentação',
        produtos: 'Todos os Produtos Curados',
        conforto: 'Conforto & Bem-Estar',
        brinquedos: 'Brinquedos & Enriquecimento',
        tecnologia: 'Tecnologia Pet & Hidratação'
    };
    return categoryNames[key] || 'Seleção da redação';
};

const getEditorialCategoryLabel = (key) => {
    const labels = {
        caes: 'Cães',
        gatos: 'Gatos',
        saude: 'Saúde',
        alimentacao: 'Alimentação',
        produtos: 'Produtos',
        conforto: 'Conforto',
        brinquedos: 'Brinquedos',
        tecnologia: 'Tecnologia Pet'
    };
    return labels[key] || 'Todos';
};

// Filtra os cartões editoriais de artigos na capa da revista
const filterEditorialArticles = (category = 'all', searchQuery = '') => {
    const cards = document.querySelectorAll('#recent-articles-grid .article-card');
    const notice = document.getElementById('category-filter-notice');
    const noticeText = document.getElementById('category-filter-text');
    const heading = document.getElementById('editorial-grid-heading');
    if (!cards.length) return;

    const q = (searchQuery || '').toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
        const cats = (card.dataset.articleCats || '').split(',').map(s => s.trim());
        const isCoverDuplicate = card.dataset.coverDuplicate === 'true';
        const text = card.textContent.toLowerCase();

        let show = true;
        if (q) {
            show = text.includes(q);
        } else if (category === 'all') {
            show = !isCoverDuplicate;
        } else if (category === 'produtos') {
            show = true;
        } else {
            show = cats.includes(category);
        }

        card.hidden = !show;
        if (show) visibleCount++;
    });

    if (heading) {
        if (q) {
            heading.textContent = `Artigos para "${searchQuery}"`;
        } else if (category !== 'all') {
            heading.textContent = `Guias em ${getEditorialCategoryLabel(category)}`;
        } else {
            heading.textContent = 'Artigos recentes';
        }
    }

    if (notice && noticeText) {
        if (q || category !== 'all') {
            const label = q ? `busca "${searchQuery}"` : `editoria ${getEditorialCategoryLabel(category)}`;
            noticeText.textContent = `Mostrando ${visibleCount} ${visibleCount === 1 ? 'guia' : 'guias'} para ${label}.`;
            notice.classList.add('is-visible');
        } else {
            notice.classList.remove('is-visible');
        }
    }
};

const matchesProductCategory = (product, filter) => {
    if (filter === 'all' || filter === 'produtos') return true;
    if (filter === 'saude') {
        return ['hidratacao', 'higiene_caes', 'higiene_gatos', 'banho'].includes(product.checklistType);
    }
    if (filter === 'alimentacao') {
        return product.checklistType === 'hidratacao' || product.id === 10;
    }
    return Array.isArray(product.categories) && product.categories.includes(filter);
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
                <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="2.6" fill="none" aria-hidden="true" style="display:inline-block; vertical-align:middle;"><path d="M5 12h14M12 5l7 7-7 7"></path></svg>
            </a>
        `;
    }).join('');
};

// Criação dinâmica de Card editorial honesto (sem preços fixos)
const createProductCard = (product, index) => {
    const card = document.createElement('article');
    card.className = 'ml-card';
    card.style.animationDelay = `${Math.min(index * 0.025, 0.2)}s`;

    const tagText = product.tag || 'Curadoria Pet';
    const tagClass = toSlugClass(tagText);
    const safeName = escapeHTML(product.name);
    const safeImage = escapeHTML(product.image);
    const safeDesc = escapeHTML(product.description || '');

    card.innerHTML = `
        <button type="button" class="card-img-trigger" aria-label="Ver resumo e checklist de ${safeName}">
            <div class="card-img">
                <span class="card-badge ${tagClass}">${escapeHTML(tagText)}</span>
                <img src="${safeImage}" alt="${safeName}" loading="lazy" onerror="this.src='/assets/logo.png';">
            </div>
        </button>
        <div class="card-content">
            <button type="button" class="card-title-trigger">
                <h3 class="card-title">${safeName}</h3>
            </button>
            <p class="card-desc">${safeDesc}</p>
            <div class="card-live-price-box">
                <span class="live-price-label">Consulta em tempo real</span>
                <span class="live-price-sub">Confira preço atual, frete e avaliações recentes no anúncio.</span>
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

// Renderiza a vitrine curada sem duplicação na visão "Todos" / "Produtos"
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

    if (searchQuery || (filter !== 'all' && filter !== 'produtos')) {
        let filtered = products.filter(matchSearch);

        if (filter !== 'all' && filter !== 'produtos') {
            filtered = filtered.filter(p => matchesProductCategory(p, filter));
        }

        const titleText = searchQuery ? `Produtos para "${searchQuery}"` : getCategoryTitle(filter);

        const heading = document.createElement('h3');
        heading.className = 'section-heading';
        heading.textContent = titleText;
        container.appendChild(heading);

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.innerHTML = `<span>🔍</span><p>Nenhum produto encontrado para este filtro. Tente outro termo.</p>`;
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
        // Na capa ("all" ou "produtos"), cada um dos 16 itens aparece uma única vez por seção
        const shownIds = new Set();
        const sectionsData = [
            { id: 'tecnologia', title: 'Hidratação & Tecnologia Pet', filterFn: (p) => p.categories.includes('tecnologia') },
            { id: 'gatos', title: 'Curadoria para Gatos', filterFn: (p) => p.categories.includes('gatos') },
            { id: 'caes', title: 'Curadoria para Cães', filterFn: (p) => p.categories.includes('caes') }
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

            const heading = document.createElement('h3');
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

const setupResetFilterButton = () => {
    const btn = document.getElementById('category-reset-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
        applyActiveCategory('all');
        const searchInput = document.getElementById('search-input');
        if (searchInput) searchInput.value = '';
        filterEditorialArticles('all', '');
        renderProducts('all', '');
    });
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
            const q = e.target.value.trim();
            filterEditorialArticles(cat, q);
            renderProducts(cat, q);
        }, 180);
    });
};

// Event Listeners para Categorias da Revista
const setupFilters = () => {
    const items = document.querySelectorAll('.category-item[data-category]');
    items.forEach(item => {
        item.addEventListener('click', () => {
            const category = item.dataset.category;
            applyActiveCategory(category);

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';

            filterEditorialArticles(category, '');
            renderProducts(category, '');

            if (category === 'produtos') {
                const showcase = document.getElementById('selecao-produtos');
                if (showcase) showcase.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (category !== 'all') {
                const articles = document.getElementById('artigos-recentes');
                if (articles) articles.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }

            if (typeof window.trackSiteEvent === 'function') {
                window.trackSiteEvent('filter_category', { category });
            }
        });
    });
};

// Event Listeners para CTAs auxiliares
const setupHeroCTAs = () => {
    document.querySelectorAll('.hero-cta[data-target]').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetCat = btn.dataset.target;
            applyActiveCategory(targetCat);

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';

            filterEditorialArticles(targetCat, '');
            renderProducts(targetCat, '');

            const productArea = document.getElementById('selecao-produtos') || document.getElementById('product-area');
            if (productArea) {
                productArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
};

// Event Listeners para Links de Categoria do Rodapé
const setupFooterLinks = () => {
    document.querySelectorAll('[data-cat]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const cat = link.dataset.cat;
            applyActiveCategory(cat);

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';

            filterEditorialArticles(cat, '');
            renderProducts(cat, '');

            const targetEl = document.getElementById('selecao-produtos') || document.getElementById('product-area');
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
