import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const SimpleHome = () => {
  const [products] = useState([
    { id: '1', name: 'iPhone 15 Pro', price: 134900, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=300&h=200&fit=crop' },
    { id: '2', name: 'Samsung Galaxy S24', price: 79999, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&h=200&fit=crop' },
    { id: '3', name: 'MacBook Air M3', price: 114900, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&h=200&fit=crop' },
    { id: '4', name: 'Sony Headphones', price: 29990, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=200&fit=crop' }
  ]);

  const categories = [
    { name: 'Electronics', icon: '📱' },
    { name: 'Fashion', icon: '👕' },
    { name: 'Home & Kitchen', icon: '🏠' },
    { name: 'Books', icon: '📚' },
    { name: 'Sports', icon: '⚽' },
    { name: 'Beauty', icon: '💄' }
  ];

  return (
    <div className="container-fluid">
      {/* Hero Section */}
      <div className="row bg-primary text-white py-5 mb-4">
        <div className="col-12 text-center">
          <h1 className="display-4 fw-bold">Welcome to ShopKart</h1>
          <p className="lead">Your one-stop shop for everything you need</p>
          <Link to="/products" className="btn btn-light btn-lg">Shop Now</Link>
        </div>
      </div>

      {/* Categories */}
      <div className="row mb-5">
        <div className="col-12">
          <h2 className="text-center mb-4">Shop by Category</h2>
          <div className="row">
            {categories.map((category, index) => (
              <div key={index} className="col-6 col-md-4 col-lg-2 mb-3">
                <Link to={`/products/${category.name.toLowerCase()}`} className="text-decoration-none">
                  <div className="card text-center h-100 shadow-sm">
                    <div className="card-body">
                      <div style={{ fontSize: '2rem' }}>{category.icon}</div>
                      <h6 className="card-title mt-2">{category.name}</h6>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div className="row mb-5">
        <div className="col-12">
          <h2 className="text-center mb-4">Featured Products</h2>
          <div className="row">
            {products.map((product) => (
              <div key={product.id} className="col-6 col-md-4 col-lg-3 mb-4">
                <div className="card h-100 shadow-sm">
                  <img 
                    src={product.image} 
                    className="card-img-top" 
                    alt={product.name}
                    style={{ height: '200px', objectFit: 'cover' }}
                  />
                  <div className="card-body d-flex flex-column">
                    <h6 className="card-title">{product.name}</h6>
                    <p className="card-text fw-bold text-primary">
                      ₹{product.price.toLocaleString('en-IN')}
                    </p>
                    <button className="btn btn-primary mt-auto">Add to Cart</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deals Section */}
      <div className="row bg-light py-5 mb-4">
        <div className="col-12 text-center">
          <h2 className="mb-4">Special Offers</h2>
          <div className="row">
            <div className="col-md-4 mb-3">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">Free Shipping</h5>
                  <p className="card-text">On orders above ₹999</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">Flash Sale</h5>
                  <p className="card-text">Up to 70% off electronics</p>
                </div>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="card">
                <div className="card-body">
                  <h5 className="card-title">New User Offer</h5>
                  <p className="card-text">Extra 10% off first order</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleHome;