import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, ChevronDown, Menu, X, Globe } from 'lucide-react'; 
import { useCart } from '../../context/CartContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useProducts } from '../../context/ProductContext';
import { useState, useRef, useEffect } from 'react';
import { useMobile } from '../../hooks/useMobile'; 
import { supabase } from '../../utils/supabaseClient';
import { ADMIN_EMAIL } from '../../utils/constants';
import './Header.css';

const categories = [
  ['cookware', 'Cookware'],
  ['knives', 'Knives'],
  ['plates', 'Plates'],
  ['cups', 'Cups'],
  ['glasses', 'Glasses'],
  ['fancyplastic', 'Fancy Plastic'],
  ['kitchenaccesories', 'Kitchen Accessories'],
  ['decor', 'Decor'],
  ['flaskbottles', 'Flask & Bottles'],
  ['mats', 'Mats'],
  ['tray', 'Tray'],
  ['saltshakers', 'Salt Shakers'],
  ['sugardish', 'Sugardish'],
];

export function Header() {
  const { getTotalItems } = useCart();
  const { currency, setCurrency, availableCurrencies } = useCurrency();
  const { products } = useProducts();
  const navigate = useNavigate();
  const { isMobile } = useMobile(); 

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); 
  const [isAuthorized, setIsAuthorized] = useState(false);

  const categoryRef = useRef(null);
  const profileRef = useRef(null);
  const currencyRef = useRef(null);
  const searchRef = useRef(null);
  const mobileMenuRef = useRef(null); 

  const cartItemCount = getTotalItems();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setIsAuthorized(false);
        return;
      }

      const userEmail = session.user.email;
      if (userEmail === ADMIN_EMAIL) {
        setIsAuthorized(true);
        return;
      }

      const { data: employee } = await supabase
        .from('employees')
        .select('email')
        .eq('email', userEmail)
        .single();
      
      setIsAuthorized(!!employee);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkAuth();
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (searchQuery.length > 1) {
      const filtered = products
        .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, products]);

  const handleOutside = (e) => {
    // Close dropdowns
    if (!categoryRef.current?.contains(e.target)) setIsCategoryOpen(false);
    if (!profileRef.current?.contains(e.target)) setIsProfileOpen(false);
    if (!currencyRef.current?.contains(e.target)) setIsCurrencyOpen(false);
    if (!searchRef.current?.contains(e.target)) setSuggestions([]);
    
    // Close mobile menu if clicked outside and it's open
    if (isMobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(e.target) && e.target.className !== 'mobile-menu-toggle') {
      setIsMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isMobileMenuOpen]); // Added isMobileMenuOpen to dependency array

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
    setSuggestions([]);
    if (isMobileMenuOpen) setIsMobileMenuOpen(false); // Close mobile menu on search
  };

  const handleSuggestionClick = (product) => {
    navigate(`/product/${product.id}`);
    setSearchQuery('');
    setSuggestions([]);
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-row">

          {isMobile && (
            <button
              className="icon-button mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(v => !v)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}

          {/* LOGO */}
          <Link to="/" className="logo">
            <img
              src="/Image/Advenco Logo-1.png"
              alt="Advenco"
              className="logo-image"
            />
          </Link>

          {/* SEARCH (WITH AUTOCOMPLETE) */}
          <div className="search-container" ref={searchRef}>
            <form className="search-form" onSubmit={handleSearch}>
              <Search size={18} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search kitchenware..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
            {suggestions.length > 0 && (
              <div className="search-suggestions">
                {suggestions.map(product => (
                  <div 
                    key={product.id} 
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(product)}
                  >
                    <img src={product.image_url} alt={product.name} className="suggestion-img" />
                    <div className="suggestion-info">
                      <span className="suggestion-name">{product.name}</span>
                      <span className="suggestion-category">{product.category_slug}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CATEGORY */}
          <div className="category-dropdown" ref={categoryRef}>
            <button
              className="category-btn"
              onClick={() => setIsCategoryOpen(v => !v)}
              aria-haspopup="true"
              aria-expanded={isCategoryOpen}
            >
              Categories <ChevronDown size={16} />
            </button>

            {isCategoryOpen && (
              <div className="category-menu">
                {categories.map(([slug, label]) => (
                  <Link
                    key={slug}
                    to={`/category/${slug}`}
                    className="category-item"
                    onClick={() => setIsCategoryOpen(false)}
                  >
                    {label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* ICONS (SAME HEIGHT) */}
          <div className="icon-group">
            {/* Currency Selector */}
            <div className="currency-dropdown" ref={currencyRef}>
              <button
                className="icon-button"
                onClick={() => setIsCurrencyOpen(v => !v)}
                aria-haspopup="true"
                aria-expanded={isCurrencyOpen}
                title="Change Currency"
              >
                <Globe size={20} />
                <span className="currency-label">{currency}</span>
              </button>

              {isCurrencyOpen && (
                <div className="currency-menu">
                  {availableCurrencies.map(curr => (
                    <button
                      key={curr}
                      className={`currency-item ${currency === curr ? 'active' : ''}`}
                      onClick={() => {
                        setCurrency(curr);
                        setIsCurrencyOpen(false);
                      }}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="profile-dropdown" ref={profileRef}>
              <button
                className="icon-button"
                onClick={() => setIsProfileOpen(v => !v)}
                aria-haspopup="true"
                aria-expanded={isProfileOpen}
              >
                <img 
                  src="Image/profile.png" 
                  alt="Profile" 
                  className="profile-icon-img" 
                  loading="eager"
                  decoding="sync"
                />
              </button>

              {isAuthorized && (
                <div className="profile-menu">
                  <Link to="/profile" className="profile-item" onClick={() => setIsProfileOpen(false)}>My Profile</Link>
                  <Link to="/login" className="profile-item" onClick={() => setIsProfileOpen(false)}>Login</Link>
                  <Link to="/register" className="profile-item" onClick={() => setIsProfileOpen(false)}>Register</Link>
                  <Link to="/admin/add-product" className="profile-item admin-link" onClick={() => setIsProfileOpen(false)}>
                    Admin Panel
                  </Link>
                </div>
              )}
              {!isAuthorized && (
                <div className="profile-menu">
                  <Link to="/profile" className="profile-item" onClick={() => setIsProfileOpen(false)}>My Profile</Link>
                  <Link to="/login" className="profile-item" onClick={() => setIsProfileOpen(false)}>Login</Link>
                  <Link to="/register" className="profile-item" onClick={() => setIsProfileOpen(false)}>Register</Link>
                </div>
              )}
            </div>
            

            <Link to="/cart" className="icon-button cart-button">
              <ShoppingCart size={20} />
              {cartItemCount > 0 && (
                <span className="cart-badge">{cartItemCount}</span>
              )}
            </Link>
          </div>

        </div>
      </div>

      {isMobile && isMobileMenuOpen && (
        <div className="mobile-menu-overlay" ref={mobileMenuRef}>
          <div className="mobile-menu">
            {/* Categories */}
            <div className="mobile-menu-section">
              <h3 className="mobile-menu-title">Categories</h3>
              {categories.map(([slug, label]) => (
                <Link
                  key={slug}
                  to={`/category/${slug}`}
                  className="mobile-menu-item"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </div>

            {/* Profile/Auth Links */}
            <div className="mobile-menu-section">
              <h3 className="mobile-menu-title">Account</h3>
              <Link to="/login" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
              <Link to="/register" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Register</Link>
              {isAuthorized && (
                <Link to="/admin/add-product" className="mobile-menu-item admin-link" onClick={() => setIsMobileMenuOpen(false)}>
                  Admin Panel
                </Link>
              )}
            </div>

            {/* Other static links */}
            <div className="mobile-menu-section">
              <h3 className="mobile-menu-title">Information</h3>
              <Link to="/care-tips" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Care Tips</Link>
              <Link to="/shipping" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Shipping</Link>
              <Link to="/returns" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Returns</Link>
              <Link to="/warranty" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Warranty</Link>
              <Link to="/faq" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>FAQ</Link>
              <Link to="/offers" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Offers</Link>
              <Link to="/season-bundling" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Season Bundling</Link>
              <Link to="/loyalty" className="mobile-menu-item" onClick={() => setIsMobileMenuOpen(false)}>Loyalty Program</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
