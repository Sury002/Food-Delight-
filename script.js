const cartIcon = document.querySelector('#cart-icon');
const cart = document.querySelector('.cart');
const cartClose = document.querySelector('#cart-close');
const cartContent = document.querySelector('.cart-content');
const cartCount = document.querySelector('.cart-count');
const totalPrice = document.querySelector('.total-price');
const buyBtn = document.querySelector('.btn-buy');
const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('#theme-icon');
const searchInput = document.querySelector('#search-input');
const searchBtn = document.querySelector('#search-btn');
const categoryBtns = document.querySelectorAll('.category-btn');
const foodContainer = document.querySelector('#food-container');
const orderConfirmation = document.querySelector('.order-confirmation');
const closeConfirmBtn = document.querySelector('.btn-close-confirm');


let cartItems = [];
let foodItems = [];


document.addEventListener('DOMContentLoaded', () => {
    loadFoodItems();
    setupEventListeners();
});


function setupEventListeners() {
    cartIcon.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    buyBtn.addEventListener('click', placeOrder);
    themeToggle.addEventListener('click', toggleTheme);
    searchBtn.addEventListener('click', searchFood);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') searchFood();
    });
    closeConfirmBtn.addEventListener('click', closeConfirmation);
    
    
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
           
            categoryBtns.forEach(b => b.classList.remove('active'));
           
            btn.classList.add('active');
         
            filterFood(btn.dataset.category);
        });
    });
}


async function loadFoodItems() {
    try {
        
        foodContainer.innerHTML = `
            <div class="loader">
                <div class="spinner"></div>
            </div>
        `;
        
        
        const response = await fetch('https://www.themealdb.com/api/json/v1/1/filter.php?c=Seafood');
        const data = await response.json();
        
       
        const itemsWithDetails = data.meals.map(meal => {
            return {
                id: meal.idMeal,
                title: meal.strMeal,
                imgSrc: meal.strMealThumb,
                price: Math.floor(Math.random() * 300) + 100, 
                category: 'Seafood'
            };
        });
        
       
        const chickenItems = await fetchCategoryItems('Chicken');
        const beefItems = await fetchCategoryItems('Beef');
        const vegetarianItems = await fetchCategoryItems('Vegetarian');
        const dessertItems = await fetchCategoryItems('Dessert');
        
     
        foodItems = [
            ...itemsWithDetails,
            ...chickenItems,
            ...beefItems,
            ...vegetarianItems,
            ...dessertItems
        ];
        
        
        renderFoodItems(foodItems);
    } catch (error) {
        console.error('Error loading food items:', error);
        foodContainer.innerHTML = `
            <div class="error">
                <p>Failed to load food items. Please try again later.</p>
            </div>
        `;
    }
}


async function fetchCategoryItems(category) {
    try {
        const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
        const data = await response.json();
        
        return data.meals.map(meal => ({
            id: meal.idMeal,
            title: meal.strMeal,
            imgSrc: meal.strMealThumb,
            price: Math.floor(Math.random() * 300) + 100,
            category: category
        }));
    } catch (error) {
        console.error(`Error loading ${category} items:`, error);
        return [];
    }
}


function renderFoodItems(items) {
    if (items.length === 0) {
        foodContainer.innerHTML = `
            <div class="no-results">
                <h3>No food items found</h3>
                <p>Try a different search term or category</p>
            </div>
        `;
        return;
    }
    
    foodContainer.innerHTML = items.map(item => `
        <div class="food-box" data-id="${item.id}" data-category="${item.category}">
            <div class="pic">
                <img src="${item.imgSrc}" alt="${item.title}" class="Food-img">
            </div>
            <div class="food-info">
                <h2 class="food-title">${item.title}</h2>
                <p class="food-desc">Delicious ${item.category.toLowerCase()} dish prepared with fresh ingredients</p>
                <div class="food-footer">
                    <div class="food-price">Rs.${item.price}</div>
                    <button class="add-to-cart" data-id="${item.id}">
                        <ion-icon name="cart-outline"></ion-icon>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', addToCart);
    });
}


function addToCart() {
    const id = this.dataset.id;
    const foodItem = foodItems.find(item => item.id === id);
    
    if (!foodItem) return;
    
    
    const existingItem = cartItems.find(item => item.id === id);
    
    if (existingItem) {
       
        existingItem.quantity += 1;
    } else {
        
        cartItems.push({
            ...foodItem,
            quantity: 1
        });
    }
    
  
    updateCart();
    
   
    openCart();
    
    
    this.innerHTML = '<ion-icon name="checkmark-outline"></ion-icon>';
    this.style.backgroundColor = '#2ed573';
    
    setTimeout(() => {
        this.innerHTML = '<ion-icon name="cart-outline"></ion-icon>';
        this.style.backgroundColor = '';
    }, 1000);
}


function updateCart() {
    
    cartContent.innerHTML = cartItems.length > 0 ? 
        cartItems.map(item => `
            <div class="cart-box" data-id="${item.id}">
                <img src="${item.imgSrc}" alt="${item.title}" class="cart-img">
                <div class="cart-details">
                    <div class="cart-food-title">${item.title}</div>
                    <div class="cart-price">Rs.${item.price}</div>
                    <div class="cart-controls">
                        <button class="quantity-btn minus" data-id="${item.id}">
                            <ion-icon name="remove-outline"></ion-icon>
                        </button>
                        <input type="text" value="${item.quantity}" class="cart-quantity" readonly>
                        <button class="quantity-btn plus" data-id="${item.id}">
                            <ion-icon name="add-outline"></ion-icon>
                        </button>
                    </div>
                </div>
                <ion-icon name="trash-outline" class="cart-remove" data-id="${item.id}"></ion-icon>
            </div>
        `).join('') : 
        '<div class="empty-cart">Your cart is empty</div>';
    
 
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPrice.textContent = `Rs.${total}`;
    
   
    const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
    cartCount.textContent = itemCount;
    
   
    buyBtn.disabled = cartItems.length === 0;
    
    
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', decreaseQuantity);
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', increaseQuantity);
    });
    
    document.querySelectorAll('.cart-remove').forEach(btn => {
        btn.addEventListener('click', removeItem);
    });
}


function decreaseQuantity() {
    const id = this.dataset.id;
    const item = cartItems.find(item => item.id === id);
    
    if (item && item.quantity > 1) {
        item.quantity -= 1;
        updateCart();
    }
}


function increaseQuantity() {
    const id = this.dataset.id;
    const item = cartItems.find(item => item.id === id);
    
    if (item) {
        item.quantity += 1;
        updateCart();
    }
}


function removeItem() {
    const id = this.dataset.id;
    cartItems = cartItems.filter(item => item.id !== id);
    updateCart();
}


function openCart() {
    cart.classList.add('cart-active');
}


function closeCart() {
    cart.classList.remove('cart-active');
}


function placeOrder() {
    if (cartItems.length === 0) return;
    
    
    orderConfirmation.classList.add('active');
    
    
    cartItems = [];
    updateCart();
    
  
    closeCart();
}


function closeConfirmation() {
    orderConfirmation.classList.remove('active');
}


function toggleTheme() {
    document.body.classList.toggle('light-mode');
    
    if (document.body.classList.contains('light-mode')) {
        themeIcon.name = 'sunny-outline';
    } else {
        themeIcon.name = 'moon-outline';
    }
}


function searchFood() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (searchTerm === '') {
        renderFoodItems(foodItems);
        return;
    }
    
    const filteredItems = foodItems.filter(item => 
        item.title.toLowerCase().includes(searchTerm) || 
        item.category.toLowerCase().includes(searchTerm)
    );
    
    renderFoodItems(filteredItems);
}


function filterFood(category) {
    if (category === 'all') {
        renderFoodItems(foodItems);
        return;
    }
    
    const filteredItems = foodItems.filter(item => 
        item.category.toLowerCase() === category.toLowerCase()
    );
    
    renderFoodItems(filteredItems);
}