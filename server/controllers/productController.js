const Product = require('../models/Product');
const { withLiveReviewStats } = require('../utils/reviewStats');
require('../models/Category'); // Register schema for populate

// @desc    Get all products (with filtering, search, pagination)
// @route   GET /api/products
const getProducts = async (req, res, next) => {
    try {
        const {
            search,
            brand,
            gender,
            fragranceType,
            minPrice,
            maxPrice,
            sort,
            page = 1,
            limit = 12,
        } = req.query;

        const query = {};

        // Text search
        if (search) {
            query.$text = { $search: search };
        }

        // Filters
        if (brand) query.brand = { $in: brand.split(',') };
        if (gender) query.gender = { $in: gender.split(',') };
        if (fragranceType) query.fragranceType = { $in: fragranceType.split(',') };

        // Price range
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Sort
        let sortOption = { createdAt: -1 };
        if (sort === 'price_asc') sortOption = { price: 1 };
        if (sort === 'price_desc') sortOption = { price: -1 };
        if (sort === 'rating') sortOption = { ratings: -1 };
        if (sort === 'newest') sortOption = { createdAt: -1 };

        const skip = (Number(page) - 1) * Number(limit);

        const [products, total] = await Promise.all([
            Product.find(query)
                .sort(sortOption)
                .skip(skip)
                .limit(Number(limit))
                .populate('category', 'name')
                .lean(),
            Product.countDocuments(query),
        ]);

        const productsWithLiveRatings = await withLiveReviewStats(products);

        res.json({
            success: true,
            products: productsWithLiveRatings,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).populate('category', 'name').lean();
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        const productWithLiveRatings = await withLiveReviewStats(product);
        res.json({ success: true, product: productWithLiveRatings });
    } catch (error) {
        next(error);
    }
};

// @desc    Get smart recommendations
// @route   GET /api/products/:id/recommendations
const getRecommendations = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const priceRange = product.price * 0.3;

        const recommendations = await Product.find({
            _id: { $ne: product._id },
            $or: [
                { fragranceType: product.fragranceType },
                { price: { $gte: product.price - priceRange, $lte: product.price + priceRange } },
            ],
        })
            .limit(8)
            .select('name brand price discountPrice images ratings numReviews gender')
            .lean();

        const recommendationsWithLiveRatings = await withLiveReviewStats(recommendations);

        res.json({ success: true, recommendations: recommendationsWithLiveRatings });
    } catch (error) {
        next(error);
    }
};

// @desc    Get featured product
// @route   GET /api/products/featured
const getFeatured = async (req, res, next) => {
    try {
        const product = await Product.findOne({ isFeatured: true }).populate('category', 'name').lean();
        const productWithLiveRatings = await withLiveReviewStats(product);
        res.json({ success: true, product: productWithLiveRatings });
    } catch (error) {
        next(error);
    }
};

// @desc    Create product (Admin)
// @route   POST /api/products
const createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({ success: true, product });
    } catch (error) {
        next(error);
    }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, product });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product deleted' });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all brands (for filter)
// @route   GET /api/products/brands
const getBrands = async (req, res, next) => {
    try {
        const brands = await Product.distinct('brand');
        res.json({ success: true, brands });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProducts,
    getProduct,
    getRecommendations,
    getFeatured,
    createProduct,
    updateProduct,
    deleteProduct,
    getBrands,
};
