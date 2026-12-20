import type { RefObject } from 'react';
import { BRAND, LOCATION } from './data';

const MAP_ROADS = [
  'M-30 115L170 220 500 40 690 154 891 53',
  'M-45 297L220 123 264 -10',
  'M-5 14L790 380',
  'M110 -30L80 118 25 181 167 443',
  'M350 -25L312 101 220 280 278 425',
  'M492 47L467 152 374 217 417 309 740 270 865 186',
  'M753 -12L694 109 651 173 677 332 584 422',
  'M0 364L183 315 368 400',
  'M460 402L481 301 550 219 629 80 554 -20',
];

const MAP_BUILDINGS = Array.from({ length: 91 }, (_, index) => {
  const col = index % 13;
  const row = Math.floor(index / 13);
  return {
    x: col * 65 + 4 + (index % 3) * 4,
    y: row * 61 + 8,
    width: 18 + ((index * 11) % 37),
    height: 13 + ((index * 13) % 39),
    fill: index % 4 ? '#ddaf7e' : '#e5bf91',
    rotate: (index % 5) * 9 - 17,
    cx: col * 65 + 20,
    cy: row * 61 + 28,
  };
});

function FindMap() {
  return (
    <svg
      className="find-map-art"
      viewBox="0 0 800 410"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="800" height="410" fill="#f4d8ae" />
      {MAP_BUILDINGS.map((building, index) => (
        <rect
          key={index}
          x={building.x}
          y={building.y}
          width={building.width}
          height={building.height}
          rx={2}
          fill={building.fill}
          opacity={0.47}
          transform={`rotate(${building.rotate} ${building.cx} ${building.cy})`}
        />
      ))}
      <path
        d="M637 6h136l-35 59-62 64-42-31-29-33z M65 342l67-12 40 47-25 33H41z"
        fill="#acca69"
        opacity={0.88}
      />
      {MAP_ROADS.map((d, index) => (
        <path
          key={`edge-${index}`}
          d={d}
          fill="none"
          stroke="#e5bc89"
          strokeWidth={index % 3 ? 15 : 22}
        />
      ))}
      {MAP_ROADS.map((d, index) => (
        <path
          key={`road-${index}`}
          d={d}
          fill="none"
          stroke="#fff1dc"
          strokeWidth={index % 3 ? 10 : 16}
        />
      ))}
      <circle cx={674} cy={272} r={20} fill="#b5c970" stroke="#fff1dc" strokeWidth={7} />
    </svg>
  );
}

function FindIcon({ kind }: { kind: 'pin' | 'clock' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.85} aria-hidden="true">
      {kind === 'pin' ? (
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />
      ) : (
        <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M12 6v6l4 2" />
      )}
    </svg>
  );
}

function SocialGlyph({ kind }: { kind: 'instagram' | 'facebook' | 'contact' }) {
  if (kind === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (kind === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.6 21v-7.4h2.5l.4-2.9h-2.9V8.8c0-.8.3-1.4 1.5-1.4h1.5V4.8c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.2H8.2v2.9h2.5V21h2.9Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

type LocationSectionProps = {
  sectionRef: RefObject<HTMLElement | null>;
};

export function LocationSection({ sectionRef }: LocationSectionProps) {
  const { address } = LOCATION;
  const locality = [address.city, address.region, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ');
  const year = new Date().getFullYear();

  return (
    <section id="location" className="find-panel" aria-labelledby="find-heading" ref={sectionRef}>
      <div className="find-content">
        <img className="find-edge find-tomato" src="/assets/biryani/ing-chilli.svg" alt="" loading="lazy" />
        <img className="find-edge find-lettuce" src="/assets/biryani/ing-mint.svg" alt="" loading="lazy" />
        <img className="find-edge find-onion" src="/assets/biryani/ing-staranise.svg" alt="" loading="lazy" />
        <h2 id="find-heading">
          FIND <span>US</span>
        </h2>
        <div className="find-grid">
          <a
            className="find-map"
            href={LOCATION.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              LOCATION.demo ? 'Open directions to the sample address' : `Open directions to ${LOCATION.name}`
            }
          >
            <FindMap />
            <span className="find-marker" aria-hidden="true">
              <svg viewBox="0 0 65 85">
                <path
                  d="M32 84C25 70 1 52 1 32a31 31 0 1 1 62 0c0 20-24 38-31 52Z"
                  fill="#d82117"
                />
                <circle cx="32" cy="30" r="12" fill="#fff1d6" />
              </svg>
              <b>{LOCATION.name}</b>
            </span>
          </a>
          <div className="find-info">
            <div className="find-row">
              <span className="find-icon">
                <FindIcon kind="pin" />
              </span>
              <div>
                <h3>Our location</h3>
                <address>
                  {address.street}
                  <br />
                  {locality}
                </address>
              </div>
            </div>
            <div className="find-row">
              <span className="find-icon">
                <FindIcon kind="clock" />
              </span>
              <div>
                <h3>Opening hours</h3>
                {LOCATION.hours.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
            <a
              className="find-directions"
              href={LOCATION.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions
              <span aria-hidden="true">↗</span>
            </a>
            {LOCATION.demo ? <small className="find-demo">{LOCATION.disclosure}</small> : null}
          </div>
        </div>
      </div>
      <footer className="find-footer">
        <a className="find-wordmark" href="#home" aria-label={`${LOCATION.name} home`}>
          <strong>{LOCATION.name}</strong>
          <span>{BRAND.cuisine.toUpperCase()}</span>
        </a>
        <nav aria-label="Footer navigation">
          {BRAND.navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="find-social">
          <span aria-disabled="true">
            <b aria-hidden="true">
              <SocialGlyph kind="instagram" />
            </b>
            Instagram
          </span>
          <span aria-disabled="true">
            <b aria-hidden="true">
              <SocialGlyph kind="facebook" />
            </b>
            Facebook
          </span>
          <span aria-disabled="true">
            <b aria-hidden="true">
              <SocialGlyph kind="contact" />
            </b>
            Contact
          </span>
        </div>
        <div className="find-copyright">
          © {year} {LOCATION.name}.
          <br />
          All rights reserved.
        </div>
      </footer>
    </section>
  );
}
