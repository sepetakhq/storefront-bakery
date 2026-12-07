import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import { useConfig } from '@sepetakhq/storefront-kit/config/ConfigProvider';
import { useRentals } from '@sepetakhq/storefront-kit/hooks/queries';
import { rentalLine } from '@sepetakhq/storefront-kit/shared/format';

import { Img, SIZES } from '../ui/Img.jsx';
import Icon from '../ui/Icon.jsx';
import { Tile } from './Tile.jsx';
import { sectionText } from '../lib/copy.js';

/** The home anchor the menu link jumps to. */
export const RENTALS_ID = 'disewakan';

/**
 * What the shop rents out. Not product cards: nothing here goes in the cart.
 * Each button opens the booking page, /sewa on this site.
 * No items (bookings off, nothing to rent, an older API) means no
 * section at all.
 */
export function RentalsSection() {
  const { brand } = useConfig();
  const { data } = useRentals();
  const ref = useRef(null);
  const items = data?.items ?? [];
  const hasItems = items.length > 0;
  // The cards are a few of them; the booking page lists the rest.
  const more = typeof data?.total === 'number' && data.total > items.length;

  // A cold load of /#disewakan arrives before this section exists, so the
  // browser's own jump finds nothing. Router navigations are ScrollRestoration's.
  useEffect(() => {
    if (hasItems && window.location.hash === `#${RENTALS_ID}`) ref.current?.scrollIntoView?.();
  }, [hasItems]);

  if (!hasItems) return null;

  const button = sectionText(brand.sections, 'rental_button');

  return (
    <section id={RENTALS_ID} ref={ref} className="bk-section" style={{ scrollMarginTop: 90 }}>
      <div className="bk-head">
        <h2 className="bk-h2">{sectionText(brand.sections, 'rentals_title')}</h2>
        {more && (
          <BookLink href={data.book_url} className="bk-see-all">
            {sectionText(brand.sections, 'rentals_see_all')}
            <Icon name="arrow" size={16} strokeWidth={2.2} />
          </BookLink>
        )}
      </div>
      <div className="bk-grid">
        {items.map((item) => (
          <article key={item.book_url} className="bk-card">
            <div className="bk-card-media">
              <Img
                src={item.image}
                srcSet={item.image_srcset}
                sizes={SIZES.card}
                alt={item.name}
                ratio="1/1"
                radius={0}
                width={item.image_width}
                height={item.image_height}
                fallback={<Tile label={item.name} tintKey={item.name} size={26} />}
              />
            </div>
            <div className="bk-card-body">
              <span className="bk-card-name">{item.name}</span>
              {rentalLine(item) && <span style={{ fontSize: 14, fontWeight: 700 }}>{rentalLine(item)}</span>}
              <div className="bk-card-foot">
                <BookLink href={item.book_url} className="bk-card-btn is-add" style={{ minHeight: 44 }}>
                  {button}
                </BookLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** The menu's way to the section, labelled like it; only while it has items. */
export function useRentalsLink() {
  const { brand } = useConfig();
  const { data } = useRentals();
  if (!data?.items?.length) return null;
  return { to: '/sewa', label: sectionText(brand.sections, 'rentals_title') };
}

/** The server sends `/sewa?p=…`; an absolute address (an older API) leaves the site. */
export function BookLink({ href, ...rest }) {
  return href?.startsWith('/') ? <Link to={href} {...rest} /> : <a href={href} {...rest} />;
}
