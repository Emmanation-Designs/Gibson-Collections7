
import React, { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { supabase } from '../lib/supabase';
import { Product, CATEGORIES, CATEGORY_IMAGES } from '../types';
import { useStore } from '../store/useStore';
import { Loader2, AlertCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const extractErrorMessage = (err: any): string => {
  if (!err) return 'An unknown error occurred.';
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;
  if (typeof err === 'object') {
    if (err.message) return err.message;
    if (err.error_description) return err.error_description;
    if (err.details) return err.details;
    if (err.hint) return err.hint;
    if (err.error && typeof err.error === 'object' && err.error.message) return err.error.message;
    try {
      const json = JSON.stringify(err);
      if (json !== '{}' && !json.includes('[object Object]')) {
        return `Error details: ${json}`;
      }
    } catch (e) { /* ignore */ }
  }
  return 'An unexpected error occurred. Please check your connection.';
};

export const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null); // State for Modal
  const { searchQuery } = useStore();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(decodeURIComponent(categoryParam));
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: supabaseError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (supabaseError) {
        throw supabaseError;
      }

      setProducts(data || []);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      const msg = extractErrorMessage(err);
      if (msg === 'Failed to fetch') {
        setError('Network error: Could not connect to Supabase. Please check your internet connection.');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryImage = CATEGORY_IMAGES[selectedCategory];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="bg-red-50 p-4 rounded-full mb-4">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Connection Error</h3>
        <p className="text-gray-600 mb-6 max-w-md text-sm break-words">{error}</p>
        <button 
          onClick={fetchProducts}
          className="bg-primary text-white px-6 py-2.5 rounded-lg hover:bg-blue-800 transition flex items-center gap-2 shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
        />
      )}

      {/* Hero / Banner Section */}
      {!searchQuery && (
        <>
          {/* Case 1: All Categories (Default Hero) */}
          {selectedCategory === 'All' && (
            <div className="relative rounded-3xl overflow-hidden bg-primary text-white shadow-xl">
              {/* Background Elements */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-600 z-0"></div>
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

              <div className="relative z-10 px-6 py-12 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10">
                <div className="text-center md:text-left max-w-xl flex-1 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-semibold tracking-wide uppercase">
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                    Premium Baby Care
                  </div>
                  
                  <h2 className="text-4xl md:text-6xl font-bold leading-tight">
                    Only the Best for <br className="hidden md:block" />
                    <span className="text-blue-200">Your Little One</span>
                  </h2>
                  
                  <p className="text-blue-100/90 text-lg md:text-xl leading-relaxed max-w-md mx-auto md:mx-0">
                    Discover premium baby essentials, from comfy clothing to safety gear, designed with love.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-2">
                    <button 
                      onClick={() => setSelectedCategory('Diapering & Daily Care')}
                      className="bg-white text-primary px-8 py-4 rounded-full font-bold hover:bg-blue-50 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2"
                    >
                      Shop Essentials <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Hero Image Container */}
                <div className="w-full md:w-1/2 flex justify-center md:justify-end relative">
                   {/* Glow behind image */}
                   <div className="absolute inset-0 bg-gradient-to-t from-blue-600/50 to-transparent blur-2xl rounded-full transform scale-75 md:translate-y-10"></div>
                   
                   <img 
                     src="/hero.png" 
                     alt="Baby Collection" 
                     className="relative z-10 max-h-72 md:max-h-[450px] w-auto object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-700 ease-out" 
                   />
                </div>
              </div>
            </div>
          )}

          {/* Case 2: Specific Category Banner */}
          {categoryImage && (
            <div className="relative w-full h-48 md:h-[400px] rounded-2xl overflow-hidden shadow-lg group">
              <img 
                src={categoryImage} 
                alt={selectedCategory} 
                className="w-full h-full object-cover transition duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <h2 className="text-3xl md:text-5xl font-bold text-white text-center shadow-sm drop-shadow-md px-4 transform transition duration-500 group-hover:-translate-y-2">
                  {selectedCategory}
                </h2>
              </div>
            </div>
          )}
        </>
      )}

      {/* Category Chips */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar py-2 sticky top-[130px] md:top-20 z-30 bg-surface/95 backdrop-blur-sm">
        <button
          onClick={() => setSelectedCategory('All')}
          className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition ${
            selectedCategory === 'All' 
              ? 'bg-primary text-white shadow-md' 
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          All Items
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition ${
              selectedCategory === cat 
                ? 'bg-primary text-white shadow-md' 
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <>
          {selectedCategory === 'All' && !searchQuery ? (
             <div className="space-y-10">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
                  {filteredProducts.map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onDelete={handleDeleteProduct}
                      onClick={setSelectedProduct}
                    />
                  ))}
                </div>
                {filteredProducts.length === 0 && (
                  <div className="text-center py-10 text-gray-500">
                    No products found.
                  </div>
                )}
             </div>
          ) : (
            <div className="space-y-4">
               {/* Title already in banner for specific categories, but good to keep if 'Others' or if no banner matches */}
               {!categoryImage && selectedCategory !== 'All' && (
                  <h2 className="text-xl font-bold text-gray-800">{selectedCategory}</h2>
               )}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      onDelete={handleDeleteProduct}
                      onClick={setSelectedProduct}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-10 text-gray-500">
                    {products.length === 0 ? "No products found in database." : `No products found in ${selectedCategory}.`}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
