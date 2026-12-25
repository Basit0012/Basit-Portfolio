# Basit's portfolio

A short home page, and a page of its own for each section, project and game. Built with React, TypeScript, Vite and Three.js.

    npm install
    npm run dev      # opens on http://localhost:5199
    npm run build    # the finished site goes in dist/

## Where things are

- The list of pages, with the title and description of each: `src/pages.tsx`. The pages themselves: `src/pages/`
- Moving between pages and the Back button: `src/route.ts`. The coloured sheet between the main pages: `src/curtain.ts`
- The case study of each project and game (the problem, what I built, the hard part, choices, pictures, the result, what's missing): `src/work.ts`, pictures in `public/media/work/`
- Projects, games, 3D models, links and certificates: `src/data.ts`. The project list and its previews are made from the same file.
- The giant page titles and the Blender models standing on them: `src/Big.tsx`, pictures in `public/media/props/`. The site's colours, from my Rubik's cube, are at the top of `src/styles.css`
- The rows of facts, the clock and the visitor counter: `src/Facts.tsx`
- The project diagrams: `src/Flow.tsx` draws them, the steps are in `src/data.ts`
- The list you can point at: `src/ProjectList.tsx`. Sounds: `src/sound.ts`
- The project cards and the wall of simulations that slide sideways as you scroll: `src/Ride.tsx`. The simulations are listed in `scenes` in `src/data.ts`, clips in `public/media/sims/`, Blender files in [blender-3d-models](https://github.com/Basit0012/blender-3d-models)
- The floating menu: `src/Island.tsx`. My picture on the About page: `public/media/me.webp`
- The 3D section: `src/Stage.tsx` and `src/stage3d.ts`, files in `public/media/3d/`. The table's light and shadow were worked out in Blender and saved as pictures (`baked` in `src/data.ts`)
- Book a call: write my cal.com name in `links.call` in `src/data.ts`. Until then the buttons stay hidden online, and `npm run dev` shows a practice calendar that sends nothing. The code is in `src/calls.ts` and `src/Call.tsx`
- The tab icon frames: `src/favicon/`
- "Try it here", the game systems running in the browser: `src/Inside.tsx` and `src/demos/`. `relic.ts` holds the rules moved from the C# code
- My CVs: every fact is written once in `cv/facts.mjs`, and each CV picks from it. There are two designs: mine, and a plain black-and-white one for companies that sort CVs with software. `node cv/build.mjs` makes the PDFs in `public/cv/` with Chrome or Edge, and refuses if one runs over a page. `src/data.ts` lists the ones to download

## What moves the page

Each library has one job, and loads only when a visitor gets near it. With reduced motion switched on, everything simply stands in place.

| Library | Its job | File |
| --- | --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis) | Smooth scrolling | `src/hooks.ts` |
| [GSAP](https://gsap.com) | Lights a text up word by word as you scroll through it | `src/light.ts`, `src/Lit.tsx` |
| [Motion](https://motion.dev) | The Blender shelf on the home page | `src/Shelf.tsx` |
| [Anime.js](https://animejs.com) | The GitHub year arriving, and the wave when a day is pressed | `src/wave.ts` |
| [React Spring](https://react-spring.dev) | The letters of my name at the end of every page | `src/Name.tsx` |
| [AutoAnimate](https://auto-animate.formkit.com) | The project list finding its new order when a group is picked | `src/ProjectList.tsx` |
| [Rive](https://rive.app) | The controller on the Games page, which copies a real one | `src/Controller.tsx` |
| [React Bits](https://reactbits.dev) | Buttons that lean towards the mouse | `src/borrowed/Magnet.tsx` |
| [Motion Primitives](https://motion-primitives.com) | The rolling digits | `src/borrowed/SlidingNumber.tsx` |
| [Magic UI](https://magicui.design) | The two belts of tools on About | `src/borrowed/Marquee.tsx` |

I drew the controller in code: `node scripts/controller.mjs` writes `public/media/controller.riv`. Where its buttons sit is in `src/spots.ts`. `public/media/controller.webp` is the picture shown until it has loaded.

## What updates by itself

`api/github.mjs` asks GitHub for the contribution graph, the "Updated" dates and new public repos. A new repo joins the project list once it has a description and a main language. Texts, pictures and diagrams are changed by hand in `src/data.ts` and `src/work.ts`.

## The visitor counter

`api/visitors.mjs` counts each browser once and shows how many people are here now. `npm run dev` keeps its own count on this computer. Online it needs an Upstash Redis database connected to the project on Vercel. Until then the row stays empty.

## Search engines

The build writes every page into its own HTML file, with a title, a description, a share picture (`public/share.jpg`), structured data and `robots.txt`. The canonical link and `sitemap.xml` need the site's address: Vercel gives it, anywhere else set `SITE_URL` when building.

## Credits

The skill drawings use [hairline](https://github.com/lucasmarkes/hairline) (MIT). The menu is based on [this component](https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator) from 21st.dev.
