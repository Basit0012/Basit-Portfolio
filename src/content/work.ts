/** The case study of each project and game, for its own page. Every fact here comes from that project's code or README. */
import type { Posted } from '../ui/Reel'

type Shot = { src: string; alt: string; says: string }
type Story = {
  /** Whose work it is. */
  role: string
  numbers: [value: string, meaning: string][]
  /** For a game, the idea behind it. */
  problem: string[]
  /** A video of it that I posted. */
  reel?: Posted
  built: [part: string, what: string][]
  hard: { title: string; text: string[] }
  choices: [what: string, why: string][]
  /** The first one is the big picture at the top. */
  shots: Shot[]
  /** Where it stands today. */
  result: string[]
  missing: string[]
}

const shot = (name: string, alt: string, says: string): Shot => ({ src: `/media/work/${name}.webp`, alt, says })

export const stories: Record<string, Story> = {
  metriverify: {
    role: 'Final-year team capstone',
    numbers: [
      ['259', 'automated tests, 224 of them on the API'],
      ['5', 'roles, each with its own rights'],
      ['3', 'reminders before a certificate runs out'],
    ],
    problem: ['A shop’s weighing scale has to be inspected, and the proof is a certificate. On paper, that proof is weak. The customer at the counter can’t tell whether it’s real, still in date, or meant for that scale.'],
    built: [
      ['For merchants', 'Register a scale, apply online, follow each step and download the certificate as a PDF.'],
      ['For officers', 'A checklist, measurements and photos, recorded on site. Then a different person decides.'],
      ['For the directorate', 'Assign officers by area, invite staff, and read a log of every decision. Nobody can edit or delete its lines.'],
      ['For everyone else', 'A public check that needs no account, only a phone.'],
    ],
    hard: {
      title: 'An officer must never approve their own inspection',
      text: [
        'Hiding the Approve button isn’t enough, because anyone who is signed in can call the API without the button. So the rule lives in the database. The function that records a decision locks the case, compares the approver with the officer who inspected it, and refuses if they’re the same person.',
        'The API also talks to the database as the person who is signed in. PostgreSQL itself decides which rows they can see, so a mistake in the API can’t show one shop’s records to another.',
      ],
    },
    choices: [
      ['A seal inside the QR code', 'It’s an HMAC-SHA256 signature over the certificate number, the scale’s serial number and the expiry date. Change any of the three and the scan fails.'],
      ['Keys that can be replaced', 'Each certificate remembers which key signed it. A new key can take over and the old certificates still check out.'],
      ['Status worked out at the scan', 'Valid, expired or revoked comes from today’s date and the live record, so old paper can’t claim to be current.'],
      ['Two numbers to look one up', 'You need the certificate number and the serial number, so nobody can browse the register one number at a time.'],
    ],
    shots: [
      shot('mv-home', 'MetriVerify home page with a sample certificate, its QR code and a form to check one', 'Anyone can check a certificate, with no account'),
      shot('mv-valid', 'A certificate check that says Valid, with the certificate’s details', 'A certificate that checks out'),
      shot('mv-tampered', 'A certificate check that says Could not be verified, in red', 'The same one with its QR code changed'),
      shot('mv-inspect', 'An officer’s inspection form with a pass or fail checklist', 'The officer’s checklist, filled in on site'),
      shot('mv-review', 'The inspection results next to an Approve or Reject decision', 'A different person makes the decision'),
    ],
    result: ['It’s live. The whole journey, from registering a scale to scanning its certificate, also runs as an automated test that plays four different roles.', 'It began as a MongoDB and JavaScript prototype, and was rebuilt in ten phases on TypeScript and PostgreSQL.'],
    missing: ['The API runs on a free server that sleeps after about 15 minutes without visitors, so the first request can take around 50 seconds.'],
  },

  'hostel-allocation': {
    role: 'Built with one teammate. I wrote most of the code',
    numbers: [
      ['201', 'automated tests'],
      ['14', 'hostels, mapped down to each bed'],
      ['7', 'habits in every match score'],
    ],
    problem: ['A hostel allotment has to get two things right: the bed, and the person in the next one. A list that only counts beds settles the first and leaves the second to luck.'],
    built: [
      ['For students', 'Seven questions, a list of good matches, a group of two to four, and an application with up to three choices.'],
      ['For wardens', 'Applicants and beds, for their own hostels only.'],
      ['For administrators', 'Rooms, students and allotments, with a log of who did what and when.'],
      ['After moving in', 'Gate passes with a QR code, and a desk for repairs.'],
    ],
    hard: {
      title: 'Two people, one bed, the same second',
      text: [
        'To give out a bed, the system first looks for a free one. If two requests look at the same moment, both can find the same bed. So the search locks the beds it is looking at. The second request has to wait, looks again, and takes the next free bed or joins the waiting list.',
        'There’s a second guard behind it. The database refuses two active allotments for one bed, and two beds for one student. The tests try to break both rules.',
      ],
    },
    choices: [
      ['No AI in the matching', 'Seven answers and seven fixed weights, with sleep counting most at 22%. The same two students always get the same score, and it can be explained.'],
      ['Groups move together', 'All the beds for a group are claimed in one step. If the room is one bed short, nobody is moved.'],
      ['Answers stay private', 'Other students see one match percentage. They never see how you answered.'],
      ['A drawn floor plan', 'Each floor is an SVG with its corridor, doors and beds, so you can see which beds are free before you choose.'],
    ],
    shots: [
      shot('hostel-home', 'The portal’s home page, with a hanging sign for each boys’ and girls’ hostel and its number of free beds', 'Every hostel, with its free beds'),
      shot('hostel-plan', 'A floor plan with eight rooms along a corridor and the beds drawn in each', 'The floor plan. Yellow beds are free'),
      shot('hostel-match', 'Three possible roommates with match scores of 95, 76 and 39 percent', 'Possible roommates, best match first'),
      shot('hostel-room', 'A student’s page showing room 101, bed A, with gate passes and room repairs', 'After allotment: gate passes and repairs'),
    ],
    result: ['It’s live, with demonstration data for all 14 hostels. The 201 tests check the matching, the bed locks and who is allowed to see what.'],
    missing: ['All its hostel, room and fee records are demonstration data.', 'The bed lock needs PostgreSQL. On the simple SQLite setup for trying it out, only the second guard protects the beds.'],
  },

  delvo: {
    role: 'Built alone',
    numbers: [
      ['3', 'ways to answer: from memory, the web or your files'],
      ['94', 'tests written for the server'],
      ['60 s', 'at most for each call to the model'],
    ],
    problem: ['A chatbot sounds just as sure when it’s wrong. To trust an answer, you need to see where each fact came from and open that page yourself.'],
    built: [
      ['An agent with a choice', 'It decides whether to answer from memory, search the web or read your files.'],
      ['Search by meaning', 'It finds the passage about your question, even when the file uses other words.'],
      ['Accounts', 'Sign in with an email and a password, and keep separate chats.'],
    ],
    hard: {
      title: 'Sources that can’t be made up',
      text: [
        'A language model will happily write “[4]” when there were only three sources. So the model doesn’t get the last word. Each page or passage it finds gets a number for that answer, and the same page found twice keeps one number.',
        'When the answer is finished, every number in the text is checked against that list. The ones that point to nothing are taken out, and the rest are renumbered in the order you read them.',
      ],
    },
    choices: [
      ['Files stay in their own chat', 'The file search is tied to one chat when it’s created. The model has no way to ask for another chat’s files.'],
      ['You see it working', 'Answers arrive over a WebSocket as they’re written, with a line that says when it’s searching.'],
      ['Tests without the real model', 'They use a stand-in model and a database in memory, so they need no key and cost nothing to run.'],
    ],
    shots: [
      shot('delvo-home', 'Delvo’s start page: Ask a hard question. Read the sources', 'The start page'),
      shot('delvo-answer', 'A sample answer about the northern lights with three numbered sources beside it', 'Its sample answer. Each number is a page you can open'),
    ],
    result: ['It works from question to cited answer, with 94 tests on the server. You can run it on your own computer with two API keys.'],
    missing: ['There’s no public demo yet.', 'Passkeys and company sign-in are planned but not built.'],
  },

  'investment-research-agent': {
    role: 'Made for an internship assignment',
    numbers: [
      ['6–8 s', 'to a verdict, down from 12–15 s one step at a time'],
      ['4', 'AI steps: research, for, against, judge'],
      ['2', 'extra tries when an answer comes back in the wrong shape'],
    ],
    problem: ['Ask one AI about a company and you get one confident answer. You never hear the case against it, or how sure it really is.'],
    built: [
      ['Research first', 'A live web search collects the facts about the company you name.'],
      ['Then an argument', 'One side says why to invest. The other says why not.'],
      ['Then a verdict', 'A judge reads both and says invest or pass, with how confident it is.'],
    ],
    hard: {
      title: 'Keeping the two sides from swaying each other',
      text: [
        'If the side against could read the side for, it would start replying to it. So the work splits after the research. Both sides get the same facts at the same time, and neither sees what the other wrote. The judge waits for both.',
        'Splitting it also halved the wait, because the two slowest steps now run together.',
      ],
    },
    choices: [
      ['Server-sent events', 'Progress only travels one way, from the server to the page. That needs no WebSocket and no server that stays on all day.'],
      ['Answers checked before use', 'Every AI answer has to match a Zod schema. If it doesn’t, the agent is told what was wrong and tries again.'],
      ['A failed search isn’t the end', 'If the web search breaks or runs out of quota, the run carries on with what it has.'],
    ],
    shots: [
      shot('agent-home', 'The agent’s page, with a box for a company name and its five steps below', 'Type a company name to start'),
      shot('agent-steps', 'The steps drawn as a chart, with two sample verdicts under it', 'The steps, and two sample verdicts'),
    ],
    result: ['A full run takes 6–8 seconds instead of 12–15, and you watch each step finish on the page.'],
    missing: ['The code isn’t public yet.', 'It gives you two arguments and an opinion. It isn’t financial advice.'],
  },

  '2am-os': {
    role: 'Made alone, with AI coding help',
    numbers: [
      ['12', 'apps, and none asks you to sign in'],
      ['17 ms', 'a frame in the heaviest scene, down from 41 ms'],
      ['6 ms', 'a frame while the dock moves, down from 18 ms'],
    ],
    problem: ['A CV says what I can do. It doesn’t say what I watch, where I grew up or what’s playing at 2 in the morning. I wanted a place for that, and one you’d enjoy poking around in.'],
    reel: {
      video: '/media/os-skills.mp4',
      poster: '/media/os-skills.webp',
      alt: 'The 2AM OS desktop with the Trash open and a Skills folder in it, under the words: POV, you try to delete my skills from my fake Mac',
      name: 'Try to delete my skills',
      says: 'Four attempts, and the Trash argues back every time. Then the genie effect, the terminal and my playlist.',
      length: '30 seconds, with sound',
      post: 'https://x.com/basitxek/status/2137612350773764235',
    },
    built: [
      ['The desktop', 'Windows that drag, resize, stack and shrink into the dock, a menu bar that works, and files you can throw away.'],
      ['Notes and Photos', 'The places I’ve lived as small moving scenes, the films I like as posters drawn for the site, and photos I took.'],
      ['A terminal', 'Real commands, with history on the arrow keys and Tab to finish a word.'],
      ['A Trash with opinions', 'It won’t delete my projects. Insist, and it argues back.'],
    ],
    hard: {
      title: 'Smooth, even with everything moving',
      text: [
        'The dock and the menu bar look like frosted glass. The browser can do that by itself, but it blurs the picture again whenever something behind it changes, which here is all the time. So I blurred the wallpaper once, saved it as a second picture, and lined the two up. It looks the same and costs almost nothing.',
        'The dock had its own problem. Growing an icon by changing its width made the browser lay out the whole row again on every movement. Now the icons are only scaled and shifted, which the graphics card does alone.',
      ],
    },
    choices: [
      ['Nothing opens a sign-in page', 'LinkedIn, mail and music all open as windows here. Nobody should have to log in to look around.'],
      ['Each app loads when it’s needed', 'Its code is fetched as the pointer comes near the icon, so the desktop starts light and the window still opens at once.'],
      ['The CV comes from this site', 'The Resume window reads the same files as the ones here. Update one and both change.'],
      ['Calm when you ask for it', 'With reduced motion turned on, windows fade instead of flying. Every control also works from the keyboard.'],
    ],
    shots: [
      shot('os-hero', 'The 2AM OS desktop at an angle, with the Terminal, Photos and Notes windows floating above it', 'The desktop, with its windows lifted off it'),
      shot('os-home', 'The 2AM OS desktop at dusk with the Notes window open, a row of film posters in it and the dock below', 'The desktop, with Notes open'),
      shot('os-places', 'A drawn mountain scene titled Himachal, with two photos pinned to it and a line of eight places below', 'One of the places I’ve lived. The scene is drawn, the photos are mine'),
      shot('os-terminal', 'A terminal window listing ten projects after the command projects', 'The terminal, asked for my projects'),
      shot('os-trash', 'The Trash window with a message: You can’t delete my projects', 'The Trash, being difficult'),
    ],
    result: ['It’s live, on computers and phones. Every push to GitHub puts the new version online.', 'The idea came from an open-source Mac desktop by ankurdotio. I studied how it worked, wrote down what I’d change, and built my own.'],
    missing: ['The repo has no automated tests yet. I check it with browser scripts on my own computer.', 'Its browser can’t show sites that refuse to open inside another page, and there are many.', 'Songs play in Spotify’s own player, which gives a short preview unless you’re signed in to Spotify.'],
  },

  'awaaz-mat-kar': {
    role: 'Made alone, with AI coding help',
    numbers: [
      ['34', 'kinds of object to hide as'],
      ['10', 'people in one room, with bots for the empty places'],
      ['82', 'automated tests, all passing'],
    ],
    problem: ['The name means “don’t make a sound”, and you will. You hide at a wedding as a clay pot or a plastic chair, but every 20 seconds your disguise makes a loud, silly noise. Uncle has come by auto-rickshaw to follow it.'],
    built: [
      ['The match', 'Four rounds, with points and a winner. You play as a hider and as Uncle.'],
      ['The house', 'Nine areas and more than 300 objects, partly moved around before each round.'],
      ['Playing together', 'Send a link or read out a five-letter code. Alone, you play against bots.'],
      ['The ride', 'While everybody hides, Uncle sits in an auto on a busy street. There’s a cow in the way.'],
    ],
    hard: {
      title: 'Keeping a secret from the hunter’s own browser',
      text: [
        'In a browser game, anybody can open the tools and read what the server sends. If one of those messages says which pot is a player, the game is over.',
        'So it never does. Real furniture and players are sent in the same form, each under a random number, and noises are rounded to half a metre. While Uncle is still on the road, his browser gets nothing about the house at all.',
      ],
    },
    choices: [
      ['The server decides', 'Browsers only send which keys are pressed. One that was changed to shoot and run five times too fast gains nothing, and a test checks that.'],
      ['Light worked out beforehand', 'Blender bakes the light of the house into one picture. Things you can turn into are left out, or their shadows would show which pot is new.'],
      ['Your own steps don’t wait', 'Your moves show at once and the server corrects them later. The tests play over a line with a 150 ms delay and 2% of packets lost.'],
    ],
    shots: [
      { src: '/media/awaaz-matka.webp', alt: 'Uncle in a checked lungi standing in a sunny wedding courtyard, looking for hiders beside a clay pot and a plastic chair', says: 'One of these is a player' },
      shot('awaaz-ride', 'The view from the back seat of an auto-rickshaw, past the driver, onto a street with bunting', 'Uncle’s ride to the wedding'),
      shot('awaaz-cow', 'A brown and white cow standing in front of an auto-rickshaw on a street with shops', 'The cow in the way'),
      shot('awaaz-hunt', 'Uncle’s view of the courtyard with his colour gun, as pink powder bursts beside a running guest', 'Found one'),
      shot('awaaz-house', 'A red carpet leading through a courtyard with a tree, scooters and fairy lights to the door of a turquoise house', 'The courtyard of the wedding house'),
    ],
    result: ['A whole match can be played in the browser, alone or with friends on the same Wi-Fi. In a test on my laptop, one processor core carried 30 full rooms, which is 300 people.'],
    missing: ['There’s no public address yet, so you can’t play it from here. It needs a server of its own.', 'It still has to get faster on weak laptops.', 'The scanned materials and some objects come from Poly Haven, and the bodies from MakeHuman. The film and meme clips in the trailer are by other people.'],
  },

  'the-endless-hallway': {
    role: 'Made alone, with AI coding help',
    numbers: [
      ['147', 'automated tests, all passing'],
      ['8', 'loops of the same corridor'],
      ['2', 'endings'],
    ],
    problem: ['A corridor you’ve walked seven times should feel safe. So the game asks the same question every time: did anything change? Get it wrong and you’re back at the start.'],
    built: [
      ['The building', 'Eight loops of one corridor. Each may change one thing, and you have to notice.'],
      ['The Observer', 'Six states, from dormant to chase, and it always knows whether you’re looking.'],
      ['The story', 'An opening scene of about 110 seconds, chapter cards, a case notebook and two endings.'],
      ['In Blender', 'The hotel’s outside, the corridor, the doors, the lift and the props.'],
    ],
    hard: {
      title: 'Knowing whether you can see it',
      text: [
        'The Observer walks only while you can’t see it, and vanishes when you look straight at it. That only works if the game really knows what’s on your screen.',
        'It first checks if the Observer is inside the camera’s view, then casts rays to it, so one behind a wall doesn’t count as seen. It comes back only where you aren’t looking.',
      ],
    },
    choices: [
      ['A director picks the scares', 'It keeps track of how tense things are and chooses the next scare to fit. Story moments and lift rides are left alone.'],
      ['Every change is undone', 'Each loop may change one thing in the building. The change is put back completely before the next loop, so mistakes can’t pile up.'],
      ['Saves with a spare', 'Each save keeps a backup file, so a damaged one can be recovered.'],
    ],
    shots: [
      { src: '/media/hall-exterior.webp', alt: 'Rainy night outside a building with a lit sign reading Marrow Point Residences', says: 'Marrow Point Residences' },
      shot('hall-lobby', 'The hotel lobby seen past a hand holding a torch', 'The lobby, seen in first person'),
      shot('hall-observer', 'The Observer, a jointed figure in black and white, right in front of you in the dark corridor', 'The Observer'),
      shot('hall-lift', 'An old lift door in the lobby, next to a board covered in notes', 'Nothing changed? Take the lift'),
    ],
    result: ['The whole story can be played in Unity, from the opening to both endings. The last full test run, on 22 December 2026, passed 147 out of 147.'],
    missing: ['There’s no download yet. You need Unity to play it.', 'Some models, animations and sounds are by other people. They’re listed in the repo.'],
  },

  'magma-ridge': {
    role: 'University project, with AI coding help',
    numbers: [
      ['7', 'gates to drive through'],
      ['4', 'driven wheels, each with its own suspension'],
      ['1,450 kg', 'the weight of the 4×4'],
    ],
    problem: ['A driving game where the road is the problem. Seven gates through a volcanic valley, in a tall 4×4 that would love to roll over, past lava that would love to help.'],
    built: [
      ['The driving', 'Four driven wheels, a handbrake, and a way back to the last gate when it goes wrong.'],
      ['The lava', 'Touch it and the vehicle loses health, with a warning on the screen.'],
      ['The screen', 'Speed, health and gates passed, plus a pause menu.'],
    ],
    hard: {
      title: 'Keeping a tall 4×4 on its wheels',
      text: [
        'Every wheel drives, and each has its own spring and damper. On a slope, that’s enough to tip a tall vehicle over. So its weight sits 45 cm lower than normal, which makes it harder to roll.',
        'It can still happen. Press R and you’re back at the last gate, the right way up.',
      ],
    },
    choices: [
      ['Parts that don’t know each other', 'The lava only announces that it did damage. The screen listens and shows the warning, so either can change without breaking the other.'],
      ['A curve through a few points', 'A Catmull-Rom spline turns a handful of points into a smooth road for the opening drive. That drive is switched off in the current scene.'],
      ['Sound that follows speed', 'The engine’s pitch rises as you go faster.'],
    ],
    shots: [
      { src: '/media/magma-lava.webp', alt: 'A narrow valley with a pool of lava across the path', says: 'The lava crossing' },
      shot('magma-gate', 'The 4x4 driving through the first yellow gate toward a glowing canyon', 'The first gate, with the canyon ahead'),
      shot('magma-glow', 'The 4x4 beside a lava pool with a red damage warning on the screen', 'Too close to the lava'),
      shot('magma-jump', 'The 4x4 in the air after a ramp, with the whole valley ahead', 'Off the ramp'),
    ],
    result: ['You can drive a full lap. The gameplay video shows one, driven by a script that presses the same keys you would.'],
    missing: ['There’s no lap timer or finish screen, and nothing happens yet when your health reaches zero.', 'You can skip a gate, because any later one counts.', 'The vehicle, trees, effects and some props come from the Unity Asset Store.'],
  },

  'hollow-loop': {
    role: 'Made in a week',
    numbers: [
      ['7', 'days from start to finish'],
      ['5', 'parts: flight, taxi, village, gate, ending'],
      ['1', 'key to find in the dark'],
    ],
    problem: ['You land in Shimla late at night and take a taxi to a village that is on no map. The driver won’t stay. The rest you find out with a torch.'],
    built: [
      ['The ride', 'A taxi that drives itself and stops where you get out.'],
      ['The village', 'A torch, a hidden key, and a gate that stays locked until you find it.'],
      ['The story', 'Typed-out text, a flight at the start and a video at the end.'],
    ],
    hard: {
      title: 'Handing the game over halfway through a ride',
      text: [
        'You start as a passenger. The taxi drives itself to the village and stops when it touches a trigger on the road. At that moment the ride has to let go, and you step out and take control.',
        'From there it’s your torch and the dark. The village gate stays locked until you find its key.',
      ],
    },
    choices: [
      ['Messages that set themselves up', 'The script that shows text builds its own screen if a scene doesn’t have one, so it works in every scene.'],
      ['An ending that can’t get stuck', 'The last scene plays a video. If it isn’t ready within 10 seconds, the story goes on without it.'],
    ],
    shots: [
      { src: '/media/hollow-taxi.webp', alt: 'A yellow taxi stopped at a tall wooden village gate at night, its headlights lighting the gate and the pines around it', says: 'The end of the ride' },
      shot('hollow-gate', 'A tall wooden gate over a dark forest road', 'The village gate'),
      shot('hollow-wheel', 'Looking over the taxi’s steering wheel at a road through tall pines', 'The road in'),
      shot('hollow-yard', 'Rows of pale gravestones under a heavy grey sky', 'The graveyard'),
    ],
    result: ['It was done in the seven days, and it plays from the flight to the ending.'],
    missing: ['The story is only in Hinglish so far. English subtitles are planned.', 'It’s heavy: the textures still need compressing.', 'There’s no enemy, pause menu or saving yet.', 'The forest, the taxi and the village models are by other people. The scripts are the project’s own.'],
  },

  'relic-dash': {
    role: 'University project, with AI coding help',
    numbers: [
      ['8 m', 'and the guardian starts chasing you'],
      ['3', 'relics to find'],
      ['2', 'HLSL shaders, for the water and the relics'],
    ],
    problem: ['Three relics on an island, and a guardian who walks it all night. The closer it gets, the redder your screen.'],
    built: [
      ['The guardian', 'A behaviour tree with three plans: catch you within 1.4 m, chase you within 8 m, or go on patrol.'],
      ['The island', 'Land made from Perlin noise when the game starts.'],
      ['You', 'Run, jump, look around freely and carry a torch.'],
      ['The ending', 'The third relic opens the gate.'],
    ],
    hard: {
      title: 'Finding a way across an island that didn’t exist a second ago',
      text: [
        'The island is made from noise when the game starts, so the map the guardian walks on can’t be prepared earlier. The game builds the land first, then works out where it can walk, and only then lets it go.',
        'After that it asks the same questions every frame, in the same order. Close enough to catch you? Close enough to chase you? If not, it goes back to its patrol.',
      ],
    },
    choices: [
      ['One place for every number', 'Speeds, distances and the number of relics sit in a single settings file, so the game can be tuned without touching code.'],
      ['The game as a few states', 'Playing, cutscene, victory and game over are separate, and events move you between them.'],
    ],
    shots: [
      { src: '/media/relic-chase.webp', alt: 'The player running for a glowing blue relic at night, with the eyepatched guardian close behind', says: 'The guardian, a few steps behind' },
    ],
    result: ['It plays from start to finish: the three relics, the gate and the ending, or the guardian and a game over.'],
    missing: ['You can walk through trees and rocks. The guardian goes around them.', 'The characters, trees, ruins and sounds are by other people.', 'There’s no download yet.'],
  },

  'vehicle-renting-system': {
    role: 'A C++ learning project',
    numbers: [
      ['8', 'classes, with car, bike and truck built on one'],
      ['1,500', 'lines of C++17, and no outside libraries'],
      ['3', 'text files that remember everything'],
    ],
    problem: ['A rental desk has to know three things at any moment: what’s free, who has the rest, and what they owe. This program keeps track of all three, even after you close it.'],
    built: [
      ['For customers', 'Make an account, search by ID or type, rent for 1 to 365 days, return the vehicle and see your rentals.'],
      ['For the admin', 'Add, change and remove vehicles, and see which are out.'],
      ['Records', 'Vehicles, customers and rentals are saved after every change, and read again at the next start.'],
    ],
    hard: {
      title: 'A vehicle you’re not allowed to delete',
      text: [
        'A rental doesn’t copy the car into itself. It only remembers the car’s ID, and the receipt looks up the rest. Delete the car and every old receipt loses its make, model and rate.',
        'So the program checks twice before it deletes anything. A vehicle that’s out can’t be removed. Neither can one that was ever rented, because its history still needs it.',
      ],
    },
    choices: [
      ['One list for every kind', 'Cars, bikes and trucks share one parent class and live in one list, so searching, saving and showing them is written once.'],
      ['Nothing to clean up by hand', 'Vehicles are held by smart pointers. When one leaves the list, its memory goes with it.'],
      ['Files you can read', 'Each record is one line with | between its parts. The program refuses that character when you type, so a name can’t break the file.'],
      ['Bad lines are skipped', 'If a line in a file is damaged, the program leaves it out and loads the others.'],
    ],
    shots: [
      shot('rental-receipt', 'The program’s own output: a list of three vehicles, then a receipt for a Toyota Corolla rented for 3 days at 55.00 a day, 165.00 in total', 'Three days with a Corolla'),
      shot('rental-delete', 'The program refusing twice to delete vehicle V001: once because it is rented, once because rental history exists for it', 'Both refusals, from a real run'),
    ],
    result: ['It does the full round: register, rent, get a receipt, return, and find it all still there next time. The pictures here are its real output.'],
    missing: ['Passwords are saved as plain text. A real one would hash them.', 'A rental is a number of days, with no dates and no late fee.', 'The admin’s name and password are written in the code.', 'There are no automated tests.'],
  },
}
