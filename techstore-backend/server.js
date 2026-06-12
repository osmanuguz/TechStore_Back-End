const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;


app.use(express.json());


app.use(express.static(path.join(__dirname, 'public')));


const products = [
    { id: 1, name: "iPhone 14 Pro", category: "telefon", price: 45000, img: "https://m.media-amazon.com/images/I/71yzJoE7WlL._AC_SL1500_.jpg", stock: true },
    { id: 2, name: "Samsung Galaxy S23", category: "telefon", price: 32000, img: "https://m.media-amazon.com/images/I/71qGISMuPUR._AC_SL1500_.jpg", stock: true },
    { id: 3, name: "MacBook Air M2", category: "bilgisayar", price: 35000, img: "https://m.media-amazon.com/images/I/71f5Eu5lJSL._AC_SL1500_.jpg", stock: false },
    { id: 4, name: "Asus ROG Oyuncu Laptop", category: "bilgisayar", price: 42000, img: "https://m.media-amazon.com/images/I/71OQ0nE5U3L._AC_SL1500_.jpg", stock: true },
    { id: 5, name: "AirPods Pro 2", category: "aksesuar", price: 6500, img: "https://m.media-amazon.com/images/I/61sRKTAfrhL._AC_SL1500_.jpg", stock: true },
    { id: 6, name: "Logitech MX Master 3S Mouse", category: "aksesuar", price: 2900, img: "https://m.media-amazon.com/images/I/61ni3t1ryQL._AC_SL1500_.jpg", stock: true }
];


let backendCart = [];



app.get('/api/products', (req, res) => {
    const searchText = req.query.search ? req.query.search.toLowerCase() : '';
    const category = req.query.category || 'all';
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : 50000;

    // Filtreleme mantığı tamamen sunucu tarafında (Backend) dönüyor
    const filtered = products.filter(p => {
        const matchSearch = p.name.toLowerCase().includes(searchText);
        const matchCategory = category === 'all' || p.category === category;
        const matchPrice = p.price <= maxPrice;
        return matchSearch && matchCategory && matchPrice;
    });

    res.json(filtered);
});


app.get('/api/cart', (req, res) => {
    res.json(backendCart);
});


app.post('/api/cart', (req, res) => {
    const { productId } = req.body;
    const product = products.find(p => p.id === productId);

    if (!product) return res.status(404).json({ message: "Ürün bulunamadı" });

    const existingItem = backendCart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        backendCart.push({ ...product, quantity: 1 });
    }
    res.json({ success: true, cart: backendCart });
});


app.delete('/api/cart/:id', (req, res) => {
    const id = Number(req.params.id);
    backendCart = backendCart.filter(item => item.id !== id);
    res.json({ success: true, cart: backendCart });
});


app.post('/api/cart/empty', (req, res) => {
    backendCart = [];
    res.json({ success: true, message: "Sepet boşaltıldı" });
});


app.listen(PORT, () => {
    console.log(` TechStore Backend Sunucusu http://localhost:${PORT} adresinde çalışıyor!`);
});