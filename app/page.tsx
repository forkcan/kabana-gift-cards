import { OrderForm } from "@/components/OrderForm";
import { Band, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { WhatsAppIcon } from "@/components/Logo";
import { Shape } from "@/components/Doodles";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="wrap hero" aria-labelledby="title">
          <OrderForm
            intro={
              <div className="intro">
                <h1 id="title" className="display">
                  Give an afternoon
                  <br />
                  <span className="display__accent">at Kabana House.</span>
                </h1>
                <p className="lead">
                  A gift card for workshops, supper clubs, coffee and the makers&rsquo; shop in Gulberg, Lahore. Pay
                  online and the card code arrives on WhatsApp.
                </p>
              </div>
            }
          />
        </section>

        <Band />

        <section className="wrap how" aria-labelledby="how-title">
          <h2 id="how-title" className="display display--md">
            How the card works
          </h2>
          <ol className="how__list">
            <li>
              <Shape name="flower" className="how__ico how__ico--lilac" />
              <h3>Pick an amount</h3>
              <p>From PKR 1,000 to PKR 50,000. Add a note if it&rsquo;s a gift.</p>
            </li>
            <li>
              <WhatsAppIcon className="how__ico how__ico--wa" />
              <h3>It lands on WhatsApp</h3>
              <p>Once payment clears, a card code like KH-7FQ2-M9XC is sent to the number you gave us.</p>
            </li>
            <li>
              <Shape name="blossom" className="how__ico how__ico--mint" />
              <h3>Spend it your way</h3>
              <p>Show the code at the counter. Use it in one go or across visits for up to 12 months.</p>
            </li>
          </ol>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
