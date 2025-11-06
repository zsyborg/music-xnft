# Deploying as an xNFT (Backpack / Phantom)

This project exports a static site suitable for packaging as an xNFT. The Next.js configuration has been set to output a static export into the `out/` folder.

Quick steps

1. Install dependencies and build/export:

```bash
pnpm install
pnpm build
pnpm export
```

Or run the bundled script on Unix-like systems:

```bash
./build.sh
```

2. Confirm the final static site is in the `/out` folder. The xNFT entrypoint is set to `./out/index.html` in `xnft.json`.

Importing the xNFT into Backpack (developer mode)

1. Open Backpack and switch to developer mode (Backpack settings).
2. Choose "Import xNFT" (or similar) and point to the `xnft.json` file in this repository.
3. Backpack will read `xnft.json` and the `entrypoint` will point it at `./out/index.html` — select the `out` folder root if prompted.

Importing into Phantom (developer mode)

1. Phantom desktop has a developer import option in its extensions/devtools area. Open Phantom developer tools.
2. Locate the "Load unpacked xNFT" or "Import" option and select the repo root where `xnft.json` and the `out/` folder exist.
3. Phantom will register the xNFT using the `entrypoint` in `xnft.json`.

Notes & troubleshooting

- Make sure `next.config.js` has `output: 'export'` and `distDir: 'out'` so the static export appears in `/out`.
- If you encounter broken image optimization warnings, `images.unoptimized = true` is configured to avoid Next.js image optimization needing a server.
- The exported site is static — any runtime APIs that depend on a server will not work; all audio rendering and Bundlr/Metaplex interactions happen in the browser at runtime.

If you want, I can also:

- Add a small `package.json` script to call `./build.sh` (cross-platform variants available).
- Create a zipped package of the `out/` folder ready for import.
