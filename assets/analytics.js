/**
 * Configuração de Analytics - Guia Pet Tech
 *
 * Para ativar o Google Analytics 4 (GA4):
 * Substitua ga4MeasurementId por seu ID real no formato "G-XXXXXXXXXX".
 * O Vercel Web Analytics é carregado automaticamente via /_vercel/insights/script.js.
 */
(function () {
    const GPT_ANALYTICS_CONFIG = {
        ga4MeasurementId: "", // Ex.: "G-XXXXXXXXXX" (preencher após criar propriedade no GA4)
        debug: window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    };

    window.GPT_ANALYTICS_CONFIG = GPT_ANALYTICS_CONFIG;

    // Carrega gtag.js automaticamente quando um ID real de GA4 estiver configurado
    if (GPT_ANALYTICS_CONFIG.ga4MeasurementId && /^G-[A-Z0-9]+$/i.test(GPT_ANALYTICS_CONFIG.ga4MeasurementId)) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
            window.dataLayer.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", GPT_ANALYTICS_CONFIG.ga4MeasurementId, {
            anonymize_ip: true
        });

        const script = document.createElement("script");
        script.async = true;
        script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GPT_ANALYTICS_CONFIG.ga4MeasurementId);
        document.head.appendChild(script);
    }

    window.trackSiteEvent = function (eventName, params) {
        const payload = Object.assign({ page_path: window.location.pathname }, params || {});

        if (typeof window.gtag === "function") {
            window.gtag("event", eventName, payload);
        }

        if (typeof window.va === "function") {
            try {
                window.va("event", { name: eventName, data: payload });
            } catch (_) {
                // Ignora se Vercel custom events não estiver ativo no plano gratuito
            }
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
