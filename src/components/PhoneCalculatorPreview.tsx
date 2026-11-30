import { useLayoutEffect } from 'react';
import { ExchangeCalculator } from './ExchangeCalculator';
import './PhoneCalculatorPreview.css';

/** Presentation only: this is the same mobile calculator, with all interaction disabled. */
export function PhoneCalculatorPreview() {
  useLayoutEffect(() => { window.dispatchEvent(new Event("tochkabit:ready")); }, []);
  return <div className="site-ui plata-ui phone-calculator-preview" inert>
    <div className="phone-calculator-brand"><img src="/brand/mark.svg" alt=""/>tochkabit.</div>
    <ExchangeCalculator initialDirection="buy" authenticated={false} onSaveQuote={async () => {}}/>
  </div>;
}
