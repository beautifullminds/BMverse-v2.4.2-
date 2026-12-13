'use client';

import { Contract, FetchRequest, JsonRpcProvider, formatUnits, parseUnits } from 'ethers';
import { FormEvent, useState } from 'react';

const antverse = '0xf9fa938a18d73246298ef99c7d6d75dca7eb2a48';
const usdt = '0x55d398326f99059ff775485246999027b3197955';
const poolAddress = '0x747b21a218382eae91d7479e51093a5a49ccc3dd';
const quoterAddress = '0xb048bbc1ee6b733fffcfb9e9cef7375518e25997';
const factoryAddress = '0x0bfbcf9fa4f9c56b0f40a671ad40e0805a091865';
const fee = 100;

export default function SwapQuote() {
  const [sellAntverse, setSellAntverse] = useState(false);
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const tokenIn = sellAntverse ? antverse : usdt;
  const tokenOut = sellAntverse ? usdt : antverse;
  const inputSymbol = sellAntverse ? 'ANTVERSE' : 'USDT';
  const outputSymbol = sellAntverse ? 'USDT' : 'ANTVERSE';

  async function quote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d+(\.\d+)?$/.test(amount.trim()) || amount.length > 80) {
      setMessage('Enter a positive decimal amount.');
      return;
    }
    setBusy(true);
    setMessage('');
    const request = new FetchRequest('https://bsc-rpc.publicnode.com');
    request.timeout = 12000;
    const provider = new JsonRpcProvider(request, 56, { batchMaxCount: 1 });
    try {
      const factory = new Contract(factoryAddress, ['function getPool(address,address,uint24) view returns (address)'], provider);
      const erc20Abi = ['function decimals() view returns (uint8)'];
      const [registeredPool, inputDecimals, outputDecimals, blockTag] = await Promise.all([
        factory.getPool(tokenIn, tokenOut, fee),
        new Contract(tokenIn, erc20Abi, provider).decimals(),
        new Contract(tokenOut, erc20Abi, provider).decimals(),
        provider.getBlockNumber()
      ]);
      if (registeredPool.toLowerCase() !== poolAddress) {
        setMessage('The configured pool could not be verified against the PancakeSwap factory.');
        return;
      }
      let amountIn: bigint;
      try {
        amountIn = parseUnits(amount.trim(), inputDecimals);
      } catch {
        setMessage('Enter an amount within the token’s supported decimal precision.');
        return;
      }
      if (amountIn <= BigInt(0)) {
        setMessage('Enter a positive amount.');
        return;
      }
      const quoter = new Contract(quoterAddress, [
        'function quoteExactInputSingle((address tokenIn,address tokenOut,uint256 amountIn,uint24 fee,uint160 sqrtPriceLimitX96) params) returns (uint256 amountOut,uint160 sqrtPriceX96After,uint32 initializedTicksCrossed,uint256 gasEstimate)'
      ], provider);
      const [amountOut] = await quoter.quoteExactInputSingle.staticCall(
        { tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0 }, { blockTag }
      );
      setMessage(amountOut > BigInt(0)
        ? `Estimated output: ${formatUnits(amountOut, outputDecimals)} ${outputSymbol} at block ${blockTag}. Execution can differ.`
        : 'The pool returned zero output for this amount.');
    } catch {
      setMessage('Quote unavailable. The network or pool could not quote this amount.');
    } finally {
      provider.destroy();
      setBusy(false);
    }
  }

  const swap = new URL('https://pancakeswap.finance/swap');
  swap.search = new URLSearchParams({ chain: 'bsc', inputCurrency: tokenIn, outputCurrency: tokenOut }).toString();

  return <section className="card">
    <div className="content">
      <h2>Swap quote</h2>
      <form onSubmit={quote}>
        <fieldset disabled={busy}>
          <legend>Pair direction and amount</legend>
          <label>Direction <select value={sellAntverse ? 'sell' : 'buy'} onChange={event => {
            setSellAntverse(event.target.value === 'sell');
            setMessage('');
          }}>
            <option value="buy">USDT to ANTVERSE</option>
            <option value="sell">ANTVERSE to USDT</option>
          </select></label>
          <p><label>Amount in {inputSymbol}<input inputMode="decimal" required value={amount} onChange={event => {
            setAmount(event.target.value);
            setMessage('');
          }} /></label></p>
          <button className="button" type="submit">{busy ? 'Getting quote…' : 'Get quote'}</button>
        </fieldset>
      </form>
      <p role="status">{message}</p>
      <a className="button" href={swap.href}>Open pair in PancakeSwap</a>
    </div>
  </section>;
}
