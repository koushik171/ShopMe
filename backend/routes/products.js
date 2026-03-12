const express = require('express');
const router = express.Router();

// Mock products data
const products = [
    { id: 1, name: 'Laptop', price: 75000, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop' },
    { id: 2, name: 'Phone', price: 45000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=200&fit=crop' },
    { id: 3, name: 'Headphones', price: 15000, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop' }
];

router.get('/', (req, res) => {
    res.json(products);
});

module.exports = router;