import { Logo } from "./Logo";
import { Shape } from "./Doodles";

type Props = {
  amount: number | null;
  to: string;
  from: string | null;
  code?: string | null;
  revealed?: boolean;
  size?: "lg" | "md";
};

export function GiftCard({ amount, to, from, code, revealed = false, size = "lg" }: Props) {
  const amountText = amount && amount > 0 ? amount.toLocaleString("en-PK") : "0,000";
  return (
    <div className={`gc gc--${size}${revealed ? " gc--revealed" : ""}`}>
      <div className="gc__face">
        <Shape name="sparkle" className="gc__doodle gc__doodle--sparkle" />
        <Shape name="zigzag" className="gc__doodle gc__doodle--squiggle" />
        <Shape name="asterisk" className="gc__doodle gc__doodle--burst" />
        <Shape name="flower" className="gc__doodle gc__doodle--spiral" />

        <div className="gc__top">
          <Logo className="gc__logo" />
          <span className="gc__kind">Gift card</span>
        </div>

        <div className="gc__amount" aria-live="polite">
          <span className="gc__currency">PKR</span>
          <span className={`gc__value${amount ? "" : " gc__value--empty"}`}>{amountText}</span>
        </div>

        <div className="gc__bottom">
          <dl className="gc__people">
            <div>
              <dt>For</dt>
              <dd>{to || "Them"}</dd>
            </div>
            {from !== null && (
              <div>
                <dt>From</dt>
                <dd>{from || "You"}</dd>
              </div>
            )}
          </dl>
          <div className="gc__code">
            <span className="gc__code-label">Code</span>
            <span className="gc__code-value" translate="no">
              {code ?? <span className="gc__code-mask">KH-XXXX-XXXX</span>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
