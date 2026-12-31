'use client';
import { useEffect } from 'react';
export default function MarketplaceRedirect({ target }: { target: string }) {
 useEffect(() => { window.location.replace(target); }, [target]);
 return <main><h1>ANTVERSE Marketplace</h1><p>This marketplace has moved.</p><a href={target}>Open the official marketplace</a></main>;
}
