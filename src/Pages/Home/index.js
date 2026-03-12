import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/RealCartContext';
import Recommendations from '../../Components/Recommendations';
import toast from 'react-hot-toast';

const Home = () => {
  const { addToCart } = useCart();
  
  const handleAddToCart = (product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
    toast.success(`${product.name} added to cart!`);
  };
  
  const categories = [
    { 
      name: 'Electronics', 
      icon: '📱',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200&h=200&fit=crop',
      products: '10,000+ Products'
    },
    { 
      name: 'Fashion', 
      icon: '👕',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop',
      products: '50,000+ Products'
    },
    { 
      name: 'Home & Kitchen', 
      icon: '🏠',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=200&h=200&fit=crop',
      products: '25,000+ Products'
    },
    { 
      name: 'Books', 
      icon: '📚',
      image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=200&h=200&fit=crop',
      products: '1,00,000+ Books'
    },
    { 
      name: 'Sports', 
      icon: '⚽',
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop',
      products: '15,000+ Products'
    },
    { 
      name: 'Beauty', 
      icon: '💄',
      image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200&h=200&fit=crop',
      products: '30,000+ Products'
    }
  ];

  const featuredProducts = [
    {
      id: '1',
      name: 'iPhone 15 Pro Max',
      originalPrice: 159900,
      price: 134900,
      discount: 16,
      rating: 4.5,
      reviews: 2847,
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=300&h=300&fit=crop',
      badge: 'Bestseller',
      delivery: 'Free Delivery'
    },
    {
      id: '2',
      name: 'Samsung Galaxy S24 Ultra',
      originalPrice: 129999,
      price: 109999,
      discount: 15,
      rating: 4.3,
      reviews: 1923,
      image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=300&h=300&fit=crop',
      badge: 'Deal of the Day',
      delivery: 'Free Delivery'
    },
    {
      id: '3',
      name: 'MacBook Air M3',
      originalPrice: 134900,
      price: 114900,
      discount: 15,
      rating: 4.7,
      reviews: 856,
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=300&fit=crop',
      badge: 'Limited Time',
      delivery: 'Free Delivery'
    },
    {
      id: '4',
      name: 'Sony WH-1000XM5',
      originalPrice: 34990,
      price: 24990,
      discount: 29,
      rating: 4.6,
      reviews: 1247,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop',
      badge: 'Top Rated',
      delivery: 'Free Delivery'
    },
    {
      id: '5',
      name: 'Nike Air Jordan 1',
      originalPrice: 12995,
      price: 9995,
      discount: 23,
      rating: 4.4,
      reviews: 3421,
      image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=300&h=300&fit=crop',
      badge: 'Trending',
      delivery: 'Free Delivery'
    },
    {
      id: '6',
      name: 'Canon EOS R6 Mark II',
      originalPrice: 239999,
      price: 199999,
      discount: 17,
      rating: 4.8,
      reviews: 432,
      image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=300&h=300&fit=crop',
      badge: 'Professional',
      delivery: 'Free Delivery'
    },
    {
      id: '7',
      name: 'iPad Pro 12.9" M2',
      originalPrice: 112900,
      price: 94900,
      discount: 16,
      rating: 4.5,
      reviews: 1876,
      image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=300&h=300&fit=crop',
      badge: 'Apple',
      delivery: 'Free Delivery'
    },
    {
      id: '8',
      name: 'Apple Watch Series 9',
      originalPrice: 45900,
      price: 38900,
      discount: 15,
      rating: 4.6,
      reviews: 2156,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop',
      badge: 'New Launch',
      delivery: 'Free Delivery'
    }
  ];

  const bannerOffers = [
    {
      title: 'Mega Electronics Sale',
      subtitle: 'Up to 70% Off',
      description: 'Smartphones, Laptops, Headphones & More',
      image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1200&h=400&fit=crop',
      cta: 'Shop Now',
      color: 'bg-gradient-to-r from-blue-600 to-purple-600'
    },
    {
      title: 'Fashion Fiesta',
      subtitle: 'Min 50% Off',
      description: 'Trending Styles for Men & Women',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=400&fit=crop',
      cta: 'Explore',
      color: 'bg-gradient-to-r from-pink-500 to-rose-500'
    },
    {
      title: 'Home Makeover',
      subtitle: 'Up to 60% Off',
      description: 'Furniture, Decor & Kitchen Essentials',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&h=400&fit=crop',
      cta: 'Discover',
      color: 'bg-gradient-to-r from-green-500 to-teal-500'
    }
  ];

  const [currentBanner, setCurrentBanner] = useState(0);

  return (
    <div>
      {/* Hero Banner Carousel */}
      <div className="position-relative overflow-hidden" style={{ height: '400px' }}>
        {bannerOffers.map((banner, index) => (
          <div
            key={index}
            className={`position-absolute w-100 h-100 transition-all duration-500 ${
              index === currentBanner ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${banner.image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            <div className="container h-100 d-flex align-items-center">
              <div className="text-white">
                <h1 className="display-3 fw-bold mb-3">{banner.title}</h1>
                <h2 className="display-6 text-warning mb-3">{banner.subtitle}</h2>
                <p className="lead mb-4">{banner.description}</p>
                <Link to="/products" className="btn btn-warning btn-lg px-5 py-3 fw-bold">
                  {banner.cta} →
                </Link>
              </div>
            </div>
          </div>
        ))}
        
        {/* Banner Navigation */}
        <div className="position-absolute bottom-0 start-50 translate-middle-x mb-3">
          <div className="d-flex gap-2">
            {bannerOffers.map((_, index) => (
              <button
                key={index}
                className={`btn btn-sm rounded-circle ${
                  index === currentBanner ? 'btn-warning' : 'btn-outline-light'
                }`}
                style={{ width: '12px', height: '12px' }}
                onClick={() => setCurrentBanner(index)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Quick Access Bar */}
      <div className="bg-primary text-white py-2">
        <div className="container">
          <div className="row text-center">
            <div className="col-md-3">
              <small>📦 Free Delivery on orders above ₹999</small>
            </div>
            <div className="col-md-3">
              <small>🔄 Easy 30-day returns</small>
            </div>
            <div className="col-md-3">
              <small>💳 Secure payments</small>
            </div>
            <div className="col-md-3">
              <small>🎧 24/7 Customer support</small>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Section */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold">Shop by Category</h2>
            <p className="lead text-muted">Discover millions of products across categories</p>
          </div>
          
          <div className="row g-4">
            {categories.map((category, index) => (
              <div key={index} className="col-6 col-md-4 col-lg-2">
                <Link to={`/products/${category.name.toLowerCase()}`} className="text-decoration-none">
                  <div className="card border-0 shadow-sm h-100 category-card">
                    <div className="position-relative overflow-hidden">
                      <img
                        src={category.image}
                        className="card-img-top"
                        alt={category.name}
                        style={{ height: '120px', objectFit: 'cover' }}
                      />
                      <div className="position-absolute top-0 end-0 bg-primary text-white px-2 py-1 rounded-start">
                        <small>{category.icon}</small>
                      </div>
                    </div>
                    <div className="card-body text-center p-3">
                      <h6 className="card-title fw-bold text-dark">{category.name}</h6>
                      <small className="text-muted">{category.products}</small>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="display-6 fw-bold">Deals of the Day</h2>
              <p className="text-muted">Limited time offers on trending products</p>
            </div>
            <Link to="/products" className="btn btn-outline-primary">
              View All Products →
            </Link>
          </div>
          
          <div className="row g-4">
            {featuredProducts.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3">
                <div className="card border-0 shadow-sm h-100 product-card">
                  <div className="position-relative" style={{ cursor: 'pointer' }} onClick={() => window.location.href = `/product/${product.id}`}>
                    <img
                      src={product.image}
                      className="card-img-top"
                      alt={product.name}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                    <div className="position-absolute" style={{ top: '8px', left: '8px' }}>
                      <span className="badge bg-danger fs-6 px-2 py-1">{product.discount}% OFF</span>
                    </div>
                    <div className="position-absolute" style={{ top: '8px', right: '8px' }}>
                      <span className="badge bg-success fs-6 px-2 py-1">{product.badge}</span>
                    </div>

                  </div>
                  
                  <div className="card-body">
                    <h6 className="card-title text-truncate">{product.name}</h6>
                    
                    <div className="d-flex align-items-center mb-2">
                      <div className="text-warning me-2">
                        {'★'.repeat(Math.floor(product.rating))}{'☆'.repeat(5-Math.floor(product.rating))}
                      </div>
                      <small className="text-muted">({product.reviews})</small>
                    </div>
                    
                    <div className="d-flex align-items-center mb-2">
                      <h5 className="text-primary fw-bold me-2 mb-0">
                        ₹{product.price.toLocaleString('en-IN')}
                      </h5>
                      <small className="text-muted text-decoration-line-through">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </small>
                    </div>
                    
                    <small className="text-success d-block mb-3">{product.delivery}</small>
                    
                    <button 
                      className="btn btn-primary w-100 fw-bold"
                      onClick={() => handleAddToCart(product)}
                    >
                      🛒 Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="py-5 bg-dark text-white">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="display-5 fw-bold">Special Offers</h2>
            <p className="lead">Don't miss these amazing deals</p>
          </div>
          
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card bg-gradient text-white border-0" style={{background: 'linear-gradient(45deg, #FF6B6B, #FF8E53)'}}>
                <div className="card-body text-center p-4">
                  <div className="display-1 mb-3">🚚</div>
                  <h4 className="fw-bold">Free Shipping</h4>
                  <p>On orders above ₹999</p>
                  <h3 className="fw-bold">₹0 Delivery</h3>
                </div>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="card bg-gradient text-white border-0" style={{background: 'linear-gradient(45deg, #4ECDC4, #44A08D)'}}>
                <div className="card-body text-center p-4">
                  <div className="display-1 mb-3">⚡</div>
                  <h4 className="fw-bold">Flash Sale</h4>
                  <p>Electronics & Gadgets</p>
                  <h3 className="fw-bold">Up to 70% OFF</h3>
                </div>
              </div>
            </div>
            
            <div className="col-md-4">
              <div className="card bg-gradient text-white border-0" style={{background: 'linear-gradient(45deg, #A8E6CF, #7FCDCD)'}}>
                <div className="card-body text-center p-4">
                  <div className="display-1 mb-3">🎁</div>
                  <h4 className="fw-bold">New User Offer</h4>
                  <p>Extra discount on first order</p>
                  <h3 className="fw-bold">10% OFF</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Recommendations */}
      <Recommendations />

      {/* Newsletter */}
      <section className="py-5 bg-primary text-white">
        <div className="container text-center">
          <h2 className="display-6 fw-bold mb-3">Stay Updated with ShopKart</h2>
          <p className="lead mb-4">Get exclusive deals, new arrivals, and special offers</p>
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="input-group input-group-lg">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email address"
                />
                <button className="btn btn-warning fw-bold px-4" type="button">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;