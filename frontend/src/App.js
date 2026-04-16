import React, { useEffect, useState } from 'react';
import { authAPI, categoryAPI, adminAPI } from './api';
import AdminDashboard from './components/AdminDashboard';
import CategoryGrid from './components/CategoryGrid';
import CategoryManager from './components/CategoryManager';
import ImageGallery from './components/ImageGallery';
import ImageManager from './components/ImageManager';
import LoginModal from './components/LoginModal';
import ProfilePage from './components/ProfilePage';
import Toast from './components/Toast';

const adminNav = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'categories', label: 'Categories' },
  { key: 'images', label: 'Images' },
  { key: 'profile', label: 'Profile' },
];

function App() {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [adminView, setAdminView] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const auth = sessionStorage.getItem('adminAuth');
    if (auth) {
      setIsAdmin(true);
      setAdminView('dashboard');
      loadAdminProfile();
      loadAdminStats();
    }
    loadCategories();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3000);
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryAPI.getAll();
      setCategories(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Unable to load categories.');
      showToast('Could not fetch categories from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadAdminProfile = async () => {
    try {
      const response = await adminAPI.getProfile();
      setAdminProfile(response.data);
    } catch (err) {
      console.error(err);
      setAdminProfile(null);
      setIsAdmin(false);
      setAdminView('dashboard');
      sessionStorage.removeItem('adminAuth');
      showToast('Admin session expired. Please login again.', 'error');
    }
  };

  const loadAdminStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setAdminStats(response.data);
    } catch (err) {
      console.error(err);
      setAdminStats(null);
      showToast('Unable to load dashboard stats.', 'error');
    }
  };

  const handleLogin = async (username, password) => {
    try {
      const response = await authAPI.login(username, password);
      const token = response.data.token;
      sessionStorage.setItem('adminAuth', token);
      setIsAdmin(true);
      setLoginModalOpen(false);
      await loadAdminProfile();
      await loadAdminStats();
      setAdminView('dashboard');
      showToast('Welcome back, admin!', 'success');
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.error || 'Invalid login credentials', 'error');
      throw error;
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    setIsAdmin(false);
    setAdminProfile(null);
    setAdminStats(null);
    setAdminView('dashboard');
    setSelectedCategory(null);
    showToast('Logged out successfully', 'success');
  };

  const handleRefreshCategories = async () => {
    await loadCategories();
    if (isAdmin) {
      await loadAdminStats();
    }
  };

  const handleUpdateProfile = async () => {
    await loadAdminProfile();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-[32px] border border-slate-200 bg-white/95 p-10 text-center shadow-soft sm:p-14">
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">Pasha Engineering Works</h1>
          <div className="mt-8 flex justify-center">
            {!isAdmin ? (
              <button onClick={() => setLoginModalOpen(true)} className="rounded-3xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
                Admin login
              </button>
            ) : (
              <button onClick={handleLogout} className="rounded-3xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
                Logout
              </button>
            )}
          </div>
        </header>

        {isAdmin ? (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
              <div className="mb-8 flex items-center gap-4">
                <div className="h-16 w-16 overflow-hidden rounded-3xl bg-slate-200">
                  {adminProfile?.photo_url ? (
                    <img src={adminProfile.photo_url.startsWith('http') ? adminProfile.photo_url : `${process.env.REACT_APP_API_URL?.replace(/\/api$/, '') || 'http://localhost:5000'}${adminProfile.photo_url}`} alt="Admin avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl text-slate-500">👤</div>
                  )}
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-slate-400">Admin</p>
                  <p className="text-lg font-semibold text-slate-900">{adminProfile?.name || adminProfile?.username || 'Administrator'}</p>
                </div>
              </div>
              <nav className="space-y-2">
                {adminNav.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setAdminView(item.key)}
                    className={`flex w-full items-center justify-between rounded-3xl px-4 py-4 text-left text-sm font-semibold transition ${adminView === item.key ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </aside>

            <section className="space-y-6">
              <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Admin dashboard</p>
                    <h2 className="mt-2 text-3xl font-semibold text-slate-900">{adminNav.find((item) => item.key === adminView)?.label}</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                    <span>Categories: {categories.length}</span>
                    <span className="hidden sm:inline">•</span>
                    <span>Images: {adminStats?.totalImages ?? '—'}</span>
                  </div>
                </div>
              </div>

              {adminView === 'dashboard' && <AdminDashboard stats={adminStats} categories={categories} onRefresh={handleRefreshCategories} />}
              {adminView === 'categories' && <CategoryManager categories={categories} refreshCategories={handleRefreshCategories} showToast={showToast} />}
              {adminView === 'images' && <ImageManager categories={categories} showToast={showToast} />}
              {adminView === 'profile' && <ProfilePage adminProfile={adminProfile} refreshProfile={handleUpdateProfile} showToast={showToast} />}
            </section>
          </div>
        ) : (
          <div className="space-y-8">
            {loading ? (
              <div className="rounded-[32px] border border-slate-200 bg-white p-16 text-center text-slate-500 shadow-soft">Loading categories…</div>
            ) : error ? (
              <div className="rounded-[32px] border border-rose-200 bg-rose-50 p-10 text-center text-rose-700 shadow-soft">
                <p className="text-lg font-semibold">{error}</p>
                <button onClick={loadCategories} className="mt-6 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700">
                  Retry
                </button>
              </div>
            ) : selectedCategory ? (
              <ImageGallery category={selectedCategory} isAdmin={isAdmin} onBack={() => setSelectedCategory(null)} />
            ) : (
              <CategoryGrid categories={categories} onSelectCategory={setSelectedCategory} />
            )}
          </div>
        )}
      </div>

      <Toast toast={toast} />
      <LoginModal isOpen={loginModalOpen} onLogin={handleLogin} onClose={() => setLoginModalOpen(false)} />
    </div>
  );
}

export default App;
