import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

const config = { brand: { sections: {} } };
vi.mock('@sepetakhq/storefront-kit/config/ConfigProvider', () => ({ useConfig: () => config }));
const rentals = { data: { book_url: '', items: [] } };
vi.mock('@sepetakhq/storefront-kit/hooks/queries', () => ({ useRentals: () => rentals }));

const { RentalsSection } = await import('./Rentals.jsx');

afterEach(cleanup);

const KAMERA = {
  name: 'Kamera Mirrorless',
  image: 'https://cdn.test/kamera_800.webp',
  image_srcset: 'https://cdn.test/kamera_400.webp 400w, https://cdn.test/kamera_800.webp 800w',
  image_width: 800,
  image_height: 800,
  from_price: 350000,
  from_label: '12 jam',
  book_url: '/sewa?p=kamera',
};

function setup(items, sections = {}, data = {}) {
  config.brand = { sections };
  rentals.data = { book_url: '/sewa', items, ...data };
  return render(
    <MemoryRouter>
      <RentalsSection />
    </MemoryRouter>,
  );
}

describe('RentalsSection', () => {
  // Bookings off, nothing to rent and an API from before the route all reach
  // the template as an empty list.
  it('draws nothing without items', () => {
    const { container } = setup([]);
    expect(container.innerHTML).toBe('');
  });

  it('draws a card per item with the price line and a booking link', () => {
    const { container } = setup([KAMERA, { ...KAMERA, name: 'PS5', book_url: '/sewa?p=ps5' }]);
    expect(container.querySelector('section#disewakan h2').textContent).toBe('Disewakan');
    expect(container.querySelectorAll('article').length).toBe(2);
    expect(screen.getAllByText('Sewa mulai Rp 350.000 / 12 jam').length).toBe(2);

    const img = screen.getByAltText('Kamera Mirrorless');
    expect(img.getAttribute('srcset')).toBe(KAMERA.image_srcset);
    expect(img.getAttribute('width')).toBe('800');
    expect(img.getAttribute('loading')).toBe('lazy');

    expect(screen.getAllByRole('link', { name: 'Pilih tanggal sewa' }).map((a) => a.getAttribute('href'))).toEqual([
      '/sewa?p=kamera',
      '/sewa?p=ps5',
    ]);
  });

  it('drops the price line for an item without a price', () => {
    setup([{ ...KAMERA, from_price: null }]);
    expect(screen.queryByText(/Sewa mulai/)).toBeNull();
  });

  it("uses the merchant's heading and button words", () => {
    setup([KAMERA], { rentals_title: ' Sewa Alat ', rental_button: 'Cek tanggal' });
    expect(screen.getByRole('heading', { name: 'Sewa Alat' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Cek tanggal' }).getAttribute('href')).toBe(KAMERA.book_url);
  });

  // An API from before /sewa sent the order app's address: leave the site.
  it('opens an absolute booking address as a plain link', () => {
    setup([{ ...KAMERA, book_url: 'https://order.test/toko/sewa?p=kamera' }]);
    expect(screen.getByRole('link', { name: 'Pilih tanggal sewa' }).getAttribute('href')).toBe('https://order.test/toko/sewa?p=kamera');
  });

  // The API sends a few cards and how many there are in all; the booking
  // page lists the rest.
  it('links the booking page in the head when the shop rents more than the cards', () => {
    const { container } = setup([KAMERA, { ...KAMERA, name: 'PS5', book_url: '/sewa?p=ps5' }], { rentals_see_all: 'Semua sewaan' }, { total: 111 });
    const link = [...container.querySelectorAll('#disewakan a')].find((a) => a.textContent.includes('Semua sewaan'));
    expect(link?.getAttribute('href')).toBe('/sewa');
  });

  it('has no see-all without a total (an older API) or when every item has a card', () => {
    for (const data of [{ book_url: '/sewa' }, { book_url: '/sewa', total: 2 }]) {
      const { container } = setup([KAMERA, { ...KAMERA, name: 'PS5', book_url: '/sewa?p=ps5' }], { rentals_see_all: 'Semua sewaan' }, data);
      expect(container.querySelector('#disewakan').textContent).not.toContain('Semua sewaan');
      expect(container.querySelector('#disewakan a[href="/sewa"]')).toBeNull();
      cleanup();
    }
  });
});
