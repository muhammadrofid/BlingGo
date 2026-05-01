// News Management System
let allNews = [];
let filteredNews = [];
let currentPage = 1;
const newsPerPage = 6;

// Initialize news page
async function initNewsPage() {
    showLoading(true);
    
    try {
        // Try to scrape news from various sources
        const scrapedNews = await scrapeNewsFromSources();
        
        // Combine with initial data
        allNews = [...scrapedNews, ...initialNewsData];
        
        // Update last updated time
        updateLastUpdated();
        
        // Display news
        displayFeaturedNews();
        displayNewsGrid();
        displayPopularNews();
        updateNewsCount();
        setupPagination();
        
        // Setup event listeners
        setupEventListeners();
        
    } catch (error) {
        console.error('Error loading news:', error);
        // Fallback to initial data
        allNews = initialNewsData;
        displayFeaturedNews();
        displayNewsGrid();
        displayPopularNews();
        updateNewsCount();
        setupPagination();
        setupEventListeners();
    } finally {
        showLoading(false);
    }
}

// Show/hide loading spinner
function showLoading(show) {
    const spinner = document.getElementById('loading-spinner');
    if (show) {
        spinner.style.display = 'block';
    } else {
        spinner.style.display = 'none';
    }
}

// Update last updated time
function updateLastUpdated() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    const formattedDate = now.toLocaleDateString('id-ID', options);
    
    document.getElementById('last-updated').textContent = formattedDate;
}

// Display featured news
function displayFeaturedNews() {
    const featuredContainer = document.getElementById('featured-news');
    const sideContainer = document.getElementById('side-news');
    
    if (allNews.length === 0) {
        featuredContainer.innerHTML = '<p>Tidak ada berita tersedia</p>';
        sideContainer.innerHTML = '';
        return;
    }
    
    // Get featured news (most recent)
    const featured = allNews[0];
    const sideNews = allNews.slice(1, 4);
    
    // Display featured news
    featuredContainer.innerHTML = `
        <a href="${featured.url || '#'}" class="news-link">
            <div class="featured-image">
                <img src="${featured.image}" alt="${featured.title}" onerror="this.src='https://via.placeholder.com/600x400/667eea/ffffff?text=Berita+Purbalingga'">
            </div>
            <div class="featured-content">
                <span class="news-source-badge">${getSourceName(featured.source)}</span>
                <span class="news-category">${featured.category}</span>
                <h4>${featured.title}</h4>
                <p>${featured.excerpt}</p>
                <div class="news-meta">
                    <span><i class="far fa-calendar"></i> ${formatDate(featured.date)}</span>
                    <span class="ml-3"><i class="far fa-eye"></i> ${featured.views} views</span>
                </div>
                <a href="${featured.url || '#'}" class="read-more">Baca Selengkapnya <i class="fas fa-arrow-right"></i></a>
            </div>
        </a>
    `;
    
    // Display side news
    sideContainer.innerHTML = sideNews.map(news => `
        <div class="side-news-item">
            <div class="side-news-image">
                <img src="${news.image}" alt="${news.title}" onerror="this.src='https://via.placeholder.com/100x80/667eea/ffffff?text=Berita'">
            </div>
            <div class="side-news-content">
                <h5>${news.title}</h5>
                <div class="side-news-meta">
                    <span>${getSourceName(news.source)}</span> • 
                    <span>${formatDate(news.date)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Display news grid
function displayNewsGrid() {
    const newsGrid = document.getElementById('news-grid');
    
    // Apply filters
    applyFilters();
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * newsPerPage;
    const endIndex = startIndex + newsPerPage;
    const currentNews = filteredNews.slice(startIndex, endIndex);
    
    if (currentNews.length === 0) {
        newsGrid.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-newspaper fa-3x text-muted mb-3"></i>
                <h4>Tidak ada berita yang ditemukan</h4>
                <p class="text-muted">Coba gunakan kata kunci lain atau filter yang berbeda</p>
            </div>
        `;
        return;
    }
    
    // Display news cards
    newsGrid.innerHTML = currentNews.map(news => `
        <div class="news-card" data-category="${news.category}" data-source="${news.source}">
            <a href="${news.url || '#'}" class="news-link">
                <div class="news-image">
                    <img src="${news.image}" alt="${news.title}" onerror="this.src='https://via.placeholder.com/300x200/667eea/ffffff?text=Berita+Purbalingga'">
                </div>
                <div class="news-body">
                    <div class="news-categories">
                        <span class="news-category">${news.category}</span>
                    </div>
                    <h4>${news.title}</h4>
                    <p class="news-excerpt">${news.excerpt}</p>
                    <div class="news-footer">
                        <span class="news-source">${getSourceName(news.source)}</span>
                        <span><i class="far fa-calendar"></i> ${formatDate(news.date)}</span>
                    </div>
                </div>
            </a>
        </div>
    `).join('');
}

// Display popular news
function displayPopularNews() {
    const popularContainer = document.getElementById('popular-news');
    
    // Sort by views and take top 5
    const popularNews = [...allNews]
        .sort((a, b) => b.views - a.views)
        .slice(0, 5);
    
    popularContainer.innerHTML = popularNews.map((news, index) => `
        <div class="popular-news-item">
            <div class="popular-rank">${index + 1}</div>
            <div class="popular-news-content">
                <h6>${news.title}</h6>
                <div class="popular-views">
                    <i class="far fa-eye"></i> ${news.views} views
                </div>
            </div>
        </div>
    `).join('');
}

// Update news count
function updateNewsCount() {
    document.getElementById('news-count').textContent = filteredNews.length;
}

// Setup pagination
function setupPagination() {
    const totalPages = Math.ceil(filteredNews.length / newsPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" data-page="${currentPage - 1}">Sebelumnya</a>
        </li>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            paginationHTML += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            paginationHTML += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    // Next button
    paginationHTML += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" data-page="${currentPage + 1}">Selanjutnya</a>
        </li>
    `;
    
    pagination.innerHTML = paginationHTML;
    
    // Add event listeners to pagination links
    pagination.querySelectorAll('.page-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = parseInt(this.dataset.page);
            if (page && page !== currentPage) {
                currentPage = page;
                displayNewsGrid();
                setupPagination();
                window.scrollTo({
                    top: document.querySelector('.news-grid').offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Apply filters
function applyFilters() {
    const activeCategory = document.querySelector('.filter-btn.active').dataset.category;
    const selectedSources = getSelectedSources();
    
    filteredNews = allNews.filter(news => {
        // Category filter
        if (activeCategory !== 'all' && news.category !== activeCategory) {
            return false;
        }
        
        // Source filter
        if (selectedSources.length > 0 && !selectedSources.includes(news.source)) {
            return false;
        }
        
        return true;
    });
    
    // Reset to first page when filtering
    currentPage = 1;
}

// Get selected sources from checkboxes
function getSelectedSources() {
    const sources = [];
    document.querySelectorAll('input[name="source"]:checked').forEach(checkbox => {
        sources.push(checkbox.value);
    });
    return sources;
}

// Get source name for display
function getSourceName(sourceCode) {
    const sources = {
        'radar': 'Radar Banyumas',
        'jateng': 'Jateng News',
        'purbalingga': 'Purbalingga Kota',
        'transportasi': 'Dishub Purbalingga'
    };
    return sources[sourceCode] || sourceCode;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
    };
    return date.toLocaleDateString('id-ID', options);
}

// Setup event listeners
function setupEventListeners() {
    // Category filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            displayNewsGrid();
            setupPagination();
            updateNewsCount();
        });
    });
    
    // Source filter apply button
    document.getElementById('apply-filters').addEventListener('click', function() {
        displayNewsGrid();
        setupPagination();
        updateNewsCount();
    });
    
    // Category tags in sidebar
    document.querySelectorAll('.category-tag').forEach(tag => {
        tag.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.dataset.category;
            
            // Update active filter button
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            document.querySelector(`[data-category="${category}"]`).classList.add('active');
            
            displayNewsGrid();
            setupPagination();
            updateNewsCount();
            
            // Scroll to news grid
            window.scrollTo({
                top: document.querySelector('.news-grid').offsetTop - 100,
                behavior: 'smooth'
            });
        });
    });
    
    // Search form
    document.getElementById('berita-search-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const query = document.getElementById('search-berita').value.toLowerCase().trim();
        
        if (query) {
            // Filter news by search query
            filteredNews = allNews.filter(news => 
                news.title.toLowerCase().includes(query) || 
                news.excerpt.toLowerCase().includes(query) ||
                news.content.toLowerCase().includes(query)
            );
            
            currentPage = 1;
            displayNewsGrid();
            setupPagination();
            updateNewsCount();
            
            // Show search results message
            if (filteredNews.length > 0) {
                alert(`Ditemukan ${filteredNews.length} berita untuk "${query}"`);
            } else {
                alert(`Tidak ditemukan berita untuk "${query}"`);
            }
        }
    });
    
    // Refresh button simulation
    document.querySelectorAll('.news-link').forEach(link => {
        link.addEventListener('click', function(e) {
            // In production, this would navigate to the actual news article
            // For demo, we'll just show a message
            if (this.getAttribute('href') === '#') {
                e.preventDefault();
                alert('Di versi produksi, ini akan mengarah ke artikel berita lengkap.\n\nUntuk demo, konten lengkap tidak tersedia.');
            }
        });
    });
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initNewsPage();
    
    // Add some animation effects
    setTimeout(() => {
        document.querySelectorAll('.news-card').forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }, 500);
});