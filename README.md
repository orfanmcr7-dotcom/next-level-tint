# Next Level Tint

Website for Next Level Tint & Vinyl Aesthetics, a window tint, paint protection film, vinyl wrap and ceramic coating shop in Chantilly, VA.

The top of the page is a scroll-driven scene built from one photo of a silver Dodge Challenger: the driver's door swings open in true perspective while the windows darken shade by shade, then clear film goes over the front end and a satin blue wrap wipes across the paint. The photo is cut into layers in `public/car/` (base car, tinted glass, wrapped paint, the door on its own, the floor shadow, the PPF area); `src/lib/car-photo.ts` holds the outlines measured on that photo and `src/lib/door.ts` the camera and hinge used for the door swing. Swapping in another car means re-cutting those layers and re-measuring the outlines. Below it are the services, real footage from the shop, the film wall, a client review, how a job goes, an FAQ and a quote form.

## Change the words

Every word on the site lives in [`src/content.ts`](src/content.ts): phone, address, hours, services, captions, FAQ and reviews. Edit it, commit, push, and the site rebuilds itself.

- **Add a review:** add `{ quote, stars, source }` to `reviews.items`. Quote reviews word for word.
- **Quote form:** with `quoteEndpoint` empty, the form builds the request and lets the visitor text it to the shop. To receive requests by email instead, sign up for a form service that accepts a POST (Formspree, Basin, Netlify Forms…) and paste its URL into `quoteEndpoint`.
- **Instagram or email:** fill in `instagram` or `email` and they appear in the contact panel.

## Change the photos and video

Files live in [`public/media`](public/media). Clips are muted H.264 MP4s, 720×900 for the reel and 1280×720 for the film wall, each with a JPEG poster of its first frame. Strip phone metadata (it includes GPS) before adding new ones, for example, for a portrait phone clip:

```bash
ffmpeg -i IMG_1234.mov -map_metadata -1 -an -vf "crop=iw:iw*5/4,scale=720:900" -c:v libx264 -crf 25 -movflags +faststart public/media/new-clip.mp4
```

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

`npm run build` writes the finished site to `dist/`. `npm run lint` checks the code.

## Publishing

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. Turn it on once in the repository's **Settings > Pages**, with **Source: GitHub Actions**. GitHub Pages is free for public repositories; a private one needs a paid GitHub plan.

The built site is plain static files, so `dist/` also works on Netlify, Vercel or Cloudflare Pages (build command `npm run build`, output folder `dist`). To use the shop's own domain, add it under Settings > Pages > Custom domain and point the domain's DNS at GitHub as that page explains.

## Built with

Vite, React, TypeScript, Tailwind CSS v4 and GSAP (ScrollTrigger, DrawSVG, SplitText). Fonts: Archivo and JetBrains Mono, bundled with the site.
