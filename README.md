# Next Level Tint

Website for Next Level Tint & Vinyl Aesthetics, a window tint, paint protection film, vinyl wrap and ceramic coating shop in Chantilly, VA.

The whole page scrolls over one 3D scene (Three.js). A detailed SUV, with a full interior, sits on a turntable in a dark studio, with forge sparks rising round it and a breathing ribbon of molten light that drifts from bronze to deep sapphire. As you scroll, the camera circles the car through five chapters:

1. **Window tint**: the driver's door opens, then the camera moves in close on the side glass and the film sweeps on shade by shade (70% to 5%), with a floating tag beside the window showing the shade. At limo it pulls back to show the whole car blacked out.
2. **PPF**: clear film sweeps over the front end, with labels on the hood, mirrors, fenders and bumper.
3. **Vinyl wrap**: a full 360 round the car while it changes color, one wrap film at a time.
4. **Ceramic coating**: the coating pours over the paint from the roof down and the gloss comes up.
5. **From the shop floor**: the shop's own clips play on glass screens on a ring around the car.

Three chapters are followed by a studio, where the visitor drives the car:

- **Tint studio** ("Compare every shade"): pick a window (front windshield, front side windows, rear side windows, rear windshield or the full vehicle) and a shade (5%, 15%, 20%, 30%, 35%, 50%, 70% or no film). The camera moves in to that glass, the film sweeps on, and a tag beside the window shows the shade. Each window keeps its own shade, so a visitor can build a mix like 50% front and 20% rear; "Full vehicle" sets every window but the windshield. A soft light inside the cabin during close-ups makes the seats show through clear glass and disappear behind dark film. "Get a quote for this" ticks Window tint and writes the whole combination into the notes.
- **PPF studio** ("Pick a part, see it covered"): ten coverage options, from Front bumper to Full vehicle PPF. Picking one flies the camera to that part and outlines it in teal; switching parts glides from one to the next. Drag (or swipe sideways on a phone) to turn the car all the way round, and "View whole car" pulls back out. "Get a quote for this" ticks PPF in the quote form and writes the coverage into the notes.
- **Wrap studio** ("Build your wrap"), in three tabs:
  - **Colors:** pick a maker (3M, Avery Dennison, ORAFOL, KPMF, HEXIS, TeckWrap, Arlon, Fedrigoni, VViViD, Inozetek, Grafityp, Briteline, Rwraps or CARBINS) or "All brands", about 1,200 films in all. Search by name, finish or code, filter by finish (high gloss, gloss, satin, matte, metallic, flip, chrome, carbon, brushed, specialty) and color family, and save favorites (kept in the visitor's browser). The pick goes straight onto the car with its finish: flake that glints as it turns, flip colors that shift with the angle, chrome, carbon weave, brushed grain. Searching a color nobody makes (rose gold, cherry red…) shows the closest real shades rather than inventing one.
  - **Designs:** thirteen freestyle layouts shown as shop cards with a photo of each on the car: full color change, heritage twin stripe, side spear, two-tone split, carbon hood and roof, coachline, triple slash, halftone fade, pixel camo, urban camo, shattered, topography and hive. Each uses two films, a base and an accent, and either can be changed to any film from any maker.
  - **Your name:** up to 18 characters along the doors on both sides, in Sport, Script or Mono lettering, in white, black, the accent film or the shop's teal. "Turn the car to the door" swings the car round to show it.

  "Get a quote for this wrap" ticks Vinyl wrap and writes the film, design, accent and lettering into the notes. The car keeps the wrap as the visitor scrolls on down the page.

Each chapter is followed by the full details for that service, read over a darkened scene. Visitors who ask for reduced motion get a fixed camera and a plain video grid, and browsers without WebGL2 get a still poster.

How it fits together:

- [`src/three/poses.ts`](src/three/poses.ts): the film as keyframes pinned to sections of the page (camera angle, door, tint, wrap color and so on). Change the camera moves here.
- [`src/three/director.ts`](src/three/director.ts): reads the scroll position each frame and eases the scene toward the right keyframe. While a studio is on screen it hands the camera to the studio.
- [`src/three/studio.ts`](src/three/studio.ts): the studios' shared state, camera framing for each PPF part, and dragging. [`src/components/studio.tsx`](src/components/studio.tsx): the studio panels.
- [`src/lib/fly.ts`](src/lib/fly.ts): the scroll-in motion. Anything marked `data-fly` swings in from its side of the screen in 3D the first time it scrolls into view; headings use [`<Words>`](src/components/words.tsx) to flip in word by word. Reduced motion shows everything at once.
- [`src/lib/sheets.ts`](src/lib/sheets.ts): the slide-up panels. Text sections (`.sheet`) are solid, so the 3D scene never shows through them. Inside a `.stack` a panel stays put once it fills the screen and the next car scene or panel slides up over it; the car rises with the incoming edge (`riseKeys` in poses.ts). The 3D scene stops drawing while a panel covers the screen.
- [`src/three/scene.ts`](src/three/scene.ts) and [`shaders.ts`](src/three/shaders.ts): the renderer, the car's materials, sky, floor, sparks and footage screens. Loaded after the page is up.
- [`public/car3d/car.glb`](public/car3d): the car, a Range Rover Sport. Based on ["Land Rover Range Rover Sport - 2023"](https://sketchfab.com/3d-models/land-rover-range-rover-sport-2023-640826210d2a4be9ae6e638fec1e84fa) by [Unn Interativa](https://sketchfab.com/unninterativa), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (credited in the footer). Modified: the driver's door and its mirror cut free so the door opens on its hinge, the glass split into windshield, front, rear and back groups for tinting (the panoramic roof kept separate and dark), the cabin trim made non-metallic so it shows through clear film, Next Level plates added, paint recolored, scaled to 90%, and the file slimmed and compressed. Land Rover and Range Rover are trademarks of Jaguar Land Rover Limited.

- [`public/car3d/bodies/`](public/car3d/bodies): stand-in cars for the "Your car" picker in the tint and wrap studios, one per body shape, each licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and credited in the footer. Modified the same way as the Range Rover (glass split into tint groups and turned to face outward, paint renamed so the studios can recolor it, Next Level plates, resized to the real car's length, slimmed and compressed):
  - `sedan.glb`: ["Audi A4 L40 TFSI"](https://sketchfab.com/3d-models/audi-a4-l40-tfsi-2643e170ef3749e0ad25d6b72287f4fa) by ItsDiyor
  - `hatch.glb`: ["Volkswagen Golf GTI 2021"](https://sketchfab.com/3d-models/volkswagen-golf-gti-2021-82a55610817646539ce699a6aaa5dda0) by ItsDiyor (hatchbacks and wagons)
  - `coupe.glb`: ["2019 Chevrolet Corvette C8 Stingray"](https://sketchfab.com/3d-models/2019-chevrolet-corvette-c8-stingray-790c40ccff6843eab0b7b4bd18421ff8) by Hari (coupes and convertibles)
  - `pickup.glb`: ["2015 Ford F150 King Ranch Edition"](https://sketchfab.com/3d-models/2015-ford-f150-king-ranch-edition-79ebd5caaf414ab08debc36157dbc878) by David_Holiday (bed toolbox removed)
  - `van.glb`: ["2019 Mercedes-Benz Sprinter"](https://sketchfab.com/3d-models/2019-mercedes-benz-sprinter-5788a290ddb5483fbbd5831aeef829a1) by tonielpro520
  - SUVs and minivans stay on the Range Rover. Each body loads only when a visitor picks a car of that shape. The scene lines every body up with the Range Rover (`nlRR` in shaders.ts), so the wrap designs and the name on the doors land in the same places on all of them.
- [`src/vehicles.ts`](src/vehicles.ts): every car, SUV, pickup and van sold in the US from model year 2000 to 2026 (1,115 models from 70 makes), with the years each was made and the body shape it's shown on. Built from the US government's [NHTSA vPIC](https://vpic.nhtsa.dot.gov/api/) database, with heavy trucks, bare chassis, motorhomes and hearses left out. To add a model, add `Name|shape|years` to its make: shapes are s sedan, h hatchback or wagon, c coupe or convertible, u SUV, p pickup, v van, n minivan; years count from 2000 (`19-26` is 2019 to 2026). The list is its own small file that loads when a studio picker first shows. [`src/components/vehicle-picker.tsx`](src/components/vehicle-picker.tsx) has the Year, Make and Model menus and the background picker (shop light, galaxy, night sky, aurora, sunset or any color, drawn in the sky shader). Both picks are remembered on the visitor's device.
- [`src/lib/car-photos.ts`](src/lib/car-photos.ts) and [`src/components/car-photo.tsx`](src/components/car-photo.tsx): once a visitor picks a car, a real photo of it takes the 3D car's place in the tint and wrap studios, with its name, body type, credit and arrows to the other photos found ([`src/lib/car-photo-view.ts`](src/lib/car-photo-view.ts) keeps both studios on the same photo). Trying a shade, color, design or name, turning the car or "View whole car" brings the 3D car back to show the film; "Show my car's photo" under the menus brings the photo back, and so does picking another car. The visitor's own browser looks the photos up, so no server of ours is involved. The page contacts these sites only for a car the visitor picked, once they reach a studio, and each site sees the visitor's IP address and the car searched for:
  1. [Wikimedia Commons](https://commons.wikimedia.org/), for photos titled with that year, make and model, then other years of the same model.
  2. The model's main photo on English [Wikipedia](https://en.wikipedia.org/), when Commons has nothing within two years.
  3. [Openverse](https://openverse.org/) (free-licensed photos from Flickr and other sites), only when neither has any. Openverse allows each visitor a few searches a day.

  Only photos under licenses that allow business use and changes are shown (Creative Commons BY, BY-SA, CC0 or public domain), each credited with its photographer, license and a link to its page, as those licenses ask. Photos of interiors, engines, badges, toys or crashes, and upright photos, are skipped. A photo may be the closest year found rather than the exact one, and the photo says so ("Photo shows a 2020"). Some cars, mostly rare ones, have no free photo; the card says that too. Car makers' own photos and dealer or magazine photos are copyrighted and aren't used. The NHTSA's car photos are copyrighted by EVOX Images, so they aren't used either.

## Change the words

Every word on the site lives in [`src/content.ts`](src/content.ts): phone, address, hours, services, captions, FAQ and reviews. Edit it, commit, push, and the site rebuilds itself.

- **Add a review:** add `{ quote, stars, source }` to `reviews.items`. Quote reviews word for word.
- **Quote form:** with `quoteEndpoint` empty, the form builds the request and lets the visitor text it to the shop. To receive requests by email instead, sign up for a form service that accepts a POST (Formspree, Basin, Netlify Forms…) and paste its URL into `quoteEndpoint`.
- **Instagram or email:** fill in `instagram` or `email` and they appear in the contact panel.
- **Wrap studio colors:** [`src/wrap-library.ts`](src/wrap-library.ts) holds the 3M 2080 lineup, transcribed from 3M's chart (add a `w(...)` line with the exact code and name to add one, delete its line to drop one), the list of makers in `BRANDS`, and the `ALIKE` list that maps common color names to the closest real 3M films. The other makers' films are in [`src/wrap-brands.ts`](src/wrap-brands.ts), one row per film: code, name, product line, finish, approximate hex, effect, color families, the flip color, and a final `1` where the hex is an estimate. That file loads only when a visitor opens another maker. Where each maker's colors came from:
  - Avery Dennison Supreme Wrapping Film, KPMF K75 and K875, Inozetek and Arlon Premium Color Change: names and codes from each maker's own color card or brochure, colors sampled from it.
  - ORACAL 970RA: names, codes and sRGB values from ORAFOL's own color data, with the special-effect and shift films sampled from ORAFOL's swatch images.
  - HEXIS SKINTAC HX20000: codes from HEXIS's product page and colors sampled from its swatch photos. HEXIS publishes codes there, not names, so the films show by code.
  - TeckWrap, Fedrigoni F-Wrap, Grafityp GrafiWrap and Briteline ColorCAST: names and codes from each maker's own range pages or color card (Briteline also from its distributor, Grimco), colors sampled from their swatch images. Briteline publishes names without codes.
  - VViViD+, Rwraps and CARBINS color PPF: names and codes from the maker's or dealers' listings; their sites don't publish swatch colors in a form that could be read, so the screen color is estimated from the name, and the studio tells the visitor so.
- **Wrap designs and lettering:** the cards (name, tag, blurb, the films each is shown in) are in [`src/wrap-designs.ts`](src/wrap-designs.ts), and so are the lettering styles and colors. Each card's photo is `public/wraps/<id>.webp` (480×300), a shot of the car in that design. Where each design falls on the car is `nlDesign` in [`shaders.ts`](src/three/shaders.ts); the lettering's place on the doors is `TEXT_BOX` in [`scene.ts`](src/three/scene.ts).
- **Tint shades and windows:** the studio's shades and their descriptions are `tintShades` in `content.ts`, and the window names and notes are `studios.tint`. How dark each shade draws follows its VLT (the glass multiplies the light behind it by roughly the film's VLT). The camera framing for each window is `TINT_VIEWS` in `studio.ts`; the chapter's close-up moves are the `tint` keys in `poses.ts`.
- **PPF parts:** the names and notes are in `studios.ppf.parts` in `content.ts`; where each part sits on the car is in `nlParts` in [`shaders.ts`](src/three/shaders.ts), and the camera framing for each is `PARTS` in `studio.ts`.
- **Wrap colors in the chapter:** `chapters.wraps.colors` lists the colors the car goes through, in order: name, finish, code, hex color and `kind` (gloss, metallic, satin, matte or flip). The first is the car before it's wrapped; the chapter grows longer for each color added. The hex values were sampled from the 3M chart, so they're approximate. Every wrap color on the site is a screen approximation; the footer says so and names the makers' trademarks.

## Change the photos and video

Files live in [`public/media`](public/media). Clips are muted H.264 MP4s, 720×900 for the reel and 1280×720 for the film wall, each with a JPEG poster of its first frame. Add a clip to `work.clips` in `src/content.ts` and it gets its own screen on the ring. Strip phone metadata (it includes GPS) before adding new ones, for example, for a portrait phone clip:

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

Vite, React, TypeScript, Tailwind CSS v4, Three.js and GSAP. Fonts: Archivo and JetBrains Mono, bundled with the site.
