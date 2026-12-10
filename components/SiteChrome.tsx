import Link from "next/link";
import { Logo } from "./Logo";
import { Shape } from "./Doodles";

export function SiteHeader() {
  return (
    <header className="hdr wrap">
      <a href="https://kabana.house" className="hdr__logo" aria-label="Kabana House home">
        <Logo className="hdr__mark" />
      </a>
      <Link href="/" className="pill">
        <span className="pill__dot" aria-hidden="true" />
        Gift cards
      </Link>
    </header>
  );
}

const BAND = ["Workshops", "Supper clubs", "The café", "Makers’ shop", "Host your own", "Gulberg, Lahore"];

export function Band() {
  const items = [...BAND, ...BAND];
  return (
    <div className="band" aria-hidden="true">
      <div className="band__track">
        {items.map((t, i) => (
          <span key={i} className="band__item">
            {t}
            <Shape name="sparkleSmall" className="band__spark" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="ftr">
      <div className="wrap ftr__inner">
        <Logo className="ftr__mark" />
        <p>Kabana House · Gulberg, Lahore</p>
        <nav aria-label="Footer">
          <a href="https://kabana.house">kabana.house</a>
          <a href="https://www.instagram.com/_kabanahouse">Instagram @_kabanahouse</a>
        </nav>
      </div>
    </footer>
  );
}
