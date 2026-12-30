# Basit's portfolio

A short home page, and a page of its own for each section, project and game. Built with React, TypeScript, Vite and Three.js.

    npm install
    npm run dev      # opens on http://localhost:5199
    npm run build    # the finished site goes in dist/
    npm test         # checks the content, pages, rules and services

## How it is organised

| Folder | What is in it |
| --- | --- |
| `src/content/` | Every word, link and picture on the site. Most changes happen only here |
| `src/pages/` | One file for each page, and the list of pages |
| `src/layout/` | What stands around every page: the menu, the ending, the contact rows, Book a call |
| `src/sections/` | The larger pieces a page is built from: the project list, the 3D stage, the demos, the GitHub graph |
| `src/ui/` | Small pieces used in many places: titles, tiles, clips, icons |
| `src/lib/` | Code without a look of its own: scrolling, moving between pages, sounds, live numbers |
| `src/styles/` | One stylesheet for each part, put together in order by `index.css` |
| `api/`, `server/` | The two small online services, and the code they share with `npm run dev` |
| `.github/` | Building and publishing the site on GitHub Pages |
| `scripts/` | What runs before and after a build |
| `cv/` | The facts and designs of my CVs |
| `test/` | The automatic tests |
| `public/` | Pictures, clips, 3D files, certificates and CVs, served as they are |

## Where things are

- The list of pages, with the title and description of each: `src/pages/index.tsx`. The pages themselves: `src/pages/`
- Moving between pages and the Back button: `src/lib/route.ts`. The coloured sheet between the main pages: `src/lib/curtain.ts`
- The case study of each project and game (the problem, what I built, the hard part, choices, pictures, the result, what's missing): `src/content/work.ts`, pictures in `public/media/work/`
- A video I posted, shown on a case study: `reel` in `src/content/work.ts`, drawn by `src/ui/Reel.tsx`
- Projects, games, 3D models, links and certificates: `src/content/data.ts`. The project list and its previews are made from the same file.
- The giant page titles and the Blender models standing on them: `src/ui/Big.tsx`, pictures in `public/media/props/`. The site's colours, from my Rubik's cube, are at the top of `src/styles/base.css`
- The rows of facts, the clock and the visitor counter: `src/layout/Facts.tsx`
- The project diagrams: `src/sections/Flow.tsx` draws them, the steps are in `src/content/data.ts`
- The list you can point at: `src/sections/ProjectList.tsx`. Sounds: `src/lib/sound.ts`
- The project cards and the wall of simulations that slide sideways as you scroll: `src/sections/Ride.tsx`. The simulations are listed in `scenes` in `src/content/data.ts`, clips in `public/media/sims/`, Blender files in [blender-3d-models](https://github.com/Basit0012/blender-3d-models)
- The floating menu: `src/layout/Island.tsx`. My picture on the About page: `public/media/me.webp`
- The 3D section: `src/sections/Stage.tsx` and `src/sections/stage3d.ts`, files in `public/media/3d/`. The table's light and shadow were worked out in Blender and saved as pictures (`baked` in `src/content/data.ts`)
- Book a call: write my cal.com name in `links.call` in `src/content/data.ts`. Until then the buttons stay hidden online, and `npm run dev` shows a practice calendar that sends nothing. The code is in `src/layout/calls.ts` and `src/layout/Call.tsx`
- The tab icon frames: `src/favicon/`
- "Try it here", the game systems running in the browser: `src/sections/Inside.tsx` and `src/sections/demos/`. `relic.ts` holds the rules moved from the C# code
- My CVs: every fact is written once in `cv/facts.mjs`, and each CV picks from it. There are two designs: mine, and a plain black-and-white one for companies that sort CVs with software. `node cv/build.mjs` makes the PDFs in `public/cv/` with Chrome or Edge, and refuses if one runs over a page. `src/content/data.ts` lists the ones to download

## What moves the page

Each library has one job, and loads only when a visitor gets near it. With reduced motion switched on, everything simply stands in place.

| Library | Its job | File |
| --- | --- | --- |
| [Lenis](https://github.com/darkroomengineering/lenis) | Smooth scrolling | `src/lib/hooks.ts` |
| [GSAP](https://gsap.com) | Lights a text up word by word as you scroll through it | `src/ui/light.ts`, `src/ui/Lit.tsx` |
| [Motion](https://motion.dev) | The Blender shelf on the home page | `src/sections/Shelf.tsx` |
| [Anime.js](https://animejs.com) | The GitHub year arriving, and the wave when a day is pressed | `src/sections/wave.ts` |
| [React Spring](https://react-spring.dev) | The letters of my name at the end of every page | `src/layout/Name.tsx` |
| [AutoAnimate](https://auto-animate.formkit.com) | The project list finding its new order when a group is picked | `src/sections/ProjectList.tsx` |
| [React Bits](https://reactbits.dev) | Buttons that lean towards the mouse | `src/ui/borrowed/Magnet.tsx` |
| [Motion Primitives](https://motion-primitives.com) | The rolling digits | `src/ui/borrowed/SlidingNumber.tsx` |
| [Magic UI](https://magicui.design) | The two belts of tools on About | `src/ui/borrowed/Marquee.tsx` |

The controller on the Games page is mine too, and it copies a real one that is plugged in. Every part is written as a formula: `python scripts/controller/build.py` turns them into `public/media/3d/controller.glb`, with its shadows worked out in Blender. `src/sections/controller3d.ts` lights and moves it with [three.js](https://threejs.org). `public/media/controller.webp` is the picture shown until it has loaded.

## What updates by itself

`api/github.mjs` asks GitHub for the contribution graph, the "Updated" dates and new public repos. A new repo joins the project list once it has a description and a main language. Texts, pictures and diagrams are changed by hand in `src/content/data.ts` and `src/content/work.ts`.

## Tests

`npm test` needs nothing but Node and takes a few seconds. It never talks to GitHub, cal.com or a database: those are played by stand-ins.

| File in `test/` | What it checks |
| --- | --- |
| `content.test.mjs` | Every picture, clip, 3D file, CV and link is there, and nothing private is |
| `pages.test.mjs` | Titles, headings, names of buttons and links on every page, as search engines and screen readers get them |
| `flow.test.mjs` | The project diagrams: every arrow joins two boxes, and the dot can walk through them |
| `relic.test.mjs`, `demos.test.mjs` | The game rules moved from C#, and the two flat demos |
| `calls.test.mjs` | Book a call, against a pretend cal.com |
| `visitors.test.mjs`, `github.test.mjs` | The two online services: what they accept, and what happens when the other side is down |
| `colours.test.mjs` | Words are easy to read on every colour (WCAG AA) |
| `cv.test.mjs` | The facts behind the CVs |
| `built/site.test.mjs` | The finished site in `dist/`, after `npm run build`: `npm run test:build` |

GitHub runs all of them after every push (`.github/workflows/check.yml`), and the publishing workflow stops if one fails.

## Putting it online

`.github/workflows/publish.yml` builds the site and publishes it on GitHub Pages at my own address (Settings > Pages > Custom domain). The site has to sit at the top of an address, so the workflow stops if no domain is connected. GitHub Pages can't run `api/`, so there the GitHub numbers come from the last build.

## The visitor counter

`api/visitors.mjs` counts each browser once and shows how many people are here now. `npm run dev` keeps its own count on this computer. Online it needs an Upstash Redis database connected to the project on Vercel. Until then the row stays empty. On GitHub Pages, which runs no code, the row is left out.

## Search engines

The build writes every page into its own HTML file, with a title, a description, a share picture (`public/share.jpg`), structured data and `robots.txt`. The canonical link and `sitemap.xml` need the site's address: the publishing workflow gives it, anywhere else set `SITE_URL` when building.

## Credits

The skill drawings use [hairline](https://github.com/lucasmarkes/hairline) (MIT). The menu is based on [this component](https://21st.dev/@themeocean/components/floating-glassmorphic-navbar-with-morphing-pill-indicator) from 21st.dev.
