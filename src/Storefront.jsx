import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Home from './store/Home';
import Shop from './store/Shop';
import ProductPage from './store/ProductPage';
import About from './store/About';
import ContactPage from './store/ContactPage';
import ComparePage from './store/ComparePage';
import Cart from './store/Cart';
import Wishlist from './store/Wishlist';
import Account from './store/Account';
import { AuthProvider } from './store/auth';
import AuthModal from './store/AuthModal';
import { ShopProvider } from './store/shopContext';
import { CompareProvider } from './store/compareContext';
import { ScrollManager, SiteFooter, SiteHeader } from './store/Layout';

const NotFound = () => (
  <><SiteHeader /><main className="min-h-screen bg-ivory px-6 py-20 text-center">
    <h1 className="font-serif text-4xl text-cocoa">Page not found</h1>
    <Link to="/" className="mt-6 inline-block rounded-full bg-golddk px-7 py-3 font-sans text-sm font-semibold text-white">Back to home</Link>
  </main></>
);

export default function Storefront() {
  return (
    <BrowserRouter>
      <AuthProvider><ShopProvider><CompareProvider>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:key" element={<ProductPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <SiteFooter />
        <AuthModal />
      </CompareProvider></ShopProvider></AuthProvider>
    </BrowserRouter>
  );
}
