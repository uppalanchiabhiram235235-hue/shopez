import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import { ChevronLeft, ChevronRight, SlidersHorizontal, Image } from 'lucide-react';

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);

  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [bannersLoading, setBannersLoading] = useState(false);

  // Fetch Banners
  useEffect(() => {
    const fetchBanners = async () => {
      setBannersLoading(true);
      try {
        const res = await api.get('/admin/banners/public');
        // Filter active banners
        const activeBanners = (res.data.data || []).filter(b => b.isActive !== false);
        setBanners(activeBanners);
      } catch (err) {
        console.error('Error fetching banners:', err);
      } finally {
        setBannersLoading(false);
      }
    };
    fetchBanners();
  }, []);

  // Banner Carousel rotation
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  // Fetch Categories
  useEffect(() => {
    const fetchCategories = async () => {
      setCategoriesLoading(true);
      try {
        const res = await api.get('/products/categories');
        setCategories(res.data.data || []);
      } catch (err) {
        console.error('Error fetching categories:', err);
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, []);

  // Fetch Products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 8,
        sortBy,
        sortOrder
      };
      if (search) params.search = search;
      if (category) params.category = category;

      const res = await api.get('/products', { params });
      setProducts(res.data.data || []);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, search, category]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Reset page to 1 when filters or sort change
  useEffect(() => {
    setPage(1);
  }, [search, category, sortBy, sortOrder]);

  const handleCategorySelect = (catName) => {
    const newParams = new URLSearchParams(searchParams);
    if (category === catName) {
      newParams.delete('category');
    } else {
      newParams.set('category', catName);
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (e) => {
    const value = e.target.value;
    if (value === 'price-asc') {
      setSortBy('price');
      setSortOrder('asc');
    } else if (value === 'price-desc') {
      setSortBy('price');
      setSortOrder('desc');
    } else if (value === 'discount-desc') {
      setSortBy('discount');
      setSortOrder('desc');
    } else if (value === 'name-asc') {
      setSortBy('name');
      setSortOrder('asc');
    } else {
      setSortBy('createdAt');
      setSortOrder('desc');
    }
  };

  return (
    <div className="container" style={{ padding: '30px 20px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
      
      {/* Promotional Banner Carousel */}
      {!bannersLoading && (
        <div className="glass-card" style={{
          width: '100%',
          height: '320px',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)'
        }}>
          {banners.length > 0 ? (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <img
                src={banners[activeBannerIdx].imageUrl}
                alt={banners[activeBannerIdx].title || 'ShopEZ Promotion'}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: 'brightness(0.55)'
                }}
              />
              <div style={{
                position: 'absolute',
                bottom: '40px',
                left: '40px',
                textAlign: 'left',
                zIndex: 2,
                maxWidth: '600px'
              }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                  {banners[activeBannerIdx].title || 'Exclusive Offers'}
                </h1>
                {banners[activeBannerIdx].link && (
                  <a
                    href={banners[activeBannerIdx].link}
                    className="btn btn-primary"
                    style={{ padding: '8px 20px', fontSize: '0.9rem' }}
                  >
                    View Promotion
                  </a>
                )}
              </div>
              
              {/* Carousel Indicators */}
              {banners.length > 1 && (
                <div style={{
                  position: 'absolute',
                  bottom: '20px',
                  right: '20px',
                  display: 'flex',
                  gap: '8px',
                  zIndex: 10
                }}>
                  {banners.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveBannerIdx(idx)}
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: idx === activeBannerIdx ? 'var(--primary)' : 'rgba(255, 255, 255, 0.3)',
                        transition: 'background 0.3s'
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Premium Fallback/Default Banner */
            <div style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #e0e7ff 0%, #fae8ff 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}>
              <div style={{ textAlign: 'center', maxWidth: '600px', padding: '0 20px', zIndex: 2 }}>
                <h1 style={{ fontSize: '2.8rem', marginBottom: '15px', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 800 }}>
                  Discover ShopEZ Premium
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '25px', fontSize: '1.1rem' }}>
                  Uncover state-of-the-art designs, hand-crafted interfaces, and smooth ordering workflows today.
                </p>
                <button className="btn btn-primary" style={{ animation: 'pulse 2s infinite' }}>
                  Explore Catalog
                </button>
              </div>
              <div style={{
                position: 'absolute',
                top: 0, right: 0, bottom: 0, left: 0,
                opacity: 0.15,
                background: 'radial-gradient(circle, var(--secondary) 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }} />
            </div>
          )}
        </div>
      )}

      {/* Category Selection Filter List */}
      {!categoriesLoading && categories.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 500 }}>Browse by Category</h3>
          <div style={{
            display: 'flex',
            gap: '12px',
            overflowX: 'auto',
            paddingBottom: '10px',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            {categories.map((catItem) => {
              const catName = typeof catItem === 'string' ? catItem : catItem.name;
              const isSelected = category === catName;
              return (
                <button
                  key={catName}
                  onClick={() => handleCategorySelect(catName)}
                  className="btn"
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-full)',
                    background: isSelected ? 'var(--accent-gradient)' : 'var(--bg-secondary)',
                    border: '1px solid',
                    borderColor: isSelected ? 'transparent' : 'var(--border-color)',
                    color: isSelected ? 'white' : 'var(--text-primary)',
                    fontSize: '0.85rem'
                  }}
                >
                  {catName}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Controls Bar: Search feedback & Sorting */}
      <div className="glass-card" style={{
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px',
        borderRadius: 'var(--radius-md)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SlidersHorizontal size={18} color="var(--primary)" />
          <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>
            {search ? `Search results for "${search}"` : category ? `Filtered by ${category}` : 'All Products'}
            {products.length > 0 && ` (${products.length} found)`}
          </span>
        </div>

        <div>
          <select
            onChange={handleSortChange}
            className="form-input"
            style={{
              padding: '6px 12px',
              fontSize: '0.85rem',
              width: '180px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)'
            }}
          >
            <option value="newest">Sort by: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount-desc">Discount: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : products.length > 0 ? (
        <div className="grid-responsive">
          {products.map((prod) => (
            <ProductCard key={prod._id} product={prod} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass-card" style={{
          padding: '60px 20px',
          textAlign: 'center',
          borderRadius: 'var(--radius-md)'
        }}>
          <h3 style={{ marginBottom: '10px' }}>No Products Found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
            We couldn't find any items matching your search/filter parameters.
          </p>
          <button
            onClick={() => setSearchParams({})}
            className="btn btn-outline"
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '15px',
          marginTop: '20px'
        }}>
          <button
            disabled={page === 1}
            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center' }}
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Page <strong style={{ color: 'var(--text-primary)' }}>{page}</strong> of {totalPages}
          </span>
          
          <button
            disabled={page === totalPages}
            onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center' }}
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
