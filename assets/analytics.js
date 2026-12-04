/**
 * Configuração de Analytics & Aviso de Cookies (LGPD) - Guia Pet Tech
 *
 * - Google Analytics 4 (GA4): carregado após consentimento de cookies de medição.
 * - Vercel Web Analytics: carregado via /_vercel/insights/script.js.
 */
(function () {
    const CONSENT_KEY = "gpt_cookie_consent";
    const GPT_ANALYTICS_CONFIG = {
        ga4MeasurementId: "G-CCWJ1JHDDP",
        debug: window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    };

    window.GPT_ANALYTICS_CONFIG = GPT_ANALYTICS_CONFIG;
    let gaLoaded = false;

    function loadGA4() {
        if (gaLoaded) return;
        const id = GPT_ANALYTICS_CONFIG.ga4MeasurementId;
        if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return;

        gaLoaded = true;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", id, {
            anonymize_ip: true
        });

        const script = document.createElement("script");
        script.async = true;
        script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
        document.head.appendChild(script);
    }

    function getConsent() {
        try {
            return window.localStorage.getItem(CONSENT_KEY);
        } catch (_) {
            return null;
        }
    }

    window.setCookieConsent = function (value) {
        try {
            window.localStorage.setItem(CONSENT_KEY, value);
        } catch (_) {}

        const banner = document.getElementById("gpt-cookie-banner");
        if (banner) banner.remove();

        if (value === "accepted") {
            loadGA4();
        }
    };

    // Se o usuário já aceitou anteriormente, carrega o GA4 imediatamente
    if (getConsent() === "accepted") {
        loadGA4();
    }

    // Exibe aviso compacto de cookies na primeira visita (LGPD)
    function renderCookieBanner() {
        if (getConsent()) return;
        if (document.getElementById("gpt-cookie-banner")) return;

        const banner = document.createElement("aside");
        banner.id = "gpt-cookie-banner";
        banner.className = "cookie-banner";
        banner.setAttribute("role", "region");
        banner.setAttribute("aria-label", "Aviso de cookies e privacidade");
        banner.innerHTML =
            '<div class="cookie-banner-inner">' +
                '<p class="cookie-banner-text">Usamos cookies de medição (Google Analytics 4) para entender visitas e cliques em links de afiliado, sem coletar dados sensíveis. Leia nossa <a href="/privacidade">Política de Privacidade</a>.</p>' +
                '<div class="cookie-banner-actions">' +
                    '<button type="button" id="gpt-cookie-accept" class="cookie-btn-accept">Aceitar</button>' +
                    '<button type="button" id="gpt-cookie-reject" class="cookie-btn-reject">Apenas essenciais</button>' +
                '</div>' +
            '</div>';

        document.body.appendChild(banner);

        document.getElementById("gpt-cookie-accept").addEventListener("click", function () {
            window.setCookieConsent("accepted");
        });
        document.getElementById("gpt-cookie-reject").addEventListener("click", function () {
            window.setCookieConsent("essential");
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderCookieBanner);
    } else {
        renderCookieBanner();
    }

    window.trackSiteEvent = function (eventName, params) {
        const payload = Object.assign({ page_path: window.location.pathname }, params || {});

        if (typeof window.gtag === "function") {
            window.gtag("event", eventName, payload);
        }

        if (typeof window.va === "function") {
            try {
                window.va("event", { name: eventName, data: payload });
            } catch (_) {}
        }

        if (GPT_ANALYTICS_CONFIG.debug) {
            console.log("[Guia Pet Tech Analytics]", eventName, payload);
        }
    };

    window.trackAffiliateClick = function (product, placement, store) {
        const productName = typeof product === "string" ? product : (product && product.name ? product.name : "Produto");
        const productId = typeof product === "object" && product && product.id ? String(product.id) : "";
        const category = typeof product === "object" && product && product.targetPet ? product.targetPet : "geral";

        window.trackSiteEvent("affiliate_click", {
            product_id: productId,
            product_name: productName,
            product_category: category,
            store: store || "Mercado Livre",
            placement: placement || "vitrine"
        });
    };

    // Rastreia automaticamente links de afiliado em páginas de guias via atributo data-affiliate-track
    document.addEventListener("click", function (event) {
        const link = event.target.closest("a[data-affiliate-track]");
        if (!link) return;
        window.trackAffiliateClick(
            {
                id: link.getAttribute("data-product-id") || "",
                name: link.getAttribute("data-affiliate-track") || "Produto",
                targetPet: link.getAttribute("data-product-category") || "geral"
            },
            link.getAttribute("data-placement") || "guia_seo",
            link.getAttribute("data-store") || "Mercado Livre"
        );
    });
})();
