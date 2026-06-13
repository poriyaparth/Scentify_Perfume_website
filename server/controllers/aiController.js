const Product = require('../models/Product');
const { getRecommendations } = require('../services/geminiService');
const { withLiveReviewStats } = require('../utils/reviewStats');

/**
 * Generate a rich, unique AI reason for a product based on its real attributes.
 */
function generateSmartReason(product, preferences) {
    const { mood, occasion, season } = preferences;
    const notes = (product.notes || []).slice(0, 3).join(', ');
    const topMood = (product.moodTags || [])[0] || mood?.toLowerCase();

    const templates = [
        `With its ${notes} notes, ${product.name} delivers a ${topMood} presence — perfect when you want to feel ${mood?.toLowerCase()} at ${occasion?.toLowerCase()} events.`,
        `${product.name} by ${product.brand} combines ${notes} into a ${product.fragranceType.toLowerCase()} masterpiece. Ideal for your ${season?.toLowerCase()} ${occasion?.toLowerCase()} plans.`,
        `Looking for ${mood?.toLowerCase()} energy? ${product.name}'s blend of ${notes} creates an irresistible aura designed for ${occasion?.toLowerCase()} moments.`,
        `${product.brand}'s ${product.name} is a top-rated ${product.fragranceType.toLowerCase()} scent with ${notes} — a sophisticated pick for your ${mood?.toLowerCase()} vibe this ${season?.toLowerCase()}.`,
        `The ${notes} in ${product.name} make it a standout choice. This ${product.fragranceType.toLowerCase()} gem pairs beautifully with your ${mood?.toLowerCase()}, ${occasion?.toLowerCase()} style.`,
    ];

    const hash = product._id.toString().split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return templates[hash % templates.length];
}

// @desc    Get AI-powered perfume recommendations
// @route   POST /api/ai/recommend
const recommend = async (req, res, next) => {
    try {
        const { gender, ageGroup, occasion, mood, season, budget, fragranceType } = req.body;

        if (!gender || !occasion || !mood || !season || !budget) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields (gender, occasion, mood, season, budget)',
            });
        }

        // Fetch all products from DB
        const allProducts = await Product.find({ stock: { $gt: 0 } })
            .populate('category', 'name')
            .lean();
        const allProductsWithLiveRatings = await withLiveReviewStats(allProducts);

        // --- Try Gemini AI first ---
        console.log('🔍 Sending catalog to Gemini...');
        const aiPicks = await getRecommendations(
            { gender, ageGroup, occasion, mood, season, budget, fragranceType },
            allProductsWithLiveRatings
        );

        let recommendedProducts = [];

        if (aiPicks && aiPicks.length > 0) {
            console.log('✅ Gemini returned picks:', aiPicks.map(p => p.id));
            const pickedIds = aiPicks.map((p) => p.id);
            const products = await Product.find({ _id: { $in: pickedIds } })
                .populate('category', 'name')
                .lean();
            const productsWithLiveRatings = await withLiveReviewStats(products);

            recommendedProducts = aiPicks
                .map((pick) => {
                    const product = productsWithLiveRatings.find((p) => p._id.toString() === pick.id);
                    if (product) return { ...product, aiReason: pick.reason };
                    return null;
                })
                .filter(Boolean);
        }

        // --- Smart Fallback: ACCURATE results only ---
        if (recommendedProducts.length === 0) {
            console.log('⚠️ Gemini unavailable — using smart fallback');

            // Build budget filter
            const priceFilter = {};
            switch (budget) {
                case 'Under 2000': priceFilter.$or = [{ discountPrice: { $gt: 0, $lt: 2000 } }, { discountPrice: { $in: [0, null] }, price: { $lt: 2000 } }]; break;
                case '2000-4000': priceFilter.$or = [{ discountPrice: { $gte: 2000, $lte: 4000 } }, { discountPrice: { $in: [0, null] }, price: { $gte: 2000, $lte: 4000 } }]; break;
                case '4000-7000': priceFilter.$or = [{ discountPrice: { $gte: 4000, $lte: 7000 } }, { discountPrice: { $in: [0, null] }, price: { $gte: 4000, $lte: 7000 } }]; break;
                case 'Above 7000': priceFilter.$or = [{ discountPrice: { $gt: 7000 } }, { discountPrice: { $in: [0, null] }, price: { $gt: 7000 } }]; break;
            }

            const genderFilter = { gender: { $in: [gender, 'Unisex'] } };
            const seasonFilter = season ? { seasonTags: { $in: [season.toLowerCase(), 'all-season'] } } : {};

            // STRICT fragrance type filter — never mix types if user specified one
            const fragranceFilter = fragranceType ? { fragranceType } : {};

            // Score-based matching: query with fragrance type lock, then sort by relevance
            const strictQuery = {
                ...genderFilter,
                ...fragranceFilter,
                ...seasonFilter,
            };

            // Find products matching core criteria (fragrance type is ALWAYS respected)
            let products = await Product.find(strictQuery)
                .populate('category', 'name')
                .sort({ ratings: -1 })
                .lean();
            products = await withLiveReviewStats(products);

            // HARD FILTER: Remove products outside budget range
            const filteredProducts = products.filter((p) => {
                const effectivePrice = (p.discountPrice > 0 && p.discountPrice < p.price) ? p.discountPrice : p.price;
                switch (budget) {
                    case 'Under 2000': return effectivePrice < 2000;
                    case '2000-4000': return effectivePrice >= 2000 && effectivePrice <= 4000;
                    case '4000-7000': return effectivePrice >= 4000 && effectivePrice <= 7000;
                    case 'Above 7000': return effectivePrice > 7000;
                    default: return true;
                }
            });

            // Score remaining products by how well they match mood, occasion, season
            const scoredProducts = filteredProducts.map((p) => {
                let score = 0;

                // Mood match (high weight)
                if (p.moodTags && p.moodTags.some(t => t.toLowerCase() === mood.toLowerCase())) score += 30;

                // Occasion match
                const occasionKeywords = occasion.toLowerCase().replace(/\s+/g, '-').split('-');
                if (p.occasionTags && p.occasionTags.some(t => occasionKeywords.some(k => t.includes(k)))) score += 25;

                // Season match
                if (p.seasonTags && p.seasonTags.some(t => t === season.toLowerCase() || t === 'all-season')) score += 20;

                // Rating bonus
                score += (p.ratings || 0) * 2;

                return { ...p, _score: score };
            });

            // Sort by score (best matches first) and take top 5
            scoredProducts.sort((a, b) => b._score - a._score);
            const topProducts = scoredProducts.slice(0, 5);

            recommendedProducts = topProducts.map((p) => {
                const { _score, ...product } = p;
                return {
                    ...product,
                    aiReason: generateSmartReason(product, { mood, occasion, season }),
                };
            });
        }

        res.json({
            success: true,
            recommendations: recommendedProducts,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Chat with Kira AI
// @route   POST /api/ai/chat
const chat = async (req, res, next) => {
    try {
        const { message, history } = req.body;
        if (!message) {
            return res.status(400).json({ success: false, message: 'Message is required' });
        }
        const { chatWithKira } = require('../services/geminiService');
        const reply = await chatWithKira(history, message);
        res.json({ success: true, reply });
    } catch (error) {
        next(error);
    }
};

module.exports = { recommend, chat };
