// Every project on the site lives here. To add one, copy an entry and fill it in.
//
// demo:    path to a self-contained demo hosted in /public/demos/<slug>/ (e.g. '/demos/pm-board/'),
//          or a full URL for projects with their own deployment. Leave null until it's ready.
// preview: optional screenshot in /public/previews/ used when the live preview can't load.
// status:  'live' | 'soon'

export const sections = [
  {
    id: 'work',
    title: 'Work tools',
    intro: 'Tools I built for the day job: planning, door specs and the paperwork around them.',
    prefix: 'W',
    projects: [
      {
        slug: 'pm-board',
        title: 'PM Board',
        summary: 'A project board for tracking jobs, owners and deadlines, in a single offline file.',
        tags: ['HTML', 'JavaScript', 'Offline'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: {
          problem: '[What problem did this solve? One or two sentences.]',
          what: '[What it does, in plain words.]',
          how: '[How you built it: tools, Claude, any tricky bits.]'
        }
      },
      {
        slug: 'daybook',
        title: 'Daybook',
        summary: 'A day timeline planner with colour-coded blocks for meetings, site calls and focus time.',
        tags: ['HTML', 'JavaScript', 'Offline'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Problem]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'door-colour-configurator',
        title: 'Door colour configurator',
        summary: 'Pick frame, door, bead and kickplate colours and see the door set update live.',
        tags: ['UI', 'Colour', 'HTML'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Problem]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'door-handing-generator',
        title: 'Door handing generator',
        summary: 'Draws a door set in plan view: handing, swing direction and emergency release stops.',
        tags: ['SVG', 'JavaScript', 'Drawing'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Problem]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'sds-packing-lists',
        title: 'SDS packing list automation',
        summary: 'Turns a production schedule into site-ready packing lists, applying the SDS rules automatically.',
        tags: ['Automation', 'Excel', 'Rules'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Problem]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'revision-tracker',
        title: 'Door schedule revision tracker',
        summary: 'Compares two schedule revisions and shows what changed, and what each change costs.',
        tags: ['Automation', 'Schedules'],
        status: 'soon',
        demo: null,
        preview: null,
        writeup: { problem: '[Problem]', what: '[What it does]', how: '[How it was built]' }
      }
    ]
  },
  {
    id: 'games',
    title: 'Games',
    intro: 'Browser games I made for fun, from 3D geography to chess with a tower-defence twist.',
    prefix: 'G',
    projects: [
      {
        slug: 'zombie-game',
        title: 'Zombie game',
        summary: 'A browser zombie shooter with custom weapons and waves.',
        tags: ['Game', 'JavaScript'],
        status: 'live',
        demo: null, // its own Vercel URL goes here
        preview: null,
        writeup: { problem: '[Why you made it]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'geoquest',
        title: 'GeoQuest',
        summary: 'Hop around a 3D globe, uncover landmarks and replay real historical battles.',
        tags: ['Three.js', 'Vite', 'Game'],
        status: 'live',
        demo: null, // its own deployment URL goes here
        preview: null,
        writeup: { problem: '[Why you made it]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'siege',
        title: 'Siege',
        summary: 'Real chess movement against waves of attackers, tower-defence style.',
        tags: ['Game', 'Chess'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Why you made it]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'beerion',
        title: 'Beerion',
        summary: 'A rare-answer trivia game about beers from around the world.',
        tags: ['Trivia', 'Game'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Why you made it]', what: '[What it does]', how: '[How it was built]' }
      }
    ]
  },
  {
    id: 'misc',
    title: 'Everything else',
    intro: 'Side projects for friends, weekends away and whatever else came up.',
    prefix: 'X',
    projects: [
      {
        slug: 'social-credit-score',
        title: 'Social Credit Score',
        summary: 'A friend-group app for handing out fines and holding tribunals.',
        tags: ['Mobile', 'UI'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Why you made it]', what: '[What it does]', how: '[How it was built]' }
      },
      {
        slug: 'boys-weekend-quiz',
        title: 'Boys weekend quiz',
        summary: 'A quiz site for a weekend away, with a password-gated results reveal.',
        tags: ['Forms', 'UI'],
        status: 'live',
        demo: null,
        preview: null,
        writeup: { problem: '[Why you made it]', what: '[What it does]', how: '[How it was built]' }
      }
    ]
  }
];
