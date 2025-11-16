document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTOS DEL DOM ---
    const productsContainer = document.getElementById('productsContainer');
    const favoritesContainer = document.getElementById('favoritesContainer');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const searchInput = document.getElementById('searchInput');
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const processPaymentBtn = document.getElementById('processPaymentBtn');
    const quantityInput = document.getElementById('quantityInput');
    const addToCartBtn = document.getElementById('addToCartBtn');
    const detailsModalBody = document.getElementById('detailsModalBody');
    const favoritesNavLink = document.querySelector('a[href="#favoritos"]');


    // --- URL DE LA API ---
    const API_URL = 'https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json';

    // --- ESTADO DE LA APLICACIÓN ---
    let vehiclesData = [];
    let cart = [];
    let favorites = [];
    let currentVehicle = null; // Para saber qué vehículo se está añadiendo

    // --- MODALES DE BOOTSTRAP ---
    const detailsModal = new bootstrap.Modal(document.getElementById('detailsModal'));
    const quantityModal = new bootstrap.Modal(document.getElementById('quantityModal'));
    const cartModal = new bootstrap.Modal(document.getElementById('cartModal'));
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));

    // --- FUNCIONES ---

    /**
     * Carga los favoritos desde localStorage.
     */
    const loadFavorites = () => {
        const storedFavorites = localStorage.getItem('garageOnlineFavorites');
        if (storedFavorites) {
            favorites = JSON.parse(storedFavorites);
        }
    };

    /**
     * Guarda los favoritos en localStorage.
     */
    const saveFavorites = () => {
        localStorage.setItem('garageOnlineFavorites', JSON.stringify(favorites));
    };

    /**
     * Carga los datos de los vehículos desde la API.
     */
    const loadVehicles = async () => {
        showSpinner(true);
        try {
            const response = await fetch(API_URL);
            if (!response.ok) throw new Error(`Error en la red: ${response.statusText}`);
            vehiclesData = await response.json();
            displayVehicles(vehiclesData, productsContainer);
        } catch (error) {
            productsContainer.innerHTML = `<div class="col-12"><p class="text-center text-danger">Error al cargar los vehículos: ${error.message}</p></div>`;
        } finally {
            showSpinner(false);
        }
    };

    /**
     * Muestra u oculta el spinner de carga.
     * @param {boolean} show - True para mostrar, false para ocultar.
     */
    const showSpinner = (show) => {
        loadingSpinner.style.display = show ? 'flex' : 'none';
    };

    /**
     * Muestra los vehículos en un contenedor específico.
     * @param {Array} vehicles - El array de vehículos a mostrar.
     * @param {HTMLElement} container - El contenedor donde se mostrarán los vehículos.
     */
    const displayVehicles = (vehicles, container) => {
        container.innerHTML = '';
        if (vehicles.length === 0) {
            container.innerHTML = '<div class="col-12"><p class="text-center">No se encontraron vehículos.</p></div>';
            return;
        }

        vehicles.forEach(vehicle => {
            const isFavorite = favorites.includes(vehicle.codigo);
            const favIconClass = isFavorite ? 'fas' : 'far'; // Sólido si es favorito, regular si no
            const card = document.createElement('div');
            card.className = 'col-lg-4 col-md-6 mb-4';
            card.innerHTML = `
                <div class="card h-100">
                    <div class="position-relative">
                        <img src="${vehicle.imagen}" class="card-img-top" alt="${vehicle.marca} ${vehicle.modelo}" loading="lazy">
                        <button class="btn btn-danger favorite-btn position-absolute top-0 end-0 m-2" data-codigo="${vehicle.codigo}">
                            <i class="${favIconClass} fa-heart"></i>
                        </button>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${vehicle.marca} ${vehicle.modelo}</h5>
                        <p class="card-text description">${vehicle.categoria}</p>
                        <div class="mt-auto">
                            <p class="fw-bold fs-5 mb-2">$${vehicle.precio_venta.toLocaleString('es-DO')}</p>
                            <button class="btn btn-primary w-100 view-details-btn" data-codigo="${vehicle.codigo}">Ver Detalles</button>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    };
    
    /**
     * Muestra los vehículos favoritos en su sección.
     */
    const displayFavorites = () => {
        const favoriteVehicles = vehiclesData.filter(v => favorites.includes(v.codigo));
        displayVehicles(favoriteVehicles, favoritesContainer);
    };

    /**
     * Añade o quita un vehículo de la lista de favoritos.
     * @param {string} codigo - El código del vehículo.
     */
    const toggleFavorite = (codigo) => {
        const index = favorites.indexOf(codigo);
        if (index > -1) {
            favorites.splice(index, 1); // Quitar de favoritos
        } else {
            favorites.push(codigo); // Añadir a favoritos
        }
        saveFavorites();
        // Re-renderizar para actualizar los iconos y la sección de favoritos
        displayVehicles(vehiclesData, productsContainer);
        displayFavorites();
    };

    /**
     * Filtra los vehículos según el texto de búsqueda.
     */
    const filterVehicles = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filtered = vehiclesData.filter(v => 
            v.marca.toLowerCase().includes(searchTerm) ||
            v.modelo.toLowerCase().includes(searchTerm) ||
            v.categoria.toLowerCase().includes(searchTerm)
        );
        displayVehicles(filtered, productsContainer);
    };

    /**
     * Muestra el modal con los detalles de un vehículo.
     * @param {string} codigo - El código del vehículo.
     */
    const showDetailsModal = (codigo) => {
        currentVehicle = vehiclesData.find(v => v.codigo === codigo);
        if (!currentVehicle) return;

        detailsModalBody.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <img src="${currentVehicle.imagen}" class="img-fluid rounded" alt="${currentVehicle.marca} ${currentVehicle.modelo}">
                </div>
                <div class="col-md-6">
                    <h3>${currentVehicle.marca} ${currentVehicle.modelo}</h3>
                    <ul class="list-group list-group-flush">
                        <li class="list-group-item"><strong>Categoría:</strong> ${currentVehicle.categoria}</li>
                        <li class="list-group-item"><strong>Tipo:</strong> ${currentVehicle.tipo.replace(/[\u{1F600}-\u{1F64F}]/gu, '').trim()}</li>
                        <li class="list-group-item"><strong>Año:</strong> ${currentVehicle.año}</li>
                        <li class="list-group-item"><strong>Kilometraje:</strong> ${currentVehicle.kilometraje.toLocaleString('es-DO')} km</li>
                        <li class="list-group-item fs-4 fw-bold">Precio: $${currentVehicle.precio_venta.toLocaleString('es-DO')}</li>
                    </ul>
                    <button class="btn btn-success mt-3 w-100" id="openQuantityModalBtn">Añadir al Carrito</button>
                </div>
            </div>
        `;
        detailsModal.show();
        // Añadir listener al botón dentro del modal de detalles
        document.getElementById('openQuantityModalBtn').onclick = () => {
            detailsModal.hide();
            showQuantityModal();
        };
    };
    
    /**
     * Muestra el modal para seleccionar la cantidad.
     */
    const showQuantityModal = () => {
        quantityInput.value = 1;
        quantityModal.show();
    };

    /**
     * Añade un ítem al carrito o actualiza su cantidad.
     */
    const addItemToCart = () => {
        const quantity = parseInt(quantityInput.value);
        if (!currentVehicle || quantity <= 0) return;

        const existingItem = cart.find(item => item.codigo === currentVehicle.codigo);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ ...currentVehicle, quantity });
        }
        
        quantityModal.hide();
        updateCartUI();
        // Animar el carrito
        cartCount.classList.add('pulse');
        setTimeout(() => cartCount.classList.remove('pulse'), 500);
    };

    /**
     * Actualiza la UI del carrito (contador, modal).
     */
    const updateCartUI = () => {
        // Actualizar contador
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;

        // Actualizar contenido del modal del carrito
        if (totalItems === 0) {
            cartItems.innerHTML = '<p class="text-center">Tu carrito está vacío.</p>';
            cartTotal.textContent = '0.00';
            checkoutBtn.disabled = true;
            return;
        }

        cartItems.innerHTML = '';
        let total = 0;
        cart.forEach(item => {
            const subtotal = item.precio_venta * item.quantity;
            total += subtotal;
            cartItems.innerHTML += `
                <div class="cart-item">
                    <img src="${item.imagen}" alt="${item.marca}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h6 class="mb-1">${item.marca} ${item.modelo}</h6>
                        <p class="mb-1">Cantidad: ${item.quantity}</p>
                        <p class="fw-bold mb-0">Subtotal: $${subtotal.toLocaleString('es-DO')}</p>
                    </div>
                </div>
            `;
        });

        cartTotal.textContent = total.toLocaleString('es-DO');
        checkoutBtn.disabled = false;
    };

    /**
     * Inicia el proceso de pago.
     */
    const handleCheckout = () => {
        cartModal.hide();
        paymentModal.show();
    };

    /**
     * Procesa el pago y genera la factura.
     */
    const processPayment = () => {
        const form = document.getElementById('paymentForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        generateInvoice();
        alert('¡Pago exitoso! Tu factura se está descargando.');

        cart = [];
        updateCartUI();
        paymentModal.hide();
        form.reset();
    };

    /**
     * Genera una factura en PDF con los detalles de la compra.
     */
    const generateInvoice = () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const cardName = document.getElementById('cardName').value;
        
        doc.setFontSize(20);
        doc.text('Factura - GarageOnline', 10, 20);
        
        doc.setFontSize(12);
        doc.text(`Fecha: ${new Date().toLocaleDateString('es-DO')}`, 10, 30);
        doc.text(`Cliente: ${cardName}`, 10, 36);

        let y = 50;
        doc.setFontSize(14);
        doc.text('Detalles de la Compra:', 10, y);
        y += 10;

        doc.setFontSize(10);
        cart.forEach(item => {
            const subtotal = item.precio_venta * item.quantity;
            doc.text(`${item.marca} ${item.modelo} (x${item.quantity})`, 10, y);
            doc.text(`$${subtotal.toLocaleString('es-DO')}`, 150, y);
            y += 7;
        });

        y += 5;
        doc.setFontSize(14);
        doc.text(`Total: $${cartTotal.textContent}`, 130, y);

        doc.save(`factura-GarageOnline-${Date.now()}.pdf`);
    };


    // --- EVENT LISTENERS ---

    // Carga inicial
    loadFavorites();
    loadVehicles();

    // Búsqueda
    searchInput.addEventListener('input', filterVehicles);

    // Clic en botones de tarjeta (usando delegación de eventos)
    document.body.addEventListener('click', (e) => {
        const detailsBtn = e.target.closest('.view-details-btn');
        const favoriteBtn = e.target.closest('.favorite-btn');

        if (detailsBtn) {
            const codigo = detailsBtn.dataset.codigo;
            showDetailsModal(codigo);
        }
        
        if (favoriteBtn) {
            const codigo = favoriteBtn.dataset.codigo;
            toggleFavorite(codigo);
        }
    });
    
    // Clic en el enlace de navegación de favoritos
    favoritesNavLink.addEventListener('click', (e) => {
        e.preventDefault(); // Prevenir el comportamiento de ancla por defecto
        document.getElementById('favoritos').scrollIntoView({ behavior: 'smooth' });
        displayFavorites();
    });

    // Envío del formulario de contacto (simulado)
    document.getElementById('contactForm').addEventListener('submit', (e) => {
        e.preventDefault();
        alert('¡Gracias por tu mensaje! Nos pondremos en contacto contigo pronto. (Simulación)');
        e.target.reset();
    });

    // Añadir al carrito desde el modal de cantidad
    addToCartBtn.addEventListener('click', addItemToCart);

    // Ir a pagar
    checkoutBtn.addEventListener('click', handleCheckout);

    // Procesar pago final
    processPaymentBtn.addEventListener('click', processPayment);
});
