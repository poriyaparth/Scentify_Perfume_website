const Review = require('../models/Review');

const normalizeProduct = (product) => {
    if (!product) return product;
    return typeof product.toObject === 'function' ? product.toObject() : { ...product };
};

const buildReviewStatsMap = async (productIds = []) => {
    const uniqueIds = [...new Set(productIds.filter(Boolean).map((id) => id.toString()))];

    if (uniqueIds.length === 0) {
        return new Map();
    }

    const stats = await Review.aggregate([
        { $match: { product: { $in: uniqueIds.map((id) => Review.db.base.Types.ObjectId.createFromHexString(id)) } } },
        {
            $group: {
                _id: '$product',
                avgRating: { $avg: '$rating' },
                numReviews: { $sum: 1 },
            },
        },
    ]);

    return new Map(stats.map((stat) => [
        stat._id.toString(),
        {
            ratings: Math.round(stat.avgRating * 10) / 10,
            numReviews: stat.numReviews,
        },
    ]));
};

const withLiveReviewStats = async (products) => {
    const isArrayInput = Array.isArray(products);
    const list = (isArrayInput ? products : [products]).filter(Boolean);

    if (list.length === 0) {
        return isArrayInput ? [] : null;
    }

    const statsMap = await buildReviewStatsMap(list.map((product) => product._id));

    const enriched = list.map((product) => {
        const normalizedProduct = normalizeProduct(product);
        const stats = statsMap.get(normalizedProduct._id.toString()) || { ratings: 0, numReviews: 0 };

        return {
            ...normalizedProduct,
            ratings: stats.ratings,
            numReviews: stats.numReviews,
        };
    });

    return isArrayInput ? enriched : enriched[0];
};

module.exports = { withLiveReviewStats };
