import SwapQuote from './swap-quote';

export default function DexPage() {
  return <main>
    <div className="eyebrow">BMverse · BNB Chain</div>
    <h1>ANTVERSE DEX</h1>
    <p>Get an on-chain quote for the ANTVERSE / USDT pool. Review and sign your swap in PancakeSwap.</p>
    <SwapQuote />
    <h2>ANTVERSE across chains</h2>
    <p>BNB Chain is the home network. Ethereum, Polygon PoS, Base, Avalanche C-Chain and Arbitrum One are planned bridge destinations.</p>
  </main>;
}
