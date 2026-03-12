import { Box, Typography, Container, Grid, Link } from '@mui/material';
import { Facebook, Twitter, Instagram, Email } from '@mui/icons-material';

const Footer = () => {
    return (
        <Box sx={{ bgcolor: '#1976d2', color: 'white', py: 4, mt: 'auto' }}>
            <Container>
                <Grid container spacing={4}>
                    <Grid item xs={12} md={4}>
                        <Typography variant="h6" gutterBottom>ShopKart</Typography>
                        <Typography variant="body2">Your one-stop destination for all shopping needs</Typography>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Typography variant="h6" gutterBottom>Quick Links</Typography>
                        <Link href="/" color="inherit" underline="hover">Home</Link><br/>
                        <Link href="/products" color="inherit" underline="hover">Products</Link><br/>
                        <Link href="/cart" color="inherit" underline="hover">Cart</Link>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Typography variant="h6" gutterBottom>Follow Us</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Facebook sx={{ cursor: 'pointer' }} />
                            <Twitter sx={{ cursor: 'pointer' }} />
                            <Instagram sx={{ cursor: 'pointer' }} />
                            <Email sx={{ cursor: 'pointer' }} />
                        </Box>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default Footer;