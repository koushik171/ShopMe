import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [selectedColor, setSelectedColor] = useState('');
    const [selectedStorage, setSelectedStorage] = useState('');

    const productDetails = {
        '1': {
            id: '1',
            name: 'iPhone 15 Pro Max',
            originalPrice: 159900,
            price: 134900,
            discount: 16,
            rating: 4.5,
            reviews: 2847,
            images: [
                'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Natural Titanium', code: '#8E8E93', price: 134900 },
                { name: 'Blue Titanium', code: '#1E3A8A', price: 134900 },
                { name: 'White Titanium', code: '#F8F9FA', price: 134900 },
                { name: 'Black Titanium', code: '#1C1C1E', price: 134900 }
            ],
            storage: [
                { size: '256GB', price: 134900 },
                { size: '512GB', price: 154900 },
                { size: '1TB', price: 184900 }
            ],
            specifications: {
                display: '6.7-inch Super Retina XDR',
                chip: 'A17 Pro chip',
                camera: '48MP Main | 12MP Ultra Wide | 12MP Telephoto',
                battery: 'Up to 29 hours video playback',
                storage: '256GB, 512GB, 1TB',
                os: 'iOS 17'
            },
            description: 'iPhone 15 Pro Max. Forged in titanium and featuring the groundbreaking A17 Pro chip, a customizable Action Button, and the most powerful iPhone camera system ever.',
            features: [
                'Titanium Design',
                'A17 Pro Chip',
                'Pro Camera System',
                'Action Button',
                'USB-C Connector',
                '5G Connectivity'
            ]
        },
        '2': {
            id: '2',
            name: 'Samsung Galaxy S24 Ultra',
            originalPrice: 129999,
            price: 109999,
            discount: 15,
            rating: 4.3,
            reviews: 1923,
            images: [
                'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Titanium Black', code: '#2C2C2E', price: 109999 },
                { name: 'Titanium Gray', code: '#8E8E93', price: 109999 },
                { name: 'Titanium Violet', code: '#8B5CF6', price: 109999 },
                { name: 'Titanium Yellow', code: '#F59E0B', price: 109999 }
            ],
            storage: [
                { size: '256GB', price: 109999 },
                { size: '512GB', price: 129999 },
                { size: '1TB', price: 159999 }
            ],
            specifications: {
                display: '6.8-inch Dynamic AMOLED 2X',
                chip: 'Snapdragon 8 Gen 3',
                camera: '200MP Main | 50MP Periscope | 50MP Ultra Wide | 12MP Front',
                battery: '5000mAh with 45W fast charging',
                storage: '256GB, 512GB, 1TB',
                os: 'Android 14 with One UI 6.1'
            },
            description: 'Galaxy S24 Ultra with built-in S Pen, advanced AI features, and the most powerful Galaxy camera yet. Titanium build for ultimate durability.',
            features: [
                'Built-in S Pen',
                'AI Photo Editing',
                '200MP Camera',
                'Titanium Frame',
                '5000mAh Battery',
                'Galaxy AI Features'
            ]
        },
        '3': {
            id: '3',
            name: 'MacBook Air M3',
            originalPrice: 134900,
            price: 114900,
            discount: 15,
            rating: 4.7,
            reviews: 856,
            images: [
                'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Space Gray', code: '#5D5D5D', price: 114900 },
                { name: 'Silver', code: '#E5E5E7', price: 114900 },
                { name: 'Gold', code: '#FAD5A5', price: 114900 }
            ],
            storage: [
                { size: '256GB', price: 114900 },
                { size: '512GB', price: 134900 },
                { size: '1TB', price: 164900 }
            ],
            specifications: {
                display: '13.6-inch Liquid Retina',
                chip: 'Apple M3 chip',
                memory: '8GB unified memory',
                battery: 'Up to 18 hours',
                storage: '256GB, 512GB, 1TB SSD',
                os: 'macOS Sonoma'
            },
            description: 'MacBook Air with M3 chip delivers exceptional performance and all-day battery life in an incredibly thin design.',
            features: [
                'M3 Chip Performance',
                '18-hour Battery Life',
                'Liquid Retina Display',
                'MagSafe Charging',
                'Thunderbolt Ports',
                'Fanless Design'
            ]
        },
        '4': {
            id: '4',
            name: 'Sony WH-1000XM5',
            originalPrice: 34990,
            price: 24990,
            discount: 29,
            rating: 4.6,
            reviews: 1247,
            images: [
                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Black', code: '#000000', price: 24990 },
                { name: 'Silver', code: '#C0C0C0', price: 24990 }
            ],
            storage: [
                { size: 'Standard', price: 24990 }
            ],
            specifications: {
                driver: '30mm dynamic drivers',
                frequency: '4Hz-40,000Hz',
                battery: '30 hours with ANC',
                charging: 'USB-C quick charge',
                weight: '250g',
                connectivity: 'Bluetooth 5.2'
            },
            description: 'Industry-leading noise canceling headphones with exceptional sound quality and 30-hour battery life.',
            features: [
                'Industry-leading ANC',
                '30-hour Battery',
                'Quick Charge',
                'Multipoint Connection',
                'Speak-to-Chat',
                'Touch Controls'
            ]
        },
        '5': {
            id: '5',
            name: 'Nike Air Jordan 1',
            originalPrice: 12995,
            price: 9995,
            discount: 23,
            rating: 4.4,
            reviews: 3421,
            images: [
                'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Chicago', code: '#DC143C', price: 9995 },
                { name: 'Bred', code: '#000000', price: 9995 },
                { name: 'Royal Blue', code: '#4169E1', price: 9995 }
            ],
            storage: [
                { size: 'US 8', price: 9995 },
                { size: 'US 9', price: 9995 },
                { size: 'US 10', price: 9995 },
                { size: 'US 11', price: 9995 }
            ],
            specifications: {
                material: 'Leather and synthetic',
                sole: 'Rubber outsole',
                closure: 'Lace-up',
                style: 'Low-top basketball',
                origin: 'Imported',
                care: 'Spot clean'
            },
            description: 'The iconic Air Jordan 1 that started it all. Classic basketball shoe with timeless style and premium materials.',
            features: [
                'Iconic Design',
                'Premium Leather',
                'Air Cushioning',
                'Rubber Outsole',
                'Classic Colorways',
                'Basketball Heritage'
            ]
        },
        '6': {
            id: '6',
            name: 'Canon EOS R6 Mark II',
            originalPrice: 239999,
            price: 199999,
            discount: 17,
            rating: 4.8,
            reviews: 432,
            images: [
                'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Black', code: '#000000', price: 199999 }
            ],
            storage: [
                { size: 'Body Only', price: 199999 },
                { size: 'With 24-105mm', price: 249999 }
            ],
            specifications: {
                sensor: '24.2MP Full-Frame CMOS',
                processor: 'DIGIC X',
                iso: '100-102400',
                video: '4K 60p',
                stabilization: '8-stop IBIS',
                mount: 'Canon RF'
            },
            description: 'Professional mirrorless camera with 24.2MP full-frame sensor, advanced autofocus, and exceptional image stabilization.',
            features: [
                '24.2MP Full-Frame',
                '8-stop IBIS',
                '4K 60p Video',
                'Dual Pixel AF',
                'Weather Sealing',
                'RF Mount System'
            ]
        },
        '7': {
            id: '7',
            name: 'iPad Pro 12.9" M2',
            originalPrice: 112900,
            price: 94900,
            discount: 16,
            rating: 4.5,
            reviews: 1876,
            images: [
                'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Space Gray', code: '#5D5D5D', price: 94900 },
                { name: 'Silver', code: '#E5E5E7', price: 94900 }
            ],
            storage: [
                { size: '128GB', price: 94900 },
                { size: '256GB', price: 104900 },
                { size: '512GB', price: 124900 }
            ],
            specifications: {
                display: '12.9-inch Liquid Retina XDR',
                chip: 'Apple M2 chip',
                camera: '12MP Wide, 10MP Ultra Wide',
                battery: 'Up to 10 hours',
                connectivity: 'Wi-Fi 6E, 5G',
                os: 'iPadOS 17'
            },
            description: 'The ultimate iPad experience with M2 chip performance, Liquid Retina XDR display, and all-day battery life.',
            features: [
                'M2 Chip Performance',
                'Liquid Retina XDR',
                'Apple Pencil Support',
                'Magic Keyboard Compatible',
                'Pro Camera System',
                'Thunderbolt Connectivity'
            ]
        },
        '8': {
            id: '8',
            name: 'Apple Watch Series 9',
            originalPrice: 45900,
            price: 38900,
            discount: 15,
            rating: 4.6,
            reviews: 2156,
            images: [
                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=800&h=800&fit=crop',
                'https://images.unsplash.com/photo-1579586337278-3f436f25d4d6?w=800&h=800&fit=crop'
            ],
            colors: [
                { name: 'Midnight', code: '#1D1D1F', price: 38900 },
                { name: 'Starlight', code: '#FAF0E6', price: 38900 },
                { name: 'Silver', code: '#E5E5E7', price: 38900 }
            ],
            storage: [
                { size: '41mm', price: 38900 },
                { size: '45mm', price: 43900 }
            ],
            specifications: {
                display: 'Always-On Retina OLED',
                chip: 'S9 SiP with Neural Engine',
                sensors: 'ECG, Blood Oxygen',
                battery: 'Up to 18 hours',
                connectivity: 'GPS, Cellular',
                os: 'watchOS 10'
            },
            description: 'The most advanced Apple Watch yet with S9 chip, Double Tap gesture, and comprehensive health monitoring.',
            features: [
                'S9 Chip with Neural Engine',
                'Double Tap Gesture',
                'Always-On Display',
                'Health Monitoring',
                'Crash Detection',
                'Water Resistant'
            ]
        }
    };

    const product = productDetails[id];

    useEffect(() => {
        if (product) {
            setSelectedColor(product.colors[0].name);
            setSelectedStorage(product.storage[0].size);
        }
    }, [product]);

    if (!product) {
        return (
            <div className="container py-5 text-center">
                <h2>Product not found</h2>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                    Back to Home
                </button>
            </div>
        );
    }

    const getCurrentPrice = () => {
        const colorPrice = product.colors.find(c => c.name === selectedColor)?.price || product.price;
        const storagePrice = product.storage.find(s => s.size === selectedStorage)?.price || product.price;
        return Math.max(colorPrice, storagePrice);
    };

    const handleAddToCart = () => {
        addToCart({
            id: product.id,
            name: `${product.name} (${selectedColor}, ${selectedStorage})`,
            price: getCurrentPrice(),
            image: product.images[0],
            quantity: 1,
            color: selectedColor,
            storage: selectedStorage
        });
        toast.success(`${product.name} added to cart!`);
    };

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
    };

    return (
        <div className="container-fluid py-4">
            <div className="row">
                {/* Image Gallery */}
                <div className="col-lg-6">
                    <div className="position-relative">
                        <div className="card border-0 shadow-sm">
                            <div className="position-relative overflow-hidden" style={{ height: '500px' }}>
                                <img
                                    src={product.images[currentImageIndex]}
                                    alt={product.name}
                                    className="w-100 h-100"
                                    style={{ objectFit: 'cover' }}
                                />
                                
                                {/* Navigation Arrows */}
                                <button
                                    className="btn btn-light position-absolute top-50 start-0 translate-middle-y ms-3"
                                    onClick={prevImage}
                                    style={{ zIndex: 10 }}
                                >
                                    ←
                                </button>
                                <button
                                    className="btn btn-light position-absolute top-50 end-0 translate-middle-y me-3"
                                    onClick={nextImage}
                                    style={{ zIndex: 10 }}
                                >
                                    →
                                </button>
                                
                                {/* Discount Badge */}
                                <div className="position-absolute top-0 start-0 m-3">
                                    <span className="badge bg-danger fs-6 px-3 py-2">{product.discount}% OFF</span>
                                </div>
                            </div>
                        </div>
                        
                        {/* Thumbnail Images */}
                        <div className="d-flex gap-2 mt-3">
                            {product.images.map((image, index) => (
                                <div
                                    key={index}
                                    className={`border rounded cursor-pointer ${currentImageIndex === index ? 'border-primary border-3' : 'border-light'}`}
                                    style={{ width: '80px', height: '80px', cursor: 'pointer' }}
                                    onClick={() => setCurrentImageIndex(index)}
                                >
                                    <img
                                        src={image}
                                        alt={`${product.name} ${index + 1}`}
                                        className="w-100 h-100 rounded"
                                        style={{ objectFit: 'cover' }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Product Details */}
                <div className="col-lg-6">
                    <div className="ps-lg-4">
                        <h1 className="display-6 fw-bold mb-3">{product.name}</h1>
                        
                        {/* Rating */}
                        <div className="d-flex align-items-center mb-3">
                            <div className="text-warning me-2">
                                {'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5-Math.floor(product.rating))}
                            </div>
                            <span className="text-muted">({product.reviews} reviews)</span>
                        </div>
                        
                        {/* Price */}
                        <div className="d-flex align-items-center mb-4">
                            <h2 className="text-primary fw-bold me-3 mb-0">
                                ₹{getCurrentPrice().toLocaleString('en-IN')}
                            </h2>
                            <span className="text-muted text-decoration-line-through fs-5">
                                ₹{product.originalPrice.toLocaleString('en-IN')}
                            </span>
                        </div>
                        
                        {/* Description */}
                        <p className="text-muted mb-4">{product.description}</p>
                        
                        {/* Color Selection */}
                        <div className="mb-4">
                            <h6 className="fw-bold mb-3">Color: {selectedColor}</h6>
                            <div className="d-flex gap-2">
                                {product.colors.map((color) => (
                                    <div
                                        key={color.name}
                                        className={`border rounded-circle cursor-pointer ${selectedColor === color.name ? 'border-primary border-3' : 'border-light'}`}
                                        style={{
                                            width: '50px',
                                            height: '50px',
                                            backgroundColor: color.code,
                                            cursor: 'pointer'
                                        }}
                                        onClick={() => setSelectedColor(color.name)}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>
                        
                        {/* Storage Selection */}
                        <div className="mb-4">
                            <h6 className="fw-bold mb-3">Storage: {selectedStorage}</h6>
                            <div className="d-flex gap-2">
                                {product.storage.map((storage) => (
                                    <button
                                        key={storage.size}
                                        className={`btn ${selectedStorage === storage.size ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setSelectedStorage(storage.size)}
                                    >
                                        {storage.size}
                                    </button>
                                ))}
                            </div>
                        </div>
                        
                        {/* Features */}
                        <div className="mb-4">
                            <h6 className="fw-bold mb-3">Key Features:</h6>
                            <div className="row">
                                {product.features.map((feature, index) => (
                                    <div key={index} className="col-6 mb-2">
                                        <span className="text-success">✓</span> {feature}
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        {/* Add to Cart Button */}
                        <div className="d-grid gap-2 mb-4">
                            <button
                                className="btn btn-primary btn-lg fw-bold"
                                onClick={handleAddToCart}
                            >
                                🛒 Add to Cart - ₹{getCurrentPrice().toLocaleString('en-IN')}
                            </button>
                        </div>
                        
                        {/* Specifications */}
                        <div className="card">
                            <div className="card-header">
                                <h6 className="mb-0 fw-bold">Specifications</h6>
                            </div>
                            <div className="card-body">
                                {Object.entries(product.specifications).map(([key, value]) => (
                                    <div key={key} className="row mb-2">
                                        <div className="col-4 fw-bold text-capitalize">{key}:</div>
                                        <div className="col-8">{value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;