import { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import ProductCard from '../../Components/ProductCard';

const ProductList = () => {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        // Mock data - replace with API call
        setProducts([
            { id: 1, name: 'Laptop', price: 75000, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop' },
            { id: 2, name: 'Phone', price: 45000, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=200&fit=crop' },
            { id: 3, name: 'Headphones', price: 15000, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop' },
            { id: 4, name: 'Watch', price: 25000, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=200&fit=crop' },
            { id: 5, name: 'Camera', price: 85000, image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=200&fit=crop' },
            { id: 6, name: 'Tablet', price: 35000, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&h=200&fit=crop' }
        ]);
    }, []);

    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 3 }}>
            {products.map(product => (
                <ProductCard key={product.id} product={product} />
            ))}
        </Box>
    );
};

export default ProductList;