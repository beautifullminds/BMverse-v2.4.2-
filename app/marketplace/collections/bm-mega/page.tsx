import MarketplaceRedirect from '../../Redirect';
export const metadata = { title: 'ANTVERSE Marketplace | BMverse', alternates: { canonical: 'https://bmverse.io/antverse/market/' }, robots: { index: false, follow: true } };
export default function Page(){ return <MarketplaceRedirect target="https://bmverse.io/antverse/market/?type=characters" />; }
