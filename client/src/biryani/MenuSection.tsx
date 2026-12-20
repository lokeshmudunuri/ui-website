import { useState, type ReactNode, type RefObject } from 'react';
import { BRAND, CATEGORIES, DISHES, priceLabel, type Category, type Product } from './data';

const CATEGORY_ICONS: Record<Category, ReactNode> = {
  Biryanis: (
    <>
      <path d="M4 11h16l-1.6 8.6a1.4 1.4 0 0 1-1.4 1.2H7a1.4 1.4 0 0 1-1.4-1.2L4 11Z" />
      <path d="M2.8 11h18.4" />
      <path d="M9 7.2c-1.4-1.6 1.4-2.4 0-4.2" />
      <path d="M13 7.2c-1.4-1.6 1.4-2.4 0-4.2" />
      <path d="M17 7.2c-1.4-1.6 1.4-2.4 0-4.2" />
    </>
  ),
  Kebabs: (
    <>
      <path d="M3.5 20.5 20.5 3.5" />
      <circle cx="8.6" cy="15.4" r="2.1" />
      <circle cx="12.6" cy="11.4" r="2.1" />
      <circle cx="16.6" cy="7.4" r="2.1" />
    </>
  ),
  Sides: (
    <>
      <path d="M3 12h18a9 9 0 0 1-18 0Z" />
      <path d="M12 3v2.5" />
      <path d="M8.2 5.6 9 7.4" />
      <path d="M15.8 5.6 15 7.4" />
      <path d="M7 21h10" />
    </>
  ),
  Drinks: (
    <>
      <path d="M6 7h12l-1.6 13H7.6L6 7Z" />
      <path d="M5 7h14" />
      <path d="M13 7l2-4 3-1" />
    </>
  ),
};

type MenuSectionProps = {
  sectionRef: RefObject<HTMLElement | null>;
  featureWrapRef: RefObject<HTMLImageElement | null>;
  product: Product;
};

export function MenuSection({ sectionRef, featureWrapRef, product }: MenuSectionProps) {
  const [category, setCategory] = useState<Category | null>(null);
  const dishes = DISHES.filter((dish) => dish.name !== product.name).filter((dish) =>
    category ? dish.category === category : dish.overview,
  );

  return (
    <section id="menu" className="wm-section" aria-labelledby="wm-heading" ref={sectionRef}>
      <div className="wm-layout">
        <div className="wm-left">
          <div className="wm-heading-block">
            <span className="wm-heading-sun" aria-hidden="true" />
            <h2 id="wm-heading">
              <span>{BRAND.menuHeading[0]}</span>
              <span>{BRAND.menuHeading[1]}</span>
            </h2>
            <span className="wm-rays" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <p className="wm-intro">{BRAND.menuIntro}</p>
          </div>
          <div className="wm-feature">
            <div className="wm-feature-panel" />
            <div className="wm-feature-copy">
              <span className="wm-feature-rays" aria-hidden="true" />
              <h3>
                {product.featureTitle[0]}
                <br />
                {product.featureTitle[1]}
              </h3>
              <p className="wm-price">{priceLabel(product.price)}</p>
              <p className="wm-feature-description">{product.description}</p>
            </div>
            <img
              className="wm-feature-wrap"
              ref={featureWrapRef}
              src={product.image}
              alt={`${product.name} in a handi`}
              loading="lazy"
              decoding="async"
            />
          </div>
          <img className="wm-ingredient wm-lettuce" src="/assets/biryani/ing-mint.svg" alt="" loading="lazy" />
          <img className="wm-ingredient wm-tomato" src="/assets/biryani/ing-chilli.svg" alt="" loading="lazy" />
          <img className="wm-ingredient wm-onion" src="/assets/biryani/ing-staranise.svg" alt="" loading="lazy" />
        </div>
        <div className="wm-right">
          <div className="wm-categories" role="group" aria-label="Filter menu items">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className={`wm-category${category === item ? ' wm-highlight' : ''}`}
                aria-pressed={category === item}
                onClick={() => setCategory(category === item ? null : item)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {CATEGORY_ICONS[item]}
                </svg>
                {item}
              </button>
            ))}
          </div>
          <div className={`wm-dishes${category ? ' wm-filtered' : ''}`} aria-live="polite">
            {dishes.map((dish) => (
              <article className="wm-dish" key={dish.name}>
                <div className="wm-dish-art wm-spicy">
                  <img src={dish.image} alt="" loading="lazy" decoding="async" />
                </div>
                <div className="wm-dish-copy">
                  <h3>{dish.name}</h3>
                  <p className="wm-description">{dish.description}</p>
                  <p className="wm-price">{priceLabel(dish.price)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
      <img className="wm-corner" src="/assets/biryani/ing-mint.svg" alt="" loading="lazy" />
    </section>
  );
}
