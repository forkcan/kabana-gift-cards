import Link from "next/link";
import { SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap nf">
        <h1 className="display">We can&rsquo;t find that order.</h1>
        <p className="lead">The link may be incomplete. If you&rsquo;ve paid, your card code is on WhatsApp.</p>
        <Link href="/" className="btn btn--primary">
          Buy a gift card
        </Link>
      </main>
    </>
  );
}
