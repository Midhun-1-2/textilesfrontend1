import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import AnnouncementBar from './components/AnnouncementBar/AnnouncementBar';
import Header from './components/Header/Header';
import Sidebar from './components/Sidebar/Sidebar';
import Footer from './components/Footer/Footer';
import Toast from './components/Toast/Toast';
import Home from './pages/Home/Home';
import Shop from './pages/Shop/Shop';
import ProductDetail from './pages/ProductDetail/ProductDetail';
import Cart from './pages/Cart/Cart';
import Wishlist from './pages/Wishlist/Wishlist';
import Login from './pages/Auth/Login/Login';
import Register from './pages/Auth/Register/Register';
import Profile from './pages/Profile/Profile';
import AddProduct from './pages/AddProduct/AddProduct';
import CategoryMaster from './pages/Admin/CategoryMaster';
import SectionMaster from './pages/Admin/SectionMaster';
import AnnouncementMaster from './pages/Admin/AnnouncementMaster';
import HeroMaster from './pages/Admin/HeroMaster';
import PromoBannerMaster from './pages/Admin/PromoBannerMaster';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [lastPathname, setLastPathname] = useState(location.pathname);

  if (location.pathname !== lastPathname) {
    setLastPathname(location.pathname);
    setSidebarOpen(false);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Auth flows (register/login) hand off a one-time flash message via
  // navigate(..., { state: { flashMessage } }); show it here so it survives
  // the redirect, then strip it from history so back/forward don't replay it.
  useEffect(() => {
    if (location.state?.flashMessage) {
      setToast(location.state.flashMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const isHome = location.pathname === '/';

  return (
    <>
      <Toast message={toast} onClose={() => setToast(null)} />
      {isHome && <AnnouncementBar />}
      <Header onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:category" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/add-product" element={<AddProduct />} />
          <Route path="/add-product/:id" element={<AddProduct />} />
          <Route path="/admin/categories" element={<CategoryMaster />} />
          <Route path="/admin/sections" element={<SectionMaster />} />
          <Route path="/admin/announcements" element={<AnnouncementMaster />} />
          <Route path="/admin/hero" element={<HeroMaster />} />
          <Route path="/admin/promo" element={<PromoBannerMaster />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}

export default App;
