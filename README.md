# BMverse Platform v2.4.2

BMverse's Next.js platform preview with the Cyber City homepage and ANTVERSE and BMJewels NFT catalog.

## Development

Run `npm ci` followed by `npm run dev` and open `http://localhost:3000/platform/`. The official unified marketplace is [ANTVERSE Marketplace](https://bmverse.io/antverse/market/). Older platform marketplace and collection routes redirect there. The API routes expose read-only build snapshots.

## Deployment

Run `npm run build` to produce `out/`. The public site serves this export under `/platform/` on the BMverse-Landing GitHub Pages branch.

The unified marketplace retains original NFT metadata and legacy catalog records; availability and prices must be confirmed. The remaining platform modules are frontend previews. See [implementation notes](docs/IMPLEMENTATION.md) for the blueprint coverage.
