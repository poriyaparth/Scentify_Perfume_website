import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts, getBrands } from '../api';
import ProductCard from '../components/ProductCard';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import './Products.css';

export default function Products() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [brands, setBrands] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    const [filters, setFilters] = useState({
        search: searchParams.get('search') || '',
        gender: searchParams.get('gender') || '',
        fragranceType: searchParams.get('fragranceType') || '',
        brand: searchParams.get('brand') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || '',
        sort: searchParams.get('sort') || 'newest',
        page: searchParams.get('page') || 1,
    });

    useEffect(() => {
        getBrands().then((res) => setBrands(res.data.brands)).catch(() => { });
    }, []);

    useEffect(() => {
        setLoading(true);
        const params = {};
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params[key] = value;
        });
        getProducts(params)
            .then((res) => {
                setProducts(res.data.products);
                setPagination(res.data.pagination);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [filters]);

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    };

    const clearFilters = () => {
        setFilters({ search: '', gender: '', fragranceType: '', brand: '', minPrice: '', maxPrice: '', sort: 'newest', page: 1 });
        setSearchParams({});
    };

    return (
        <div className="products-page page-wrapper">
            <div className="container">
                <div className="products-header">
                    <h1 className="section-title">Our Collection</h1>

                    {/* Search Bar */}
                    <div className="search-bar">
                        <FiSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search perfumes..."
                            className="form-control"
                            value={filters.search}
                            onChange={(e) => handleFilterChange('search', e.target.value)}
                            id="search-input"
                        />
                        <button className="filter-toggle btn btn-secondary btn-sm" onClick={() => setShowFilters(!showFilters)}>
                            <FiFilter /> Filters
                        </button>
                    </div>
                </div>

                <div className="products-layout">
                    {/* Sidebar Filters */}
                    <aside className={`filters-sidebar ${showFilters ? 'open' : ''}`}>
                        <div className="filters-header">
                            <h3>Filters</h3>
                            <button className="btn btn-sm" onClick={clearFilters}>Clear All</button>
                            <button className="filter-close" onClick={() => setShowFilters(false)}><FiX /></button>
                        </div>

                        {/* Gender */}
                        <div className="filter-group">
                            <h4>Gender</h4>
                            {['Men', 'Women', 'Unisex'].map((g) => (
                                <label key={g} className="filter-option">
                                    <input
                                        type="radio"
                                        name="gender"
                                        checked={filters.gender === g}
                                        onChange={() => handleFilterChange('gender', filters.gender === g ? '' : g)}
                                    />
                                    <span>{g}</span>
                                </label>
                            ))}
                        </div>

                        {/* Fragrance Type */}
                        <div className="filter-group">
                            <h4>Fragrance</h4>
                            {['Woody', 'Fresh', 'Floral', 'Oriental'].map((f) => (
                                <label key={f} className="filter-option">
                                    <input
                                        type="radio"
                                        name="fragrance"
                                        checked={filters.fragranceType === f}
                                        onChange={() => handleFilterChange('fragranceType', filters.fragranceType === f ? '' : f)}
                                    />
                                    <span>{f}</span>
                                </label>
                            ))}
                        </div>

                        {/* Brand */}
                        <div className="filter-group">
                            <h4>Brand</h4>
                            {brands.map((b) => (
                                <label key={b} className="filter-option">
                                    <input
                                        type="radio"
                                        name="brand"
                                        checked={filters.brand === b}
                                        onChange={() => handleFilterChange('brand', filters.brand === b ? '' : b)}
                                    />
                                    <span>{b}</span>
                                </label>
                            ))}
                        </div>

                        {/* Price Range */}
                        <div className="filter-group">
                            <h4>Price Range</h4>
                            <div className="price-inputs">
                                <input
                                    type="number"
                                    placeholder="Min"
                                    className="form-control"
                                    value={filters.minPrice}
                                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                />
                                <span>—</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    className="form-control"
                                    value={filters.maxPrice}
                                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                />
                            </div>
                        </div>
                    </aside>

                    {/* Product Grid */}
                    <main className="products-main">
                        <div className="sort-bar">
                            <span className="results-count">{pagination.total || 0} products</span>
                            <select
                                className="form-control sort-select"
                                value={filters.sort}
                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                                id="sort-select"
                            >
                                <option value="newest">Newest</option>
                                <option value="price_asc">Price: Low → High</option>
                                <option value="price_desc">Price: High → Low</option>
                                <option value="rating">Top Rated</option>
                            </select>
                        </div>

                        {loading ? (
                            <div className="spinner-wrapper"><div className="spinner"></div></div>
                        ) : products.length === 0 ? (
                            <div className="empty-state">
                                <h3>No perfumes found</h3>
                                <p>Try adjusting your filters or search query.</p>
                            </div>
                        ) : (
                            <>
                                <div className="products-grid">
                                    {products.map((p) => (
                                        <ProductCard key={p._id} product={p} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.pages > 1 && (
                                    <div className="pagination">
                                        {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                                            <button
                                                key={p}
                                                className={`page-btn ${p === pagination.page ? 'active' : ''}`}
                                                onClick={() => setFilters((prev) => ({ ...prev, page: p }))}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}
