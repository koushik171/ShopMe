import { Card, CardMedia, CardContent, Typography, Button, Box } from '@mui/material';
import { AddShoppingCart } from '@mui/icons-material';
import { useCart } from '../../context/CartContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    return (
        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardMedia
                component="img"
                height="200"
                image={product.image}
                alt={product.name}
                sx={{ objectFit: 'cover' }}
            />
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" component="h2" gutterBottom>
                    {product.name}
                </Typography>
                <Typography variant="h5" color="primary" sx={{ mt: 'auto', mb: 2 }}>
                    ₹{product.price.toLocaleString('en-IN')}
                </Typography>
                <Button 
                    variant="contained" 
                    startIcon={<AddShoppingCart />}
                    fullWidth
                    onClick={() => addToCart(product)}
                >
                    Add to Cart
                </Button>
            </CardContent>
        </Card>
    );
};

export default ProductCard;