import { useState } from 'react';
import { Typography, Box } from '@mui/material';
import { StorefrontOutlined } from '@mui/icons-material';

const Logo = () => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <Box 
            sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                cursor: 'pointer',
                transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                transition: 'transform 0.3s ease'
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <StorefrontOutlined 
                sx={{ 
                    fontSize: 32, 
                    color: isHovered ? '#ff6b35' : '#fff',
                    transition: 'color 0.3s ease'
                }} 
            />
            <Typography 
                variant="h5" 
                sx={{ 
                    ml: 1, 
                    fontWeight: 'bold',
                    color: isHovered ? '#ff6b35' : '#fff',
                    transition: 'color 0.3s ease'
                }}
            >
                ShopKart
            </Typography>
        </Box>
    );
};

export default Logo;