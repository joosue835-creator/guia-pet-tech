/**
 * CATÁLOGO DE CURADORIA - GUIA PET TECH
 *
 * Estrutura preparada para múltiplos marketplaces (Mercado Livre, Amazon, Shopee).
 * Preços, frete, prazo e avaliações mudam constantemente nas lojas e NÃO são
 * fixados aqui — o usuário consulta os valores em tempo real no anúncio oficial.
 *
 * Para adicionar outra loja em um produto, basta incluir um novo objeto em `offers`:
 *   { store: "Amazon", url: "https://amzn.to/SEU_LINK" }
 *   { store: "Shopee", url: "https://s.shopee.com.br/SEU_LINK" }
 */

const buyerChecklists = {
    hidratacao: [
        "Confirme no anúncio a capacidade do reservatório e se o modelo atende ao porte/quantidade de pets.",
        "Verifique a disponibilidade e o valor de refis de filtro de carvão ativado compatíveis.",
        "Para fontes elétricas, confira voltagem/fonte USB e comentários recentes sobre ruído e facilidade de limpeza."
    ],
    higiene_caes: [
        "Confira as dimensões do tapete em centímetros e a quantidade exata de unidades no pacote.",
        "Verifique nas avaliações recentes a capacidade de absorção e se possui fitas adesivas de fixação.",
        "Calcule o custo por unidade considerando o frete para o seu CEP."
    ],
    higiene_gatos: [
        "Verifique o peso líquido do pacote, o tipo de grão e as recomendações de descarte do fabricante.",
        "Para kits com bandeja, confira as dimensões da caixa em relação ao tamanho do seu gato adulto.",
        "Leia avaliações recentes sobre controle de odor, formação de torrões e poeira."
    ],
    passeio: [
        "Meça o tórax e o pescoço do seu pet e compare com a tabela de medidas do anúncio antes de escolher o tamanho.",
        "Confira o tipo de fecho, regulagens e o material das costuras e argolas.",
        "Verifique nas avaliações recentes se a modelagem costuma ser justa ou folgada."
    ],
    transporte: [
        "Confirme as dimensões internas, ventilação e o limite de peso informado pelo fabricante.",
        "Verifique o sistema de trava da porta/zíper e a facilidade de higienização.",
        "Para viagens aéreas ou de ônibus, confirme antes as exigências da companhia."
    ],
    brinquedos: [
        "Verifique se o tamanho e o material são indicados para o porte e a intensidade de mordida do seu pet.",
        "Supervisione o uso inicial e substitua o brinquedo se houver desgaste ou partes soltas.",
        "Confira avaliações recentes de tutores com pets de porte parecido."
    ],
    gatificacao: [
        "Confira todas as dimensões montadas e o peso suportado informado pelo fabricante.",
        "Para nichos e prateleiras de parede, verifique se buchas e parafusos acompanham o kit e são compatíveis com sua parede.",
        "Leia avaliações recentes sobre acabamento, estabilidade e facilidade de montagem."
    ],
    conforto: [
        "Compare as medidas internas com o tamanho do seu pet deitado confortavelmente.",
        "Verifique se a capa ou almofada é removível e lavável.",
        "Confira o tipo de tecido e comentários recentes sobre enchimento e acabamento."
    ],
    banho: [
        "Verifique a indicação de idade/espécie no rótulo (cães ou gatos — nunca use produto canino em gatos sem orientação veterinária).",
        "Confira validade, modo de uso e composição informados no anúncio.",
        "Em caso de pele sensível ou infestação intensa, consulte um médico-veterinário."
    ]
};

const products = [
    // --- PRODUTOS PARA CÃES ---
    {
        id: 1,
        slug: "tapete-higienico-espaco-de-bicho-50-unidades",
        name: "Tapete Higiênico Espaço De Bicho 50 Unidades",
        image: "Imagens Pet/Tapete Higienico Espaço De Bicho 50 Unidades.webp",
        link: "https://meli.la/2kt4iRm",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/2kt4iRm", primary: true }
        ],
        tag: "Higiene",
        checklistType: "higiene_caes",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "conforto"],
        description: "Tapete higiênico de alta absorção com atrativo canino, pensado para manter as patinhas secas e ajudar no controle de odores no dia a dia."
    },
    {
        id: 2,
        slug: "bebedouro-caes-gatos-pelo-longo-2-litros-filtro-carvao",
        name: "Bebedouro Cães Gatos Pelo Longo 2 Litros Filtro De Carvão Verde",
        image: "Imagens Pet/Bebedouro Cães Gatos Pelo Longo 2 Litros Filtro De Carvao Cor Verde.webp",
        link: "https://meli.la/2BjmLXo",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/2BjmLXo", primary: true }
        ],
        tag: "Tecnologia Pet",
        checklistType: "hidratacao",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "tecnologia"],
        description: "Bebedouro com capacidade de 2 litros, filtro de carvão e sistema de disco/boia flutuante projetado para reduzir respingos e evitar que pets de pelo longo molhem o focinho ao beber água."
    },
    {
        id: 3,
        slug: "coleira-peitoral-colete-refletivo-guia-azul-p",
        name: "Coleira Peitoral Colete Refletivo + Guia Azul Top Reflexível P",
        image: "Imagens Pet/coleira-peitoral-azul.webp",
        link: "https://meli.la/15dHgP7",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/15dHgP7", primary: true }
        ],
        tag: "Passeio",
        checklistType: "passeio",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "conforto"],
        description: "Peitoral modelo colete tamanho P acompanhado de guia, com tecido respirável e faixas refletivas voltadas para maior visibilidade em passeios noturnos."
    },
    {
        id: 4,
        slug: "shampoo-antiparasitario-world-500ml",
        name: "Shampoo Para Cães Antiparasitário Antipulgas Carrapato World 500ml",
        image: "Imagens Pet/Shampoo Para Cães Antiparasitário Antipulgas Carrapato 500ml World Veterinaria.webp",
        link: "https://meli.la/1CN6529",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/1CN6529", primary: true }
        ],
        tag: "Banho & Cuidado",
        checklistType: "banho",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "conforto"],
        description: "Shampoo antiparasitário de uso veterinário (500 ml) indicado para cães no auxílio ao controle de pulgas e carrapatos durante o banho."
    },
    {
        id: 5,
        slug: "tapete-higienico-sanol-dog-60x80-30-unidades",
        name: "Tapete Higiênico Sanol Dog 60x80cm 30 Unidades",
        image: "Imagens Pet/Tapete higiênico Sanol Dog 60x80cm 30 unidades.webp",
        link: "https://meli.la/1bs1UTq",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/1bs1UTq", primary: true }
        ],
        tag: "Higiene",
        checklistType: "higiene_caes",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "conforto"],
        description: "Pacote com 30 tapetes higiênicos Sanol Dog no tamanho 60x80 cm, com gel absorvente, barreiras antivazamento e fitas adesivas de fixação."
    },
    {
        id: 6,
        slug: "fonte-bebedouro-gato-caes-pet-1-8l-filtro-rosa",
        name: "Fonte Bebedouro Gato Cães Pet 1,8L com Filtro Rosa",
        image: "Imagens Pet/Fonte Bebedouro Gato Cães Pet 1,8L com Filtro; Cor Rosa.webp",
        link: "https://meli.la/12s85ZA",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/12s85ZA", primary: true }
        ],
        tag: "Tecnologia Pet",
        checklistType: "hidratacao",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "tecnologia"],
        description: "Fonte de água corrente de 1,8 litro com filtro de carvão ativado, pensada para manter a água circulando e incentivar a hidratação diária de cães e gatos."
    },
    {
        id: 7,
        slug: "mordedor-tridimensional-4-dogs-nylon-p",
        name: "Mordedor Tridimensional Brinquedo 4 Dogs Nylon Para Cães P",
        image: "Imagens Pet/Mordedor Tridimensional Brinquedo 4 Dogs Nylon Para Cães P.webp",
        link: "https://meli.la/12A3ucj",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/12A3ucj", primary: true }
        ],
        tag: "Brinquedos",
        checklistType: "brinquedos",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "brinquedos"],
        description: "Mordedor tridimensional em nylon atóxico para cães de porte pequeno (P), desenvolvido para enriquecimento ambiental e alívio do instinto de roer."
    },
    {
        id: 8,
        slug: "caixa-de-transporte-n1-pequeno-porte",
        name: "Caixa De Transporte Cachorro Gato Coelho N1 Pequeno Porte",
        image: "Imagens Pet/Caixa De Transporte Cachorro Gato Coelho N1 Pequeno Porte.webp",
        link: "https://meli.la/22CLigo",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/22CLigo", primary: true }
        ],
        tag: "Transporte",
        checklistType: "transporte",
        type: "physical",
        targetPet: "caes",
        categories: ["caes", "conforto"],
        description: "Caixa de transporte tamanho N1 com aberturas de ventilação, voltada para deslocamentos cotidianos e idas ao veterinário de pets de pequeno porte."
    },

    // --- PRODUTOS PARA GATOS ---
    {
        id: 9,
        slug: "areia-sanitaria-biodegradavel-meau-4kg",
        name: "Areia Sanitária Biodegradável Meau 4kg",
        image: "Imagens Gatos/Areia Sanitaria Biodegradável Meau 4kg.webp",
        link: "https://meli.la/2dwYhaW",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/2dwYhaW", primary: true }
        ],
        tag: "Higiene",
        checklistType: "higiene_gatos",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Areia sanitária biodegradável à base de mandioca e milho em embalagem de 4 kg, formulada para formação de torrões firmes e limpeza prática da bandeja."
    },
    {
        id: 10,
        slug: "caixa-de-areia-com-acessorios-areia-4kg",
        name: "Caixa De Areia com Acessórios + Areia Higiênica 4kg",
        image: "Imagens Gatos/caixa-de-areia-acessorios.webp",
        link: "https://meli.la/1BuC7wm",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/1BuC7wm", primary: true }
        ],
        tag: "Higiene",
        checklistType: "higiene_gatos",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Kit inicial para rotina de higiene felina que reúne bandeja sanitária, pá coletora, comedouro, bebedouro e pacote de areia higiênica de 4 kg."
    },
    {
        id: 11,
        slug: "arranhador-poste-brinquedo-duplo-gatos",
        name: "Arranhador Para Gatos Poste Com Brinquedo Duplo",
        image: "Imagens Gatos/Arranhador Para Gatos Poste Com Brinquedo Duplo.webp",
        link: "https://meli.la/25EPEuA",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/25EPEuA", primary: true }
        ],
        tag: "Gatificação",
        checklistType: "gatificacao",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Arranhador em formato de poste revestido em sisal com base em pelúcia e brinquedo duplo com bolinhas, ajudando a direcionar o hábito natural de arranhar."
    },
    {
        id: 12,
        slug: "caminha-tenda-cabana-toca-iglu-gatos-40cm",
        name: "Caminha Tenda Luxo Cabana Toca Para Gatos Iglu 40cm",
        image: "Imagens Gatos/Caminha Tenda Luxo Cabana Toca Para Gatos Iglu 40cm.webp",
        link: "https://meli.la/19TCRpE",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/19TCRpE", primary: true }
        ],
        tag: "Conforto",
        checklistType: "conforto",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Caminha tipo iglu 2 em 1 de 40 cm com almofada interna removível e base impermeável, ideal para gatos que preferem descansar em locais fechados e protegidos."
    },
    {
        id: 13,
        slug: "bolsa-transporte-mochila-astronauta-rosa",
        name: "Bolsa Transporte Gato Cachorro Mochila Astronauta Rosa",
        image: "Imagens Gatos/Bolsa Gato Cachorro Transparente Transporte Mochila Cor Rosa.webp",
        link: "https://meli.la/2zq1oRX",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/2zq1oRX", primary: true }
        ],
        tag: "Transporte",
        checklistType: "transporte",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Mochila de transporte com visor frontal transparente estilo astronauta, respiros laterais e alças para levar gatos ou cães pequenos com praticidade."
    },
    {
        id: 14,
        slug: "kit-3-abacate-brinquedo-gato-catnip",
        name: "Kit 3 Abacate Brinquedo Para Gato Com Bola Catnip",
        image: "Imagens Gatos/Kit 3 Abacate Brinquedo Para Gato Com Bola Catnip Removível.webp",
        link: "https://meli.la/2etMFXY",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/2etMFXY", primary: true }
        ],
        tag: "Brinquedos",
        checklistType: "brinquedos",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "brinquedos"],
        description: "Kit com 3 brinquedos em formato de abacate com bola giratória de catnip e fixação adesiva para paredes ou superfícies lisas."
    },
    {
        id: 15,
        slug: "playground-gatos-9-pecas-prateleira-nicho-mdf",
        name: "Playground Gatos 9pç Prateleira Nicho MDF Montado",
        image: "Imagens Gatos/Playground Gatos 9pç Prateleira Nicho Montado Frente Moderna.webp",
        link: "https://meli.la/1NdS5TK",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/1NdS5TK", primary: true }
        ],
        tag: "Gatificação",
        checklistType: "gatificacao",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Conjunto de gatificação de parede com 9 peças em MDF, reunindo nicho, prateleiras e degraus para verticalizar o ambiente de gatos em casa ou apartamento."
    },
    {
        id: 16,
        slug: "casa-para-gatos-2-andares-3-pisos-condominio",
        name: "Casa Para Gatos 2 Andares 3 Pisos Condomínio Premium",
        image: "Imagens Gatos/D_NQ_NP_2X_632251-CBT100861902920_122025-F.webp",
        link: "https://meli.la/23Pdtrg",
        offers: [
            { store: "Mercado Livre", url: "https://meli.la/23Pdtrg", primary: true }
        ],
        tag: "Gatificação",
        checklistType: "gatificacao",
        type: "physical",
        targetPet: "gatos",
        categories: ["gatos", "conforto"],
        description: "Estrutura vertical tipo condomínio com 2 andares e 3 níveis de descanso e observação, pensada para casas com um ou mais gatos."
    }
];

if (typeof module !== 'undefined') {
    module.exports = { products, buyerChecklists };
}
