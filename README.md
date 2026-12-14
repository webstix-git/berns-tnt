# Bern's TNT

Next.js conversion of the original Bern's TNT HTML website. Visual design and behavior are preserved.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm start
```

## Notes

- Original HTML files are kept in `legacy/` for reference.
- Static images live in `public/`.
- Site interactions (gallery, promo, hash routes, contact form) run client-side via `lib/run-site.js`.
