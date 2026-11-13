import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { useConfig } from '@sepetakhq/storefront-kit/config/ConfigProvider';
import { useCart } from '@sepetakhq/storefront-kit/cart/CartProvider';

import { BrandMark } from './BrandMark.jsx';
import { useDrawer } from './CartDrawer.jsx';
import { useRentalsLink } from './Rentals.jsx';
import Icon from '../ui/Icon.jsx';
import { footerLinks } from '../lib/copy.js';

/**
 * The sticky header, as the design draws it: from 860px one row with the
 * mark, the merchant's nav centred, then search, order tracking and the cart.
 * Narrower, the nav moves into a panel under the row behind a menu button at
 * the end (CSS decides which, not a width listener). The panel always carries
 * order tracking even when the merchant's nav does not.
 */
export default function Header() {
  const { brand } = useConfig();
  const { count } = useCart();
  const drawer = useDrawer();
  const rentals = useRentalsLink();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { pathname, search: qs } = useLocation();
  const headerRef = useRef(null);

  // Any navigation closes both panels; leaving one open over a new screen is
  // the classic mobile-nav bug.
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname, qs]);

  useEffect(() => {
    if (!menu) return undefined;
    document.body.setAttribute('data-menu', '1');
    const onKey = (e) => e.key === 'Escape' && setMenu(false);
    const onDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.body.removeAttribute('data-menu');
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [menu]);

  const menuLinks = footerLinks(brand.nav);

  return (
    <header className="bk-header" ref={headerRef}>
      <div className="bk-header-row">
        <Link to="/" aria-label="Beranda" className="bk-wordmark">
          <BrandMark height={38} maxWidth={200} />
        </Link>

        <nav className="bk-nav" aria-label="Navigasi utama">
          {brand.nav.map((n) => (
            <NavLink key={n.path} to={n.path} end={n.path === '/'}>
              {n.label}
            </NavLink>
          ))}
          {rentals && (
            <Link to={rentals.to} title={rentals.label} className="bk-nav-cap">
              {rentals.label}
            </Link>
          )}
        </nav>

        <div className="bk-header-tools">
          <button
            type="button"
            className="bk-icon-btn"
            aria-label="Cari produk"
            aria-expanded={search}
            aria-controls="bk-search"
            onClick={() => {
              setSearch((o) => !o);
              setMenu(false);
            }}
          >
            <Icon name="search" size={21} />
          </button>
          <Link to="/lacak" className="bk-icon-btn" aria-label="Pesanan saya" title="Pesanan saya">
            <Icon name="truck" size={21} />
          </Link>
          <button type="button" className="bk-icon-btn" aria-label={`Keranjang, ${count} barang`} onClick={drawer.show}>
            <Icon name="cart" size={22} />
            {count > 0 && <span className="bk-cart-count">{count > 99 ? '99+' : count}</span>}
          </button>
          <button
            type="button"
            className="bk-icon-btn bk-menu-btn"
            aria-label={menu ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menu}
            aria-controls="bk-menu"
            onClick={() => {
              setMenu((o) => !o);
              setSearch(false);
            }}
          >
            <Icon name={menu ? 'close' : 'menu'} size={22} strokeWidth={2} />
          </button>
        </div>
      </div>

      {menu && (
        <nav id="bk-menu" className="bk-menu-panel" aria-label="Menu">
          {menuLinks.map((n) => (
            <NavLink key={n.path} to={n.path} end={n.path === '/'}>
              {n.label}
            </NavLink>
          ))}
          {/* Same path as home, so the close-on-navigate effect does not see it. */}
          {rentals && (
            <Link to={rentals.to} onClick={() => setMenu(false)}>
              {rentals.label}
            </Link>
          )}
        </nav>
      )}
      {search && (
        <div id="bk-search" className="bk-searchbar">
          <SearchBox autoFocus />
        </div>
      )}
    </header>
  );
}

/**
 * The search box submits to /katalog?q=. It reads the live param so the box
 * shows what the results are for, and is blank everywhere else.
 */
export function SearchBox({ autoFocus = false }) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const current = pathname === '/katalog' ? params.get('q') ?? '' : '';
  const [value, setValue] = useState(current);
  useEffect(() => setValue(current), [current]);

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/katalog?q=${encodeURIComponent(q)}` : '/katalog');
  };

  return (
    <form role="search" onSubmit={submit}>
      <input
        className="bk-input"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Cari nama produk…"
        aria-label="Cari produk"
        maxLength={80}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- opened by the buyer's own tap
        autoFocus={autoFocus}
      />
      <button type="submit" className="bk-btn bk-btn-primary" style={{ minHeight: 46, padding: '0 20px' }}>
        Cari
      </button>
    </form>
  );
}
