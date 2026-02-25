import { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { ADMIN_EMAIL } from '../../utils/constants';
import './AdminGuard.css';

export function AdminGuard({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Check existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'SIGNED_IN' && session) {
        setError('');
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Preliminary check
    if (email !== ADMIN_EMAIL) {
      setError('❌ Access Denied: Only the admin can log in here.');
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      setError(error.message);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return <div className="admin-guard-loading">Verifying access...</div>;
  }

  // If no session OR the logged in user is NOT the admin
  if (!session || session.user.email !== ADMIN_EMAIL) {
    return (
      <div className="admin-guard-container">
        <div className="admin-login-box">
          <h2>🔒 Admin Access</h2>
          <p className="subtitle">Sign in to manage products</p>
          
          {session && session.user.email !== ADMIN_EMAIL && (
            <div className="error-message">
              ❌ Access Denied: Your account ({session.user.email}) does not have admin privileges.
              <button onClick={handleLogout} className="text-btn">Switch Account</button>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
          
          {!session && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="admin@yourcompany.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          )}

          {session && session.user.email !== ADMIN_EMAIL && (
            <div style={{ marginTop: '1rem' }}>
              <button onClick={() => navigate('/')} className="back-btn">Back to Shop</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // User is logged in AND is admin - show admin panel with logout option
  return (
    <div style={{ position: 'relative' }}>
      <button 
        onClick={handleLogout} 
        className="logout-floating-btn"
        style={{
          position: 'fixed',
          top: '90px',
          right: '20px',
          background: '#e74c3c',
          color: 'white',
          border: 'none',
          padding: '0.5rem 1rem',
          borderRadius: '6px',
          cursor: 'pointer',
          zIndex: 1000,
          fontWeight: 600
        }}
      >
        Logout
      </button>
      {children}
    </div>
  );
}