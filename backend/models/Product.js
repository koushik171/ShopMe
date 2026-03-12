const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    helpful: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    createdAt: { type: Date, default: Date.now }
});

const variantSchema = new mongoose.Schema({
    size: String,
    color: String,
    price: Number,
    stock: { type: Number, default: 0 },
    sku: String
});

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: String,
    brand: { type: String, required: true },
    images: [{
        url: { type: String, required: true },
        alt: String,
        isPrimary: { type: Boolean, default: false }
    }],
    variants: [variantSchema],
    specifications: [{
        key: String,
        value: String
    }],
    features: [String],
    stock: { type: Number, required: true, min: 0 },
    sku: { type: String, required: true, unique: true },
    tags: [String],
    reviews: [reviewSchema],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    weight: Number,
    dimensions: {
        length: Number,
        width: Number,
        height: Number
    },
    shippingInfo: {
        freeShipping: { type: Boolean, default: false },
        shippingCost: { type: Number, default: 0 },
        estimatedDelivery: String
    },
    seo: {
        metaTitle: String,
        metaDescription: String,
        slug: { type: String, unique: true }
    }
}, {
    timestamps: true
});

// Calculate average rating
productSchema.methods.calculateAverageRating = function() {
    if (this.reviews.length === 0) {
        this.rating = 0;
        this.numReviews = 0;
        return;
    }
    
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.rating = Math.round((totalRating / this.reviews.length) * 10) / 10;
    this.numReviews = this.reviews.length;
};

// Generate slug from name
productSchema.pre('save', function(next) {
    if (this.isModified('name') && !this.seo.slug) {
        this.seo.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    next();
});

// Indexes for better performance
productSchema.index({ name: 'text', description: 'text', brand: 'text' });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ rating: -1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);