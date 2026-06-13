const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: 200,
        },
        brand: {
            type: String,
            required: [true, 'Brand is required'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            maxlength: 2000,
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: 0,
        },
        discountPrice: {
            type: Number,
            default: 0,
            min: 0,
        },
        images: [
            {
                url: { type: String, required: true },
                publicId: { type: String },
            },
        ],
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
        },
        gender: {
            type: String,
            enum: ['Men', 'Women', 'Unisex'],
            required: [true, 'Gender category is required'],
        },
        fragranceType: {
            type: String,
            enum: ['Woody', 'Fresh', 'Floral', 'Oriental'],
            required: [true, 'Fragrance type is required'],
        },
        volume: {
            type: String,
            default: '100ml',
        },
        stock: {
            type: Number,
            required: true,
            default: 0,
            min: 0,
        },
        ratings: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        numReviews: {
            type: Number,
            default: 0,
        },
        isFeatured: {
            type: Boolean,
            default: false,
        },
        notes: [{ type: String, trim: true }],
        moodTags: [{ type: String, trim: true }],
        occasionTags: [{ type: String, trim: true }],
        seasonTags: [{ type: String, trim: true }],
    },
    { timestamps: true }
);

// Text index for search
productSchema.index({ name: 'text', brand: 'text', description: 'text' });
productSchema.index({ fragranceType: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
