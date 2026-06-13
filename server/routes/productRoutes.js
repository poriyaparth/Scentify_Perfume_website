const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const {
    getProducts,
    getProduct,
    getRecommendations,
    getFeatured,
    createProduct,
    updateProduct,
    deleteProduct,
    getBrands,
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/featured', getFeatured);
router.get('/brands', getBrands);
router.get('/:id', getProduct);
router.get('/:id/recommendations', getRecommendations);

// Admin
router.post('/', protect, admin, createProduct);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;
