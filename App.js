const productsGrid = document.querySelector('#productsGrid');
const searchInput = document.querySelector('#searchInput');
const totalProductsElement = document.querySelector('#totalProducts');
const lowStockElement = document.querySelector('#lowStockCount');
const categoryCountElement = document.querySelector('#totalCategories');
const bestSellerElement = document.querySelector('#bestSeller');

function formatPrice(value) {
    return value.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });
}

function renderProducts(list) {
    productsGrid.innerHTML = list.map((product) => {
        const stockClass = product.stock <= 10 ? 'stock-low' : 'stock-normal';
        return `
            <article class="product-card">
                <div>
                    <h3>${product.name}</h3>
                    <p>${product.description}</p>
                </div>
                <div class="product-meta">
                    <span class="product-pill">${product.category}</span>
                    <span class="product-price">${formatPrice(product.price)}</span>
                </div>
                <div class="product-footer">
                    <span class="product-stock ${stockClass}">${product.stock} em estoque</span>
                    <span>${product.stock <= 10 ? 'Repor em breve' : 'Estoque saudável'}</span>
                </div>
            </article>
        `;
    }).join('');
}

function updateStats(list) {
    const categories = [...new Set(list.map((product) => product.category))];
    const lowStockItems = list.filter((product) => product.stock <= 10);
    const bestSeller = list.reduce((max, product) => (product.stock > max.stock ? product : max), list[0]);

    totalProductsElement.textContent = list.length;
    lowStockElement.textContent = lowStockItems.length;
    categoryCountElement.textContent = categories.length;
    bestSellerElement.textContent = bestSeller.name;
}

async function fetchProducts(query = '') {
    const url = new URL('/api/products/', window.location.origin);

    if (query) {
        url.searchParams.set('q', query);
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
        console.error('Erro ao carregar produtos:', response.statusText);
        return { products: [], stats: { total_products: 0, low_stock: 0, categories: 0, best_seller: '-' } };
    }

    return response.json();
}

function updateStats(stats) {
    totalProductsElement.textContent = stats.filtered_products ?? stats.total_products;
    lowStockElement.textContent = stats.low_stock;
    categoryCountElement.textContent = stats.categories;
    bestSellerElement.textContent = stats.best_seller || '-';
}

async function handleSearch() {
    const query = searchInput.value.trim();
    const data = await fetchProducts(query);

    renderProducts(data.products);
    updateStats(data.stats);
}

searchInput.addEventListener('input', handleSearch);

handleSearch();
