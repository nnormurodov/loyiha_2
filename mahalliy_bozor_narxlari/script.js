// Mahalliy Bozor Narxlari Tizimi - JavaScript

// Global o'zgaruvchilar
let priceData = [];
let currentCategory = 'all';
let priceChart = null;
let categoryChart = null;

// DOM elementlari
const elements = {
    // Navigation
    navLinks: document.querySelectorAll('.nav-link'),
    sections: document.querySelectorAll('.section'),
    
    // Modal
    addPriceModal: document.getElementById('addPriceModal'),
    addPriceBtn: document.getElementById('addPriceBtn'),
    closeModal: document.getElementById('closeModal'),
    cancelBtn: document.getElementById('cancelBtn'),
    addPriceForm: document.getElementById('addPriceForm'),
    
    // Search va filter
    searchInput: document.getElementById('searchInput'),
    sortSelect: document.getElementById('sortSelect'),
    filterBtn: document.getElementById('filterBtn'),
    
    // Categories
    categoryItems: document.querySelectorAll('.category-item'),
    
    // Stats
    totalProducts: document.getElementById('totalProducts'),
    totalStores: document.getElementById('totalStores'),
    lowestPrice: document.getElementById('lowestPrice'),
    avgSavings: document.getElementById('avgSavings'),
    
    // Table va charts
    priceTable: document.getElementById('priceTable'),
    priceChart: document.getElementById('priceChart'),
    categoryChart: document.getElementById('categoryChart')
};

// LocalStorage kalitlari
const STORAGE_KEYS = {
    PRICE_DATA: 'mahalliy_bozor_price_data',
    SETTINGS: 'mahalliy_bozor_settings'
};

// Namuna ma'lumotlar
const sampleData = [
    {
        id: 1,
        name: 'Olma',
        category: 'fruits',
        store: 'Mega Planet',
        price: 12000,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 2,
        name: 'Olma',
        category: 'fruits',
        store: 'Samarqand Darvoza',
        price: 10000,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 3,
        name: 'Kartoshka',
        category: 'vegetables',
        store: 'Chorsu',
        price: 3500,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 4,
        name: 'Kartoshka',
        category: 'vegetables',
        store: 'Mega Planet',
        price: 4000,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 5,
        name: 'Sut',
        category: 'dairy',
        store: 'Korzinka',
        price: 8000,
        unit: 'liter',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 6,
        name: 'Sut',
        category: 'dairy',
        store: 'Havas',
        price: 7500,
        unit: 'liter',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 7,
        name: 'Tovuq go\'shti',
        category: 'meat',
        store: 'Makro',
        price: 28000,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 8,
        name: 'Tovuq go\'shti',
        category: 'meat',
        store: 'Korzinka',
        price: 30000,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 9,
        name: 'Guruch',
        category: 'grains',
        store: 'Samarqand Darvoza',
        price: 15000,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    },
    {
        id: 10,
        name: 'Guruch',
        category: 'grains',
        store: 'Mega Planet',
        price: 16500,
        unit: 'kg',
        date: new Date().toISOString(),
        location: 'Toshkent'
    }
];

// Kategoriya nomlari
const categoryNames = {
    all: 'Barcha mahsulotlar',
    fruits: 'Mevalar',
    vegetables: 'Sabzavotlar',
    meat: 'Go\'sht mahsulotlari',
    dairy: 'Sut mahsulotlari',
    grains: 'Don mahsulotlari'
};

// Dastur ishga tushganda
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadData();
    updateUI();
});

// Dasturni ishga tushirish
function initializeApp() {
    console.log('Mahalliy Bozor Narxlari Tizimi ishga tushmoqda...');
    
    // Agar ma'lumotlar bo'sh bo'lsa, namuna ma'lumotlarni yuklash
    const savedData = localStorage.getItem(STORAGE_KEYS.PRICE_DATA);
    if (!savedData) {
        priceData = [...sampleData];
        saveData();
    }
}

// Event listenerlarni o'rnatish
function setupEventListeners() {
    // Navigation
    elements.navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Modal
    elements.addPriceBtn.addEventListener('click', openModal);
    elements.closeModal.addEventListener('click', closeModal);
    elements.cancelBtn.addEventListener('click', closeModal);
    elements.addPriceForm.addEventListener('submit', handleAddPrice);
    
    // Modal tashqarisini bosish
    elements.addPriceModal.addEventListener('click', function(e) {
        if (e.target === elements.addPriceModal) {
            closeModal();
        }
    });
    
    // Search va filter
    elements.searchInput.addEventListener('input', handleSearch);
    elements.sortSelect.addEventListener('change', handleSort);
    elements.filterBtn.addEventListener('click', handleFilter);
    
    // Categories
    elements.categoryItems.forEach(item => {
        item.addEventListener('click', handleCategoryChange);
    });
    
    // Escape tugmasi bilan modalni yopish
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && elements.addPriceModal.classList.contains('active')) {
            closeModal();
        }
    });
}

// Navigation
function handleNavigation(e) {
    e.preventDefault();
    const targetSection = e.target.getAttribute('href').substring(1);
    
    // Active nav linkni yangilash
    elements.navLinks.forEach(link => link.classList.remove('active'));
    e.target.classList.add('active');
    
    // Sectionlarni ko'rsatish/yashirish
    elements.sections.forEach(section => {
        section.classList.remove('active');
        if (section.id === targetSection) {
            section.classList.add('active');
        }
    });
}

// Modal funksiyalari
function openModal() {
    elements.addPriceModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    elements.addPriceModal.classList.remove('active');
    document.body.style.overflow = 'auto';
    elements.addPriceForm.reset();
}

// Yangi narx qo'shish
function handleAddPrice(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const newPrice = {
        id: Date.now(),
        name: formData.get('productName') || document.getElementById('productName').value,
        category: formData.get('productCategory') || document.getElementById('productCategory').value,
        store: formData.get('storeName') || document.getElementById('storeName').value,
        price: parseFloat(formData.get('productPrice') || document.getElementById('productPrice').value),
        unit: formData.get('productUnit') || document.getElementById('productUnit').value,
        date: new Date().toISOString(),
        location: 'Toshkent'
    };
    
    // Validatsiya
    if (!newPrice.name || !newPrice.category || !newPrice.store || !newPrice.price || !newPrice.unit) {
        alert('Iltimos, barcha maydonlarni to\'ldiring!');
        return;
    }
    
    // Ma'lumotlarni qo'shish
    priceData.push(newPrice);
    saveData();
    updateUI();
    closeModal();
    
    // Muvaffaqiyat xabari
    showNotification('Yangi narx muvaffaqiyatli qo\'shildi!', 'success');
}

// Qidiruv
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    updatePriceTable(searchTerm);
}

// Saralash
function handleSort(e) {
    const sortBy = e.target.value;
    let sortedData = [...getFilteredData()];
    
    switch (sortBy) {
        case 'name':
            sortedData.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'price-low':
            sortedData.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedData.sort((a, b) => b.price - a.price);
            break;
        case 'store':
            sortedData.sort((a, b) => a.store.localeCompare(b.store));
            break;
    }
    
    renderPriceTable(sortedData);
}

// Filter
function handleFilter() {
    // Filter modal yoki dropdown qo'shish mumkin
    console.log('Filter tugmasi bosildi');
}

// Kategoriya o'zgartirish
function handleCategoryChange(e) {
    const category = e.currentTarget.getAttribute('data-category');
    
    // Active kategoriyani yangilash
    elements.categoryItems.forEach(item => item.classList.remove('active'));
    e.currentTarget.classList.add('active');
    
    currentCategory = category;
    updatePriceTable();
}

// Ma'lumotlarni yuklash
function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEYS.PRICE_DATA);
    if (savedData) {
        priceData = JSON.parse(savedData);
    }
}

// Ma'lumotlarni saqlash
function saveData() {
    localStorage.setItem(STORAGE_KEYS.PRICE_DATA, JSON.stringify(priceData));
}

// Filtrlangan ma'lumotlarni olish
function getFilteredData(searchTerm = '') {
    let filtered = priceData;
    
    // Kategoriya bo'yicha filter
    if (currentCategory !== 'all') {
        filtered = filtered.filter(item => item.category === currentCategory);
    }
    
    // Qidiruv bo'yicha filter
    if (searchTerm) {
        filtered = filtered.filter(item => 
            item.name.toLowerCase().includes(searchTerm) ||
            item.store.toLowerCase().includes(searchTerm)
        );
    }
    
    return filtered;
}

// UI ni yangilash
function updateUI() {
    updateStats();
    updatePriceTable();
    updateCharts();
}

// Statistikalarni yangilash
function updateStats() {
    const uniqueProducts = [...new Set(priceData.map(item => item.name))];
    const uniqueStores = [...new Set(priceData.map(item => item.store))];
    
    elements.totalProducts.textContent = uniqueProducts.length;
    elements.totalStores.textContent = uniqueStores.length;
    
    if (priceData.length > 0) {
        const prices = priceData.map(item => item.price);
        const minPrice = Math.min(...prices);
        elements.lowestPrice.textContent = formatPrice(minPrice);
        
        // O'rtacha tejash hisobi (eng qimmat va eng arzon narx orasidagi farq)
        const maxPrice = Math.max(...prices);
        const avgSavings = ((maxPrice - minPrice) / maxPrice * 100).toFixed(1);
        elements.avgSavings.textContent = avgSavings + '%';
    }
}

// Narxlar jadvalini yangilash
function updatePriceTable(searchTerm = '') {
    const filteredData = getFilteredData(searchTerm);
    renderPriceTable(filteredData);
}

// Narxlar jadvalini render qilish
function renderPriceTable(data) {
    if (data.length === 0) {
        elements.priceTable.innerHTML = '<div class="no-data">Ma\'lumotlar topilmadi</div>';
        return;
    }
    
    // Mahsulotlar bo'yicha guruhlash
    const groupedData = groupByProduct(data);
    
    let tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>Mahsulot</th>
                    <th>Kategoriya</th>
                    <th>Do'kon</th>
                    <th>Narx</th>
                    <th>O'lchov</th>
                    <th>Status</th>
                    <th>Sana</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    Object.keys(groupedData).forEach(productName => {
        const productPrices = groupedData[productName];
        const prices = productPrices.map(p => p.price);
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        
        productPrices.forEach(item => {
            let statusBadge = '';
            if (item.price === minPrice && prices.length > 1) {
                statusBadge = '<span class="price-badge lowest">Eng arzon</span>';
            } else if (item.price === maxPrice && prices.length > 1) {
                statusBadge = '<span class="price-badge highest">Eng qimmat</span>';
            }
            
            tableHTML += `
                <tr>
                    <td><strong>${item.name}</strong></td>
                    <td>${categoryNames[item.category]}</td>
                    <td>${item.store}</td>
                    <td><strong>${formatPrice(item.price)}</strong></td>
                    <td>${item.unit}</td>
                    <td>${statusBadge}</td>
                    <td>${formatDate(item.date)}</td>
                </tr>
            `;
        });
    });
    
    tableHTML += '</tbody></table>';
    elements.priceTable.innerHTML = tableHTML;
}

// Mahsulotlar bo'yicha guruhlash
function groupByProduct(data) {
    return data.reduce((groups, item) => {
        const key = item.name;
        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(item);
        return groups;
    }, {});
}

// Grafiklarni yangilash
function updateCharts() {
    updatePriceChart();
    updateCategoryChart();
}

// Narx trendlari grafigi
function updatePriceChart() {
    const ctx = elements.priceChart.getContext('2d');
    
    // Oldingi grafikni yo'q qilish
    if (priceChart) {
        priceChart.destroy();
    }
    
    // Ma'lumotlarni tayyorlash
    const chartData = preparePriceChartData();
    
    priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartData.labels,
            datasets: chartData.datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Narx trendlari (so\'m)',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatPrice(value);
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Kategoriyalar grafigi
function updateCategoryChart() {
    const ctx = elements.categoryChart.getContext('2d');
    
    // Oldingi grafikni yo'q qilish
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    // Ma'lumotlarni tayyorlash
    const chartData = prepareCategoryChartData();
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: chartData.labels,
            datasets: [{
                data: chartData.data,
                backgroundColor: [
                    '#2ECC71',
                    '#3498DB',
                    '#E74C3C',
                    '#F39C12',
                    '#9B59B6',
                    '#1ABC9C'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Kategoriyalar bo\'yicha taqsimot',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: true,
                    position: 'bottom'
                }
            }
        }
    });
}

// Narx grafigi ma'lumotlarini tayyorlash
function preparePriceChartData() {
    const products = [...new Set(priceData.map(item => item.name))];
    const colors = ['#2ECC71', '#3498DB', '#E74C3C', '#F39C12', '#9B59B6'];
    
    const datasets = products.slice(0, 5).map((product, index) => {
        const productData = priceData.filter(item => item.name === product);
        const prices = productData.map(item => item.price);
        
        return {
            label: product,
            data: prices,
            borderColor: colors[index],
            backgroundColor: colors[index] + '20',
            tension: 0.4,
            fill: false
        };
    });
    
    // Vaqt belgilari (hozircha oddiy raqamlar)
    const maxDataPoints = Math.max(...datasets.map(d => d.data.length));
    const labels = Array.from({length: maxDataPoints}, (_, i) => `${i + 1}-kun`);
    
    return { labels, datasets };
}

// Kategoriya grafigi ma'lumotlarini tayyorlash
function prepareCategoryChartData() {
    const categoryCounts = {};
    
    priceData.forEach(item => {
        categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    });
    
    const labels = Object.keys(categoryCounts).map(cat => categoryNames[cat]);
    const data = Object.values(categoryCounts);
    
    return { labels, data };
}

// Yordamchi funksiyalar
function formatPrice(price) {
    return new Intl.NumberFormat('uz-UZ').format(price) + ' so\'m';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ');
}

function showNotification(message, type = 'info') {
    // Oddiy alert, keyinroq toast notification qo'shish mumkin
    alert(message);
}

// Responsive navigation
function toggleMobileMenu() {
    const nav = document.querySelector('.nav');
    nav.classList.toggle('mobile-active');
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl + N - yangi narx qo'shish
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        openModal();
    }
    
    // Ctrl + F - qidiruv
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        elements.searchInput.focus();
    }
});

// Export funksiyasi (keyinroq qo'shish mumkin)
function exportData() {
    const dataStr = JSON.stringify(priceData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mahalliy_bozor_narxlari.json';
    link.click();
}

// Import funksiyasi (keyinroq qo'shish mumkin)
function importData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            priceData = importedData;
            saveData();
            updateUI();
            showNotification('Ma\'lumotlar muvaffaqiyatli import qilindi!', 'success');
        } catch (error) {
            showNotification('Import xatosi: ' + error.message, 'error');
        }
    };
    reader.readAsText(file);
}

// Performance optimization
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Debounced search
const debouncedSearch = debounce(handleSearch, 300);
if (elements.searchInput) {
    elements.searchInput.removeEventListener('input', handleSearch);
    elements.searchInput.addEventListener('input', debouncedSearch);
}

console.log('Mahalliy Bozor Narxlari Tizimi muvaffaqiyatli yuklandi!');

