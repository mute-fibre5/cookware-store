import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Search, ChevronDown, Menu, X } from 'lucide-react'; // Added Menu, X
import { useCart } from '../../context/CartContext';
import { useState, useRef, useEffect } from 'react';
import { useMobile } from '../../hooks/useMobile'; // Added useMobile hook
import './Header.css';

export function Header() {
  const { getTotalItems } = useCart();
  const navigate = useNavigate();
  const { isMobile } = useMobile(); // Use the hook

  const [searchQuery, setSearchQuery] = useState('');
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // New state for mobile menu

  const categoryRef = useRef(null);
  const profileRef = useRef(null);
  const mobileMenuRef = useRef(null); // Ref for mobile menu (for outside click)

  const cartItemCount = getTotalItems();

  const categories = [
    ['cookware', 'Cookware'],
    ['knives', 'Knives'],
    ['plates', 'Plates'],
    ['cups', 'Cups'],
    ['glasses', 'Glasses'],
    ['fancyplastic', 'Fancy Plastic'],
    ['kitchenaccesories', 'Accessories'],
    ['decor', 'Decor'],
    ['flaskbottles', 'Flasks & Bottles'],
  ];

  useEffect(() => {
    const handleOutside = (e) => {
      // Close category and profile dropdowns
      if (
        !categoryRef.current?.contains(e.target) &&
        !profileRef.current?.contains(e.target)
      ) {
        setIsCategoryOpen(false);
        setIsProfileOpen(false);
      }
      // Close mobile menu if clicked outside and it's open
      if (isMobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(e.target) && e.target.className !== 'mobile-menu-toggle') {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isMobileMenuOpen]); // Added isMobileMenuOpen to dependency array

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
    if (isMobileMenuOpen) setIsMobileMenuOpen(false); // Close mobile menu on search
  };

  // TODO: Replace with actual isAdmin check from AuthContext
  // This `isAdmin` mock is temporary for demonstrating conditional rendering
  // and should be integrated with your authentication system.
  // If you have a global auth context, you would typically get `isAdmin` like:
  // const { user, isAdmin } = useAuth();
  const isAdmin = true; // Placeholder for isAdmin check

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

          {/* SEARCH (NO WRAPPER) */}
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

              {isProfileOpen && (
                <div className="profile-menu">
                  <Link to="/login" className="profile-item" onClick={() => setIsProfileOpen(false)}>Login</Link>
                  <Link to="/register" className="profile-item" onClick={() => setIsProfileOpen(false)}>Register</Link>
                  {isAdmin && (
                    <Link to="/admin/add-product" className="profile-item admin-link" onClick={() => setIsProfileOpen(false)}>
                      Admin Panel
                    </Link>
                  )}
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
              {/* Conditional Admin Panel link - to be implemented with actual auth state */}
              {isAdmin && (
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
