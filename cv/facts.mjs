/**
 * Everything my CVs can say, written once. Each CV picks from here, so the facts and dates are the same in all of them.
 * This repo is public: no phone number, address or grades in this file.
 */
export const me = {
  name: 'Md Abdul Basit',
  place: 'Hyderabad, India',
  open: 'Open to remote and relocation',
  email: 'basitworks144@gmail.com',
  links: [
    ['basitx.me', 'https://basitx.me/'],
    ['GitHub', 'https://github.com/Basit0012'],
    ['LinkedIn', 'https://www.linkedin.com/in/md-abdul-basit18/'],
  ],
}

const code = (repo) => ['Code', `https://github.com/Basit0012/${repo}`]

/**
 * The first points are the strongest: a one-page CV takes as many as it has room for, the master takes them all.
 * `did` is the same work in the way big tech companies read it: what I did first, then how, then the number that shows it.
 */
export const projects = {
  metriverify: {
    name: 'MetriVerify', what: 'Certification platform, team capstone', when: 'Dec 2026', tech: 'TypeScript, React, Express, PostgreSQL (Supabase)',
    links: [['Live', 'https://metriverify-fawn.vercel.app'], code('Capstone-149')],
    points: [
      'Takes a shop’s weighing scale from application to inspection, approval and a signed certificate that anyone can check by scanning its QR code.',
      'The database refuses an approval by the officer who did the inspection, so calling the API directly can’t get around it.',
      'Each QR code carries an HMAC-SHA256 signature. Change one detail and the scan fails.',
      '259 automated tests, 224 of them on the API, plus a full run as four roles. CI runs them on every push to main.',
      'Row-level security decides which records each of the five roles can see.',
      'Sends three reminders before a certificate runs out.',
    ],
    did: [
      'Built a platform that takes a weighing scale from application to inspection to signed certificate, for five roles.',
      'Enforced approval rules in PostgreSQL: no officer can approve a case they inspected, even through the API.',
      'Made certificates tamper-evident with HMAC-SHA256-signed QR codes: any changed detail fails the scan.',
      'Wrote 259 automated tests, 224 of them on the API, run by GitHub Actions CI on every push to main.',
    ],
  },
  hostel: {
    name: 'Hostel Allocation', what: 'University housing portal, two-person team, most of the code mine', when: 'Sep – Dec 2026', tech: 'Python, Django, PostgreSQL, React, TypeScript',
    links: [code('Hostel-Allocation-and-Roommate-Matching')],
    points: [
      'Two students can ask for the same bed in the same second. Row locks and a database constraint make sure only one gets it.',
      'Matches roommates on seven weighted habits. The same answers always give the same score, and it can be explained.',
      '201 automated tests cover the matching, the bed locks and who may see what.',
      'A group is allotted together or not at all, so nobody ends up split from their friends.',
      'Covers 14 hostels down to each bed, with drawn floor plans, gate passes, a repairs desk and an audit log.',
    ],
    did: [
      'Prevented double booking of a bed requested twice at once, using row locks and a database constraint.',
      'Designed a roommate-matching algorithm over seven weighted habits that gives repeatable, explainable scores.',
      'Modelled 14 hostels down to each bed, and covered matching, locking and permissions with 201 automated tests.',
    ],
  },
  delvo: {
    name: 'Delvo', what: 'AI research assistant, built alone', when: 'Sep – Dec 2026', tech: 'Node.js, Express, MongoDB, Socket.IO, LangChain',
    links: [code('Delvo-Conversational-AI-Research-Assistant')],
    points: [
      'An LLM agent that decides whether to answer from memory, search the web or read your files, and streams the answer with numbered sources.',
      'Every source number is checked against what it really found, and the ones that point to nothing are removed.',
      '94 server tests that run without an API key, using a stand-in model and a database in memory.',
      'Files stay in their own chat: the model has no way to ask for another chat’s files.',
    ],
    did: [
      'Built an LLM agent that picks between memory, web search and uploaded files (RAG), and streams cited answers.',
      'Removed citations that point to nothing by checking every source number against the results the agent retrieved.',
      'Wrote 94 server tests that run without an API key, using a stand-in model and an in-memory database.',
    ],
  },
  agent: {
    name: 'Investment Research Agent', what: 'Internship assignment', when: '2026', tech: 'Next.js, TypeScript, LangGraph',
    links: [],
    points: [
      'One AI argues for a company, one argues against, and a third judges. Running both sides at once cut a run from 12–15 seconds to 6–8.',
      'Every answer has to match a Zod schema, or the agent is told what was wrong and tries again.',
    ],
    did: [
      'Halved run time, from 12–15 s to 6–8 s, by running two opposing research agents in parallel.',
      'Validated every model answer against a Zod schema, with automatic retries that tell the model what was wrong.',
    ],
  },
  os: {
    name: '2AM OS', what: 'Mac-style desktop in the browser, made with AI coding help', when: 'Dec 2026', tech: 'React, JavaScript, Vite, Sass, Motion',
    links: [['Live', 'https://2am-os.vercel.app'], code('2AM-OS')],
    points: [
      'Twelve apps in windows that drag, resize and shrink into the dock. Each one’s code loads only when it’s needed.',
      'Blurring the wallpaper once, instead of on every frame, cut the heaviest scene from 41 to 17 ms a frame.',
      'Works from the keyboard, on phones and with reduced motion, and goes live on Vercel with every push.',
    ],
    did: [
      'Built a desktop of 12 lazy-loaded apps with draggable, resizable windows that also work by keyboard and on phones.',
      'Cut frame time in the heaviest scene from 41 to 17 ms by replacing live background blur with a pre-blurred image.',
    ],
  },
  // The repo is private, so there is no code link
  awaaz: {
    name: 'Awaaz Mat Kar', what: 'Multiplayer 3D browser game in development, made with AI coding help', when: 'Dec 2026', tech: 'Three.js, TypeScript, Node.js, Colyseus, Blender',
    links: [],
    points: [
      'Up to ten people play hide and seek as objects in an Indian wedding house, with bots in the empty places.',
      'The server decides every move and hit, and never tells a hunter’s browser which object is a player.',
      'In a load test on my laptop, one processor core carried 30 full rooms, which is 300 players.',
      'More than 90 automated tests, one of them a whole match with a 150 ms delay and 2% packet loss.',
    ],
    did: [
      'Built a 3D prop hunt for up to 10 players a room in Three.js, with a server that decides every move and hit.',
      'Carried 300 simulated players in 30 rooms on one processor core in a load test on a laptop.',
      'Wrote 90+ automated tests, one of them a whole match with a 150 ms delay and 2% packet loss.',
      'Limited cheating by never telling a hunter’s browser which object is a player.',
    ],
  },
  rental: {
    name: 'Vehicle Renting System', what: 'Console app', when: 'Aug 2026', tech: 'C++17, no outside libraries',
    links: [code('Rental-Vehicle-System')],
    points: [
      'Eight classes in 1,500 lines, with cars, bikes and trucks built on one abstract class and held by smart pointers.',
      'A vehicle that was ever rented can’t be deleted, so old receipts always make sense.',
    ],
    did: [
      'Designed eight classes in 1,500 lines of C++17, using an abstract base class, polymorphism and smart pointers.',
      'Protected rental history by blocking deletion of any vehicle that was ever rented.',
    ],
  },
  hallway: {
    name: 'The Endless Hallway', what: 'First-person horror', when: 'Sep – Dec 2026', tech: 'Unity 6, C#, URP, Unity Test Framework, Blender',
    links: [['Video', 'https://github.com/Basit0012/Game/blob/feat/production-vertical-slice/docs/the-endless-hallway-gameplay.mp4'], ['Code', 'https://github.com/Basit0012/Game/tree/feat/production-vertical-slice']],
    points: [
      'Walk one hotel corridor eight times, spot what changed, and turn back or go on. Plays through to both endings.',
      'The enemy has six states and checks whether you can see it: the camera’s view first, then rays to rule out walls.',
      'A director tracks the tension and picks the next scare to fit. Scares are ScriptableObjects, tuned without code.',
      '147 automated tests over gameplay, AI, saving and UI, all passing.',
      'Runs at 99 to 172 frames a second in the five areas I measured, with LOD groups, light probes and baked light.',
      '24 editor scripts of its own set up the hotel, the sound and the doors, so a level is rebuilt with a click.',
      'JSON saves keep a backup file, so a damaged one can be recovered.',
    ],
    did: [
      'Built a first-person horror game in Unity 6, playable from start to both endings over eight changing corridor loops.',
      'Implemented a six-state enemy AI that knows when it is seen, using a camera-view test, then raycasts.',
      'Reached 99–172 fps in the five areas measured, using LOD groups, light probes and baked lighting.',
      'Automated level building with 24 custom Unity editor scripts for rooms, doors, lighting and audio.',
      'Wrote 147 automated tests over gameplay, AI, saving and UI, all passing.',
      'Created a director that tracks tension and picks the next scare, tuned without code in ScriptableObjects.',
    ],
  },
  magma: {
    name: 'Magma Ridge', what: 'Off-road driving, university project', when: 'Sep 2026', tech: 'Unity 6, C#, URP, Rigidbody physics',
    links: [['Video', 'https://github.com/Basit0012/Magma-Ridge-Off-Road-Simulator/blob/main/docs/magma-ridge-gameplay.mp4'], code('Magma-Ridge-Off-Road-Simulator')],
    points: [
      'A 1,450 kg 4×4 on WheelColliders, each wheel on its own spring and damper, with the weight 45 cm lower so it rolls less.',
      'The lava, the seven gates and the HUD talk through events, so no part needs to know the others.',
    ],
    did: [
      'Built a 1,450 kg 4×4 on WheelColliders, with its centre of mass 45 cm lower to reduce rollovers.',
      'Decoupled the hazards, seven checkpoints and HUD with C# events, so no system references another.',
    ],
  },
  relic: {
    name: 'Relic Dash', what: 'Third-person chase, university project', when: 'Nov 2026', tech: 'Unity 6, C#, NavMesh, HLSL, Cinemachine',
    links: [code('Game-Navmesh')],
    points: [
      'The island is made from Perlin noise when the game starts, and the NavMesh is built on it before the enemy is let go.',
      'A behaviour tree catches, chases or patrols, and two HLSL shaders draw the water and the relics.',
    ],
    did: [
      'Generated the island from Perlin noise at run time, and built the NavMesh on it before the enemy starts to move.',
      'Implemented a behaviour tree for catch, chase and patrol, and wrote two HLSL shaders for the water and relics.',
    ],
  },
  hollow: {
    name: 'Hollow Loop', what: 'Short horror story, made in a week', when: 'May 2026', tech: 'Unity 6, C#',
    links: [code('HollowLoop')],
    points: ['A taxi drives itself to a village that is on no map, then hands control to the player halfway through the story.'],
    did: [
      'Built a story game in one week that moves from a self-driving taxi ride to free player control halfway through.',
    ],
  },
  blender: {
    name: 'Blender', what: 'Models, simulations and animation', when: '2026', tech: 'Blender 5, Cycles',
    links: [['Models', 'https://github.com/Basit0012/blender-3d-models'], ['Film', 'https://www.youtube.com/watch?v=4lvplNIqsPE']],
    points: [
      'Modelled Rubik’s cubes, a chess set and a perfume bottle, and the hotel, doors and lift for The Endless Hallway.',
      'Practised cloth, fluid, soft-body and ocean simulation, and lit and animated a night street scene.',
    ],
    did: [
      'Modelled Rubik’s cubes, a chess set and a perfume bottle, plus the hotel, doors and lift for The Endless Hallway.',
    ],
  },
}

export const skills = {
  languages: ['Languages', 'Python, TypeScript, JavaScript, C++, C#, SQL'],
  web: ['Web', 'React, Node.js, Express, Django, REST APIs, Socket.IO, Three.js'],
  data: ['Data', 'PostgreSQL, MongoDB, Supabase'],
  ai: ['AI', 'LLM agents, RAG, semantic search, LangChain, LangGraph, AI coding assistants'],
  testing: ['Testing and tools', 'pytest, Vitest, Playwright, Git, CI/CD (GitHub Actions), Docker, Postman'],
  code: ['Programming', 'C#, C++, HLSL, gameplay programming, OOP, state machines, behaviour trees, events'],
  unity: ['Unity', 'Unity 6, URP, physics, NavMesh, Animator, UI (uGUI), Input System, ScriptableObjects, editor tools'],
  tools: ['Tools', 'Git, GitHub, Unity Test Framework, performance optimisation (LOD, baked lighting), AI coding assistants'],
  art: ['3D', 'Blender (modelling, lighting, animation, simulation)'],
  networking: ['Networking', 'TCP/IP, local area networks (coursework and certificates)'],
}

export const education = { name: 'Lovely Professional University', what: 'B.Tech in Computer Science and Engineering, final year', when: 'Aug 2023 – May 2027', study: 'Data structures and algorithms, operating systems, computer networks, databases, OOP' }

export const training = {
  dsa: ['Data Structures and Algorithms, 70 hours', 'CipherSchools', 'Jun – Jul 2025'],
  oci: ['Oracle Cloud Infrastructure AI Foundations Associate', 'Oracle', 'May 2026'],
  odp: ['Oracle Data Platform Foundations Associate', 'Oracle', 'May 2026'],
  ux: ['User Experience (UX) Design Principles, one-day workshop', 'World Technocon at IIT Roorkee', '2025'],
  comms: ['Computer Communications Specialization, 4 courses', 'University of Colorado, Coursera', 'Nov 2024'],
  google: ['The Bits and Bytes of Computer Networking', 'Google, Coursera', 'Sep 2024'],
}

export const solved = 'Solved more than 195 problems on LeetCode and GeeksforGeeks, mostly in C++.'

/** Which parts go into each CV. `[project, points]` is how many of its points to use. */
export const cvs = {
  software: {
    title: 'Software Developer',
    about: 'Final-year computer science student who builds web systems and tests the parts that usually break: two people pressing the button at once, a certificate someone edited, a source an AI made up. Available now for an internship.',
    skills: ['languages', 'web', 'data', 'ai', 'testing'],
    projects: [['metriverify', 3], ['hostel', 3], ['delvo', 2], ['awaaz', 2], ['os', 1]],
    training: ['dsa', 'oci', 'odp'],
    solved: true,
  },
  games: {
    title: 'Unity Game Developer',
    about: 'Final-year computer science student who builds 3D games in Unity 6 and C#: enemies that know when you’re looking, cars that would rather roll over, and tests that keep both honest. Available immediately for an internship or junior role.',
    skills: ['code', 'unity', 'tools', 'art'],
    projects: [['hallway', 4], ['awaaz', 2], ['magma', 2], ['relic', 2], ['hollow', 1]],
    note: 'My own projects, made with AI coding help. Some models, animations and sounds are by other people.',
    beside: [['blender', 1]],
    training: ['dsa'],
    solved: true,
  },
  // The same two in the plain layout big tech companies ask for: `page: 'plain'` in build.mjs
  softwarePlain: {
    page: 'plain', title: 'Software Engineer',
    skills: ['languages', 'web', 'data', 'ai', 'testing'],
    projects: [['metriverify', 4], ['hostel', 3], ['delvo', 3], ['awaaz', 2], ['agent', 1], ['os', 1], ['rental', 1]],
    training: ['dsa', 'oci', 'odp'],
    solved: true,
  },
  gamesPlain: {
    page: 'plain', title: 'Unity Game Developer',
    skills: ['code', 'unity', 'tools', 'art'],
    projects: [['hallway', 5], ['awaaz', 3], ['magma', 2], ['relic', 2], ['hollow', 1], ['blender', 1], ['rental', 1]],
    note: 'My own projects, made with AI coding help. Some models, animations and sounds are by other people.',
    training: ['dsa'],
    solved: true,
  },
  // For web and server jobs at game companies: the multiplayer server first, one Unity game to show I make games too
  fullStackGames: {
    page: 'plain', title: 'Full-Stack Developer',
    skills: ['languages', 'web', 'data', 'testing', 'unity', 'ai'],
    projects: [['awaaz', 4], ['metriverify', 4], ['hostel', 3], ['delvo', 2], ['hallway', 3]],
    note: 'The Endless Hallway was also made with AI coding help. Some of its art and sounds are by other people.',
    training: ['dsa', 'oci', 'odp'],
    solved: true,
  },
}
