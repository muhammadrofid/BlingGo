// Initialize Map
let map;
let routeLayers = {};
let selectedRoute = null;

function initMap() {
    // Center on Purbalingga
    map = L.map('rute-map').setView([-7.388889, 109.363056], 13);
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Add sample routes
    addSampleRoutes();
    
    // Initialize route list
    initRouteList();
    
    // Add event listeners
    setupEventListeners();
}

function addSampleRoutes() {
    // Sample route data - in production, this would come from an API
    const routes = [
        {
            id: 't01',
            name: 'Terminal - Alun-alun',
            color: '#FF6B6B',
            type: 'penumpang',
            coordinates: [
                [-7.388889, 109.363056],
                [-7.390000, 109.365000],
                [-7.392222, 109.366667],
                [-7.393889, 109.368333],
                [-7.395000, 109.370000]
            ]
        },
        {
            id: 'p02',
            name: 'Purbalingga - Bobotsari',
            color: '#4ECDC4',
            type: 'penumpang',
            coordinates: [
                [-7.388889, 109.363056],
                [-7.400000, 109.355000],
                [-7.410000, 109.350000],
                [-7.420000, 109.345000],
                [-7.425000, 109.340000]
            ]
        },
        {
            id: 'p03',
            name: 'Purbalingga - Bobotsari',
            color: '#4ECDC4',
            type: 'penumpang',
            coordinates: [
                [-7.388889, 109.363056],
                [-7.400000, 109.355000],
                [-7.410000, 109.350000],
                [-7.420000, 109.345000],
                [-7.425000, 109.340000]
            ]
        },
        {
            id: 'p04',
            name: 'Purbalingga - Bobotsari',
            color: '#4ECDC4',
            type: 'penumpang',
            coordinates: [
                [-7.388889, 109.363056],
                [-7.400000, 109.355000],
                [-7.410000, 109.350000],
                [-7.420000, 109.345000],
                [-7.425000, 109.340000]
            ]
        },
        {
            id: 'p05',
            name: 'Purbalingga - Bobotsari',
            color: '#4ECDC4',
            type: 'penumpang',
            coordinates: [
                [-7.388889, 109.363056],
                [-7.400000, 109.355000],
                [-7.410000, 109.350000],
                [-7.420000, 109.345000],
                [-7.425000, 109.340000]
            ]
        },
        {
            id: 'p06',
            name: 'Purbalingga - Bobotsari',
            color: '#4ECDC4',
            type: 'penumpang',
            coordinates: [
                [-7.388889, 109.363056],
                [-7.400000, 109.355000],
                [-7.410000, 109.350000],
                [-7.420000, 109.345000],
                [-7.425000, 109.340000]
            ]
        },
    ];
    
    routes.forEach(route => {
        // Create polyline for the route
        const polyline = L.polyline(route.coordinates, {
            color: route.color,
            weight: 4,
            opacity: 0.7
        }).addTo(map);
        
        // Add click event
        polyline.on('click', function(e) {
            showRouteDetails(route.id);
        });
        
        // Store reference
        routeLayers[route.id] = {
            polyline: polyline,
            data: route
        };
    });
}

function initRouteList() {
    const routeList = document.getElementById('route-list');
    
    Object.keys(routeLayers).forEach(routeId => {
        const route = routeLayers[routeId];
        const item = document.createElement('a');
        item.href = '#';
        item.className = 'list-group-item list-group-item-action route-list-item';
        item.dataset.route = routeId;
        item.innerHTML = `
            <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1">${route.data.name}</h6>
                <small>${route.data.type}</small>
            </div>
            <small>Klik untuk melihat detail</small>
        `;
        
        item.addEventListener('click', function(e) {
            e.preventDefault();
            showRouteDetails(routeId);
        });
        
        routeList.appendChild(item);
    });
}

function showRouteDetails(routeId) {
    const route = routeLayers[routeId];
    if (!route) return;
    
    // Update selected route
    if (selectedRoute) {
        routeLayers[selectedRoute].polyline.setStyle({ opacity: 0.7 });
        document.querySelector(`[data-route="${selectedRoute}"]`).classList.remove('active');
    }
    
    selectedRoute = routeId;
    route.polyline.setStyle({ opacity: 1, weight: 6 });
    document.querySelector(`[data-route="${routeId}"]`).classList.add('active');
    
    // Center map on route
    const bounds = route.polyline.getBounds();
    map.fitBounds(bounds.pad(0.1));
    
    // Show route details
    const routeDetails = document.getElementById('route-details');
    routeDetails.innerHTML = `
        <div class="route-detail-content">
            <div class="route-header mb-4">
                <h5>${route.data.name}</h5>
                <span class="badge" style="background: ${route.data.color}">${route.data.type}</span>
            </div>
            
            <div class="route-info mb-4">
                <h6><i class="fas fa-info-circle"></i> Informasi Rute</h6>
                <p>Rute utama yang menghubungkan Terminal Purbalingga dengan pusat kota.</p>
            </div>
            
            <div class="route-stats mb-4">
                <div class="row">
                    <div class="col-4">
                        <div class="stat">
                            <i class="fas fa-road"></i>
                            <span>8.5 km</span>
                        </div>
                    </div>
                    <div class="col-4">
                        <div class="stat">
                            <i class="fas fa-clock"></i>
                            <span>25-30 mnt</span>
                        </div>
                    </div>
                    <div class="col-4">
                        <div class="stat">
                            <i class="fas fa-money-bill-wave"></i>
                            <span>Rp 3,000</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="route-stops mb-4">
                <h6><i class="fas fa-map-marker-alt"></i> Titik Pemberhentian</h6>
                <ul class="list-group">
                    <li class="list-group-item">Terminal Purbalingga</li>
                    <li class="list-group-item">Pertigaan Karanganyar</li>
                    <li class="list-group-item">Pasar Wage</li>
                    <li class="list-group-item">RSUD Purbalingga</li>
                    <li class="list-group-item">Alun-alun Purbalingga</li>
                </ul>
            </div>
            
            <div class="route-schedule">
                <h6><i class="fas fa-calendar-alt"></i> Jadwal Operasional</h6>
                <p><strong>Setiap Hari:</strong> 05:00 - 21:00 WIB</p>
                <p><strong>Frekuensi:</strong> 10-15 menit sekali</p>
            </div>
        </div>
    `;
}

function setupEventListeners() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active button
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter routes based on data-filter attribute
            const filter = this.dataset.filter;
            filterRoutes(filter);
        });
    });
    
    // Map controls
    document.getElementById('zoom-in').addEventListener('click', () => {
        map.zoomIn();
    });
    
    document.getElementById('zoom-out').addEventListener('click', () => {
        map.zoomOut();
    });
    
    document.getElementById('locate-me').addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(position => {
                const { latitude, longitude } = position.coords;
                map.setView([latitude, longitude], 15);
                L.marker([latitude, longitude]).addTo(map)
                    .bindPopup('Lokasi Anda')
                    .openPopup();
            });
        } else {
            alert('Geolocation tidak didukung oleh browser Anda');
        }
    });
    
    document.getElementById('reset-view').addEventListener('click', () => {
        map.setView([-7.388889, 109.363056], 13);
    });
    
    // Close sidebar button
    document.getElementById('close-sidebar').addEventListener('click', () => {
        document.getElementById('route-details').innerHTML = `
            <div class="default-message">
                <div class="text-center py-5">
                    <i class="fas fa-route fa-3x text-muted mb-3"></i>
                    <h5>Pilih Rute</h5>
                    <p class="text-muted">Klik pada salah satu rute di peta atau daftar untuk melihat detail informasi</p>
                </div>
            </div>
        `;
        
        if (selectedRoute) {
            routeLayers[selectedRoute].polyline.setStyle({ opacity: 0.7 });
            document.querySelector(`[data-route="${selectedRoute}"]`).classList.remove('active');
            selectedRoute = null;
        }
    });
    
    // Popular route buttons
    document.querySelectorAll('.btn-view-route').forEach(btn => {
        btn.addEventListener('click', function() {
            const routeId = this.dataset.route;
            showRouteDetails(routeId);
        });
    });
    
    // Search form
    document.getElementById('rute-search-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const query = document.getElementById('search-rute').value;
        searchRoutes(query);
    });
}

function filterRoutes(filterType) {
    Object.keys(routeLayers).forEach(routeId => {
        const route = routeLayers[routeId];
        if (filterType === 'all' || route.data.type === filterType) {
            route.polyline.addTo(map);
        } else {
            map.removeLayer(route.polyline);
        }
    });
}

function searchRoutes(query) {
    if (!query.trim()) return;
    
    // In production, this would be an API call
    // For demo, we'll just show a message
    alert(`Mencari rute: "${query}"\n\nFitur pencarian lengkap akan tersedia dalam versi selanjutnya.`);
    
    // For now, just highlight routes containing the query
    Object.keys(routeLayers).forEach(routeId => {
        const route = routeLayers[routeId];
        if (route.data.name.toLowerCase().includes(query.toLowerCase())) {
            route.polyline.setStyle({ color: '#FFD700', weight: 6 });
            setTimeout(() => {
                route.polyline.setStyle({ color: route.data.color, weight: 4 });
            }, 3000);
        }
    });
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    
    // Add animation to elements
    setTimeout(() => {
        document.querySelectorAll('.popular-route-card').forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }, 500);
});