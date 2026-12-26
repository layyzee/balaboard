// Miro-Inspired Agile Retrospective Templates Library
// Modeled after official Miro Retrospective Templates (https://miro.com/templates/retrospective/)

export const RETRO_CATEGORIES = [
  "All Templates",
  "Classic Agile",
  "Visual & Metaphor",
  "Team Sentiment",
  "Root Cause Analysis",
  "Workshops",
  "Continuous Improvement"
];

export const PASTEL_COLORS = {
  yellow: {
    bg: "bg-[#fef9e7]",
    border: "border-[#e9dca8]",
    text: "text-[#3f3616]",
    dot: "bg-[#d4a72c]",
    label: "Warm Butter"
  },
  pink: {
    bg: "bg-[#fdf2f2]",
    border: "border-[#eccaca]",
    text: "text-[#4a1f1f]",
    dot: "bg-[#cf6a6a]",
    label: "Muted Rose"
  },
  green: {
    bg: "bg-[#f0f7f4]",
    border: "border-[#c4dfd3]",
    text: "text-[#1e3a2d]",
    dot: "bg-[#177354]",
    label: "Sage Green"
  },
  blue: {
    bg: "bg-[#f1f5f9]",
    border: "border-[#cbd5e1]",
    text: "text-[#1e293b]",
    dot: "bg-[#52708f]",
    label: "Slate Blue"
  },
  orange: {
    bg: "bg-[#fff6ed]",
    border: "border-[#ebd0b3]",
    text: "text-[#472a12]",
    dot: "bg-[#c97a3d]",
    label: "Soft Apricot"
  },
  purple: {
    bg: "bg-[#f6f4fb]",
    border: "border-[#d8d0ea]",
    text: "text-[#2e2444]",
    dot: "bg-[#7c69a8]",
    label: "Muted Iris"
  }
};

export const ICEBREAKER_QUESTIONS = [
  "If this sprint was a movie title or genre, what would it be?",
  "If our team had a custom coffee or tea blend, what would be in it?",
  "What was one small personal or team win that made your week?",
  "If you could borrow any superhero ability for the next sprint, what would you pick?",
  "If our product had a theme song right now, what would it sound like?",
  "Where would you tele-transport our next sprint planning meeting if budget was unlimited?",
  "What was the most surprising thing you learned or discovered this sprint?",
  "What topping represents the energy of our last sprint release?"
];

export const TEMPLATES = {
  quick: {
    id: 'quick',
    title: 'Quick Retrospective',
    category: 'Classic Agile',
    badge: 'Most popular',
    recommendedTime: '30 mins',
    teamSize: '3-10 people',
    description: 'The standard 4-quadrant agile retrospective. Fast, direct, and focused on quick improvements.',
    icon: 'Zap',
    badgeColor: 'bg-indigo-500/10 text-[#177354] border-[#177354]/20',
    zones: [
      {
        id: 'went-well',
        title: 'What Went Well?',
        subtitle: 'Celebrations, smooth deliveries, and great teamwork',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-[#c4dfd3] bg-[#f0f7f4]/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      },
      {
        id: 'didnt-go-well',
        title: 'What Didn’t Go Well?',
        subtitle: 'Friction, delays, scope creep, and unexpected hurdles',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-[#eccaca] bg-[#fdf2f2]/60 text-rose-900',
        headerBg: 'bg-rose-100/90 text-rose-800',
        stickyColor: 'pink'
      },
      {
        id: 'can-improve',
        title: 'What Can We Improve?',
        subtitle: 'Specific ideas to streamline process or architecture',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-[#e9dca8] bg-[#fef9e7]/60 text-amber-900',
        headerBg: 'bg-amber-100/90 text-amber-800',
        stickyColor: 'yellow'
      },
      {
        id: 'action-items',
        title: 'Action Items & Commitments',
        subtitle: 'Concrete next steps with assigned owners',
        x: 1322, y: 100, width: 390, height: 580,
        color: 'border-[#cbd5e1] bg-[#f1f5f9]/70 text-sky-900',
        headerBg: 'bg-sky-100/90 text-sky-800',
        stickyColor: 'blue'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'q-1',
        x: 140,
        y: 200,
        width: 170,
        height: 150,
        color: 'green',
        text: 'Zero downtime during our major release!',
        author: 'Bala',
        votes: 5,
        rotation: -1
      },
      {
        id: 'q-2',
        x: 660,
        y: 200,
        width: 170,
        height: 150,
        color: 'pink',
        text: 'Unclear API documentation from partner team caused delay.',
        author: 'Sarah',
        votes: 4,
        rotation: 1.5
      },
      {
        id: 'q-3',
        x: 140,
        y: 620,
        width: 170,
        height: 150,
        color: 'yellow',
        text: 'Adopt pre-merge smoke tests before staging deploy.',
        author: 'Alex',
        votes: 6,
        rotation: -0.5
      }
    ]
  },

  sailboat: {
    id: 'sailboat',
    title: 'The Sailboat Retrospective',
    category: 'Visual & Metaphor',
    badge: 'Miro Essential',
    recommendedTime: '45 mins',
    teamSize: '4-12 people',
    description: 'Map out your sprint journey: propellers (wind), blockers (anchors), hidden risks (rocks), and goals (the island).',
    icon: 'Ship',
    badgeColor: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    zones: [
      { id: "wind", title: "Wind", subtitle: "What pushed us forward fast", x: 60, y: 120, width: 360, height: 290, color: "border-sky-300 bg-sky-50/75 text-sky-950", headerBg: "bg-sky-100 text-sky-900", stickyColor: "blue" },
      { id: "island", title: "The Island", subtitle: "Our goal and sprint destination", x: 960, y: 80, width: 380, height: 290, color: "border-emerald-300 bg-emerald-50/75 text-emerald-950", headerBg: "bg-emerald-100 text-emerald-900", stickyColor: "green" },
      { id: "anchors", title: "Anchors", subtitle: "Drag and blockers holding us back", x: 180, y: 460, width: 380, height: 270, color: "border-rose-300 bg-rose-50/75 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" },
      { id: "rocks", title: "Rocks & Reefs", subtitle: "Hidden risks ahead to navigate", x: 860, y: 450, width: 380, height: 270, color: "border-amber-300 bg-amber-50/75 text-amber-950", headerBg: "bg-amber-100 text-amber-900", stickyColor: "yellow" }
    ],
    defaultStickyNotes: [
      {
        id: 'sb-1',
        x: 140,
        y: 200,
        width: 170,
        height: 150,
        color: 'blue',
        text: 'Fast CI/CD pipelines & automated tests saved us hours!',
        author: 'Bala',
        votes: 4,
        rotation: -1
      },
      {
        id: 'sb-2',
        x: 660,
        y: 200,
        width: 170,
        height: 150,
        color: 'green',
        text: 'Zero critical bugs for the v2.0 client release.',
        author: 'Jordan',
        votes: 3,
        rotation: 1.5
      },
      {
        id: 'sb-3',
        x: 140,
        y: 620,
        width: 170,
        height: 150,
        color: 'pink',
        text: 'Third-party API staging server was down for 2 days.',
        author: 'Sarah',
        votes: 6,
        rotation: 0.5
      },
      {
        id: 'sb-4',
        x: 660,
        y: 620,
        width: 170,
        height: 150,
        color: 'orange',
        text: 'Upcoming database schema migration could cause downtime if unindexed.',
        author: 'Alex',
        votes: 5,
        rotation: -2
      }
    ]
  },

  startStopContinue: {
    id: 'startStopContinue',
    title: 'Start, Stop, Continue',
    category: 'Continuous Improvement',
    badge: 'Scrum Favorite',
    recommendedTime: '45 mins',
    teamSize: '3-12 people',
    description: 'Direct process tuning: What should we start doing, what should we stop doing, and what should we keep doing?',
    icon: 'PlayCircle',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    zones: [
      {
        id: 'start',
        title: 'Start — New Practices to Adopt',
        subtitle: 'Ideas and habits that will boost speed or morale',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-emerald-300 bg-emerald-50/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      },
      {
        id: 'stop',
        title: 'Stop — Time Wasters & Bad Habits',
        subtitle: 'Inefficiencies, anti-patterns, and noisy blockers',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-rose-300 bg-rose-50/60 text-rose-900',
        headerBg: 'bg-rose-100/90 text-rose-800',
        stickyColor: 'pink'
      },
      {
        id: 'continue',
        title: 'Continue — High-Performing Habits',
        subtitle: 'Proven routines that are working like clockwork',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-sky-300 bg-sky-50/60 text-sky-900',
        headerBg: 'bg-sky-100/90 text-sky-800',
        stickyColor: 'blue'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'ssc-1',
        x: 130,
        y: 220,
        width: 160,
        height: 140,
        color: 'green',
        text: '15-min daily async standup on Slack instead of long meetings',
        author: 'Bala',
        votes: 7,
        rotation: -1
      },
      {
        id: 'ssc-2',
        x: 530,
        y: 220,
        width: 160,
        height: 140,
        color: 'pink',
        text: 'Deploying hotfixes directly on Friday afternoons without QA signoff',
        author: 'Priya',
        votes: 8,
        rotation: 1
      },
      {
        id: 'ssc-3',
        x: 930,
        y: 220,
        width: 160,
        height: 140,
        color: 'blue',
        text: 'Pair programming on complex PRs saved us massive review churn',
        author: 'Alex',
        votes: 5,
        rotation: -0.5
      }
    ]
  },

  fourLs: {
    id: 'fourLs',
    title: 'The 4 Ls (Liked, Learned, Lacked, Longed For)',
    category: 'Classic Agile',
    badge: 'Insightful',
    recommendedTime: '45 mins',
    teamSize: '4-15 people',
    description: 'A deep psychological retrospective exploring what the team loved, learned, missed, and wished they had.',
    icon: 'Layers',
    badgeColor: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    zones: [
      {
        id: 'liked',
        title: 'Liked — What made us happy?',
        subtitle: 'Things that brought joy, pride, or celebration',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-pink-300 bg-pink-50/70 text-pink-900',
        headerBg: 'bg-pink-100/90 text-pink-800',
        stickyColor: 'pink'
      },
      {
        id: 'learned',
        title: 'Learned — New skills & wisdom',
        subtitle: 'Discoveries, technical knowledge, or customer insights',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-indigo-300 bg-[#177354]/10/70 text-indigo-900',
        headerBg: 'bg-indigo-100/90 text-indigo-800',
        stickyColor: 'purple'
      },
      {
        id: 'lacked',
        title: 'Lacked — What was missing?',
        subtitle: 'Tools, documentation, clarity, or team bandwidth',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-[#e9dca8] bg-[#fef9e7]/60 text-amber-900',
        headerBg: 'bg-amber-100/90 text-amber-800',
        stickyColor: 'orange'
      },
      {
        id: 'longed-for',
        title: 'Longed For — Our wishes',
        subtitle: 'What we truly desire for our team and future sprints',
        x: 1322, y: 100, width: 390, height: 580,
        color: 'border-[#d8d0ea] bg-[#f6f4fb]/60 text-purple-900',
        headerBg: 'bg-purple-100/90 text-purple-800',
        stickyColor: 'blue'
      }
    ],
    defaultStickyNotes: [
      {
        id: '4l-1',
        x: 140,
        y: 200,
        width: 170,
        height: 150,
        color: 'pink',
        text: 'Cross-functional collaboration between frontend and UX design was stellar!',
        author: 'Jordan',
        votes: 4,
        rotation: 1
      },
      {
        id: '4l-2',
        x: 660,
        y: 200,
        width: 170,
        height: 150,
        color: 'purple',
        text: 'Learned the new React 18 concurrent rendering tricks.',
        author: 'Bala',
        votes: 3,
        rotation: -1
      }
    ]
  },

  madSadGlad: {
    id: 'madSadGlad',
    title: 'Mad, Sad, Glad',
    category: 'Team Sentiment',
    badge: 'Team Health',
    recommendedTime: '30 mins',
    teamSize: '3-10 people',
    description: 'Surface team emotional health, psychological safety, and candid feelings from the previous sprint cycle.',
    icon: 'Smile',
    badgeColor: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
    zones: [
      {
        id: 'mad',
        title: 'Mad — Frustrations',
        subtitle: 'Things that blocked, annoyed, or disrupted focus',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-red-300 bg-red-50/60 text-red-900',
        headerBg: 'bg-red-100/90 text-red-800',
        stickyColor: 'pink'
      },
      {
        id: 'sad',
        title: 'Sad — Disappointments',
        subtitle: 'Things that could have gone better or missed expectations',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-indigo-300 bg-[#177354]/10 text-indigo-900',
        headerBg: 'bg-indigo-100/90 text-indigo-800',
        stickyColor: 'purple'
      },
      {
        id: 'glad',
        title: 'Glad — Successes',
        subtitle: 'Wins, shout-outs, and highlights we are proud of',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-emerald-300 bg-emerald-50/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'msg-1',
        x: 130,
        y: 220,
        width: 160,
        height: 140,
        color: 'pink',
        text: 'Flaky end-to-end test suite failing randomly',
        author: 'Sarah',
        votes: 4,
        rotation: 1
      },
      {
        id: 'msg-2',
        x: 930,
        y: 220,
        width: 160,
        height: 140,
        color: 'yellow',
        text: 'Crushed our sprint commitment 2 days early!',
        author: 'Bala',
        votes: 8,
        rotation: -1
      }
    ]
  },

  daki: {
    id: 'daki',
    title: 'Daki — Drop, Add, Keep, Improve',
    category: 'Continuous Improvement',
    badge: 'Miro Favorite',
    recommendedTime: '40 mins',
    teamSize: '4-12 people',
    description: 'Cleanse outdated workflows and elevate your team operating cadence with Drop, Add, Keep, and Improve.',
    icon: 'Sliders',
    badgeColor: 'bg-teal-500/10 text-teal-600 border-teal-500/20',
    zones: [
      {
        id: 'drop',
        title: 'Drop — Remove',
        subtitle: 'Unnecessary meetings, redundant reports, dead features',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-[#eccaca] bg-[#fdf2f2]/60 text-rose-900',
        headerBg: 'bg-rose-100/90 text-rose-800',
        stickyColor: 'pink'
      },
      {
        id: 'add',
        title: 'Add — Introduce',
        subtitle: 'New tools, pair coding sessions, automated metrics',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-[#c4dfd3] bg-[#f0f7f4]/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      },
      {
        id: 'keep',
        title: 'Keep — Retain',
        subtitle: 'Practices that are delivering stellar outcomes',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-[#cbd5e1] bg-[#f1f5f9]/70 text-sky-900',
        headerBg: 'bg-sky-100/90 text-sky-800',
        stickyColor: 'blue'
      },
      {
        id: 'improve',
        title: 'Improve — Upgrade',
        subtitle: 'Things that work well but have higher potential',
        x: 1322, y: 100, width: 390, height: 580,
        color: 'border-[#e9dca8] bg-[#fef9e7]/60 text-amber-900',
        headerBg: 'bg-amber-100/90 text-amber-800',
        stickyColor: 'yellow'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'daki-1',
        x: 140,
        y: 200,
        width: 170,
        height: 150,
        color: 'pink',
        text: 'Drop the 30-min Monday status check when Jira already has it',
        author: 'Alex',
        votes: 6,
        rotation: 0.5
      },
      {
        id: 'daki-2',
        x: 660,
        y: 200,
        width: 170,
        height: 150,
        color: 'green',
        text: 'Add automated Lighthouse performance checks on preview PRs',
        author: 'Bala',
        votes: 5,
        rotation: -1
      }
    ]
  },

  starfish: {
    id: 'starfish',
    title: 'The Starfish Retrospective',
    category: 'Continuous Improvement',
    badge: 'Nuanced Tuning',
    recommendedTime: '45 mins',
    teamSize: '4-10 people',
    description: 'A 5-spectrum retrospective providing fine-grained feedback: Keep Doing, Less Of, More Of, Stop Doing, and Start Doing.',
    icon: 'Compass',
    badgeColor: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
    zones: [
      { id: "keep", title: "Keep Doing", subtitle: "Working brilliantly — protect it", x: 460, y: 60, width: 350, height: 220, color: "border-emerald-300 bg-emerald-50/80 text-emerald-950", headerBg: "bg-emerald-100 text-emerald-900", stickyColor: "green" },
      { id: "more", title: "More Of", subtitle: "Amplify these high-value habits", x: 900, y: 200, width: 350, height: 220, color: "border-sky-300 bg-sky-50/80 text-sky-950", headerBg: "bg-sky-100 text-sky-900", stickyColor: "blue" },
      { id: "start", title: "Start Doing", subtitle: "Fresh experiments to try next", x: 760, y: 480, width: 350, height: 220, color: "border-violet-300 bg-violet-50/80 text-violet-950", headerBg: "bg-violet-100 text-violet-900", stickyColor: "purple" },
      { id: "stop", title: "Stop Doing", subtitle: "Cut noisy or wasteful practices", x: 160, y: 480, width: 350, height: 220, color: "border-rose-300 bg-rose-50/80 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" },
      { id: "less", title: "Less Of", subtitle: "Scale back friction & overhead", x: 20, y: 200, width: 350, height: 220, color: "border-amber-300 bg-amber-50/80 text-amber-950", headerBg: "bg-amber-100 text-amber-900", stickyColor: "yellow" }
    ],
    defaultStickyNotes: [
      {
        id: 'sf-1',
        x: 130,
        y: 200,
        width: 160,
        height: 140,
        color: 'blue',
        text: 'Morning code reviews before context switching to new tasks',
        author: 'Jordan',
        votes: 4,
        rotation: -1
      },
      {
        id: 'sf-2',
        x: 530,
        y: 200,
        width: 160,
        height: 140,
        color: 'orange',
        text: 'Too many Slack threads debating architecture instead of quick huddles',
        author: 'Alex',
        votes: 7,
        rotation: 1
      }
    ]
  },

  roseThornBud: {
    id: 'roseThornBud',
    title: 'Rose, Thorn, Bud (Design Thinking)',
    category: 'Team Sentiment',
    badge: 'Design Thinking',
    recommendedTime: '30 mins',
    teamSize: '3-10 people',
    description: 'A poetic design-thinking retro format: Rose (positive success), Thorn (pain point), and Bud (potential opportunity).',
    icon: 'Flower2',
    badgeColor: 'bg-pink-500/10 text-pink-600 border-pink-500/20',
    zones: [
      {
        id: 'rose',
        title: 'Rose (Positive / Success)',
        subtitle: 'What bloomed and worked beautifully this sprint',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-rose-300 bg-rose-50/60 text-rose-900',
        headerBg: 'bg-rose-100/90 text-rose-800',
        stickyColor: 'pink'
      },
      {
        id: 'thorn',
        title: 'Thorn (Pain Point / Hurdle)',
        subtitle: 'What pricked us, hurt velocity, or caused stress',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-slate-300 bg-slate-50/60 text-slate-900',
        headerBg: 'bg-slate-200/90 text-slate-800',
        stickyColor: 'orange'
      },
      {
        id: 'bud',
        title: 'Bud (Potential / Opportunity)',
        subtitle: 'Fresh ideas ready to blossom and grow',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-emerald-300 bg-emerald-50/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'rtb-1',
        x: 130,
        y: 220,
        width: 160,
        height: 140,
        color: 'pink',
        text: 'User onboarding flow feedback scored 4.9 / 5.0!',
        author: 'Jordan',
        votes: 8,
        rotation: -1
      },
      {
        id: 'rtb-2',
        x: 930,
        y: 220,
        width: 160,
        height: 140,
        color: 'green',
        text: 'AI-assisted test generation could double our coverage next week',
        author: 'Bala',
        votes: 6,
        rotation: 1
      }
    ]
  },

  hotAirBalloon: {
    id: 'hotAirBalloon',
    title: 'Hot Air Balloon Retrospective',
    category: 'Visual & Metaphor',
    badge: 'Visual Workshop',
    recommendedTime: '45 mins',
    teamSize: '4-12 people',
    description: 'Take your team to new heights: Lift (hot air), Sandbags (weights), Storm Clouds (hazards), and Sunny Skies (goals).',
    icon: 'CloudSun',
    badgeColor: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    zones: [
      {
        id: 'lift',
        title: 'Hot Air & Lift (What lifts us up?)',
        subtitle: 'Strengths, teamwork, and high-energy boosters',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-[#e9dca8] bg-[#fef9e7]/60 text-amber-900',
        headerBg: 'bg-amber-100/90 text-amber-800',
        stickyColor: 'orange'
      },
      {
        id: 'sunny-skies',
        title: 'Sunny Skies (Our Destination)',
        subtitle: 'Where we want to soar next quarter',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-[#cbd5e1] bg-[#f1f5f9]/70 text-sky-900',
        headerBg: 'bg-sky-100/90 text-sky-800',
        stickyColor: 'blue'
      },
      {
        id: 'sandbags',
        title: 'Sandbags (What weighs us down?)',
        subtitle: 'Technical debt, slow reviews, unnecessary friction',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-slate-300 bg-slate-50/70 text-slate-900',
        headerBg: 'bg-slate-200/90 text-slate-800',
        stickyColor: 'pink'
      },
      {
        id: 'storm-clouds',
        title: 'Storm Clouds (Approaching Hazards)',
        subtitle: 'Turbulence, tight deadlines, or third-party shifts',
        x: 1322, y: 100, width: 390, height: 580,
        color: 'border-[#d8d0ea] bg-[#f6f4fb]/60 text-purple-900',
        headerBg: 'bg-purple-100/90 text-purple-800',
        stickyColor: 'purple'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'hab-1',
        x: 140,
        y: 200,
        width: 170,
        height: 150,
        color: 'orange',
        text: 'Incredible cross-team synergy during bug triage!',
        author: 'Sarah',
        votes: 4,
        rotation: -1
      },
      {
        id: 'hab-2',
        x: 140,
        y: 620,
        width: 170,
        height: 150,
        color: 'purple',
        text: 'Legacy backend codebase with 0 unit tests slowing PR reviews',
        author: 'Alex',
        votes: 9,
        rotation: 1
      }
    ]
  },

  mountainClimber: {
    id: 'mountainClimber',
    title: 'Mountain Climber Retrospective',
    category: 'Visual & Metaphor',
    badge: 'Goal-Oriented',
    recommendedTime: '45 mins',
    teamSize: '4-12 people',
    description: 'Scale the peak: The Summit (target), Climbing Ropes (team support), Steep Cliffs (hurdles), and Survival Gear (tools needed).',
    icon: 'Mountain',
    badgeColor: 'bg-slate-500/10 text-slate-600 border-slate-500/20',
    zones: [
      {
        id: 'summit',
        title: 'The Summit (The Milestone)',
        subtitle: 'The peak product goal we are conquering',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-[#cbd5e1] bg-[#f1f5f9]/70 text-sky-900',
        headerBg: 'bg-sky-100/90 text-sky-800',
        stickyColor: 'blue'
      },
      {
        id: 'climbing-ropes',
        title: 'Climbing Ropes (Our Support)',
        subtitle: 'Team safety nets, mutual trust, and strong habits',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-[#c4dfd3] bg-[#f0f7f4]/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      },
      {
        id: 'steep-cliffs',
        title: 'Steep Cliffs (Difficult Pitches)',
        subtitle: 'The hardest problems we wrestled with',
        x: 908, y: 100, width: 390, height: 580,
        color: 'border-[#eccaca] bg-[#fdf2f2]/60 text-rose-900',
        headerBg: 'bg-rose-100/90 text-rose-800',
        stickyColor: 'pink'
      },
      {
        id: 'gear-needed',
        title: 'Gear Needed (Upgrades for the Next Pitch)',
        subtitle: 'Tools, training, or extra resources required',
        x: 1322, y: 100, width: 390, height: 580,
        color: 'border-[#e9dca8] bg-[#fef9e7]/60 text-amber-900',
        headerBg: 'bg-amber-100/90 text-amber-800',
        stickyColor: 'yellow'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'mc-1',
        x: 140,
        y: 200,
        width: 170,
        height: 150,
        color: 'blue',
        text: 'Successful migration of 50k active users to the new payment gateway',
        author: 'Bala',
        votes: 7,
        rotation: 1
      }
    ]
  },

  plusDelta: {
    id: 'plusDelta',
    title: 'Plus / Delta (+ / Δ)',
    category: 'Classic Agile',
    badge: 'Rapid Review',
    recommendedTime: '20 mins',
    teamSize: '2-8 people',
    description: 'The ultra-streamlined two-column review: Plus (+) for positives, and Delta (Δ) for things that should transform.',
    icon: 'Split',
    badgeColor: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    zones: [
      {
        id: 'plus',
        title: 'PLUS (+) (What worked well)',
        subtitle: 'Deliverables, behaviors, and decisions that paid off',
        x: 80, y: 100, width: 390, height: 580,
        color: 'border-emerald-300 bg-emerald-50/60 text-emerald-900',
        headerBg: 'bg-emerald-100/90 text-emerald-800',
        stickyColor: 'green'
      },
      {
        id: 'delta',
        title: 'DELTA (Δ) (What needs to change)',
        subtitle: 'Constructive modifications for next sprint',
        x: 494, y: 100, width: 390, height: 580,
        color: 'border-sky-300 bg-sky-50/60 text-sky-900',
        headerBg: 'bg-sky-100/90 text-sky-800',
        stickyColor: 'blue'
      }
    ],
    defaultStickyNotes: [
      {
        id: 'pd-1',
        x: 140,
        y: 220,
        width: 180,
        height: 140,
        color: 'green',
        text: 'Awesome sprint velocity! Finished 3 story points ahead of target.',
        author: 'Sarah',
        votes: 5,
        rotation: -1
      },
      {
        id: 'pd-2',
        x: 710,
        y: 220,
        width: 180,
        height: 140,
        color: 'yellow',
        text: 'Refine sprint backlog acceptance criteria before sprint starts.',
        author: 'Alex',
        votes: 6,
        rotation: 1.5
      }
    ]
  },

  blank: {
    id: 'blank',
    title: 'Freeform Miro Canvas',
    category: 'Classic Agile',
    badge: 'Custom Board',
    recommendedTime: 'Flexible',
    teamSize: 'Any',
    description: 'A clean, open infinite canvas with dot grid. Design your own custom retrospective columns or sprint frameworks.',
    icon: 'Sparkles',
    badgeColor: 'bg-slate-500/10 text-slate-600 border-slate-500/20',
    zones: [],
    defaultStickyNotes: [
      {
        id: 'blank-1',
        x: 80, y: 100, width: 390, height: 580,
        color: 'yellow',
        text: 'Welcome to Cadence! Double click anywhere to drop your own sticky notes.',
        author: 'Bala',
        votes: 3,
        rotation: 0
      }
    ]
  },
  fiveWhys: {
    id: "fiveWhys",
    title: "5 Whys (Root Cause Analysis)",
    category: "Root Cause Analysis",
    badge: "RCA",
    recommendedTime: "30 mins",
    teamSize: "3-8 people",
    description: "Peel back symptoms one question at a time to uncover the true systemic cause behind an incident or missed sprint goal.",
    icon: "Search",
    badgeColor: "bg-[#177354]/10 text-[#177354] border-[#177354]/20",
    zones: [
      { id: "problem", title: "Problem Statement", subtitle: "What happened and what was the impact", x: 60, y: 80, width: 320, height: 240, color: "border-rose-300 bg-rose-50/80 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" },
      { id: "why1", title: "Why 1", subtitle: "First immediate reason", x: 340, y: 200, width: 320, height: 240, color: "border-amber-300 bg-amber-50/80 text-amber-950", headerBg: "bg-amber-100 text-amber-900", stickyColor: "yellow" },
      { id: "why2", title: "Why 2", subtitle: "What caused that condition", x: 620, y: 320, width: 320, height: 240, color: "border-orange-300 bg-orange-50/80 text-orange-950", headerBg: "bg-orange-100 text-orange-900", stickyColor: "orange" },
      { id: "why3", title: "Why 3–5", subtitle: "Deeper systemic or process cause", x: 900, y: 440, width: 320, height: 240, color: "border-violet-300 bg-violet-50/80 text-violet-950", headerBg: "bg-violet-100 text-violet-900", stickyColor: "purple" },
      { id: "rootfix", title: "Root Cause & Fix", subtitle: "Preventive action with owner", x: 1180, y: 560, width: 320, height: 240, color: "border-emerald-300 bg-emerald-50/80 text-emerald-950", headerBg: "bg-emerald-100 text-emerald-900", stickyColor: "green" }
    ],
    defaultStickyNotes: [
      { id: "fw-1", x: 100, y: 150, width: 280, height: 140, color: "pink", text: "Checkout deploy triggered 12-minute payment timeout on Friday.", author: "Facilitator", votes: 0, rotation: 0 },
      { id: "fw-2", x: 444, y: 150, width: 280, height: 140, color: "yellow", text: "Missing database index caused full table scan under peak load.", author: "Facilitator", votes: 0, rotation: 0 },
      { id: "fw-3", x: 1476, y: 150, width: 280, height: 140, color: "green", text: "Add automated EXPLAIN check to CI before production migrations.", author: "Facilitator", votes: 0, rotation: 0 }
    ]
  },
  fishbone: {
    id: "fishbone",
    title: "Fishbone / Ishikawa (RCA)",
    category: "Root Cause Analysis",
    badge: "RCA",
    recommendedTime: "45 mins",
    teamSize: "4-10 people",
    description: "Categorize contributing causes across people, code, tooling, and dependencies to fix systemic failure modes.",
    icon: "GitBranch",
    badgeColor: "bg-[#177354]/10 text-[#177354] border-[#177354]/20",
    zones: [
      { id: "fb-process", title: "Process & People", subtitle: "Handoffs, clarity, approvals, and communication", x: 80, y: 100, width: 390, height: 580, color: "border-[#e9dca8] bg-[#fef9e7]/60 text-[#3f3616]", headerBg: "bg-[#fef9e7] text-[#3f3616]", stickyColor: "yellow" },
      { id: "fb-code", title: "Architecture & Code", subtitle: "Design flaws, regressions, debt, or missing tests", x: 494, y: 100, width: 390, height: 580, color: "border-[#eccaca] bg-[#fdf2f2]/60 text-[#4a1f1f]", headerBg: "bg-[#fdf2f2] text-[#4a1f1f]", stickyColor: "pink" },
      { id: "fb-tools", title: "Tooling & Environment", subtitle: "CI/CD, staging drift, monitoring, or infrastructure", x: 908, y: 100, width: 390, height: 580, color: "border-[#cbd5e1] bg-[#f1f5f9]/70 text-[#1e293b]", headerBg: "bg-[#f1f5f9] text-[#1e293b]", stickyColor: "blue" },
      { id: "fb-actions", title: "Corrective Actions", subtitle: "Prioritized safeguards to prevent recurrence", x: 1322, y: 100, width: 390, height: 580, color: "border-[#c4dfd3] bg-[#f0f7f4]/60 text-[#1e3a2d]", headerBg: "bg-[#f0f7f4] text-[#1e3a2d]", stickyColor: "green" }
    ],
    defaultStickyNotes: []
  },
  postmortem: {
    id: "postmortem",
    title: "Blameless Incident Post-Mortem",
    category: "Root Cause Analysis",
    badge: "SRE",
    recommendedTime: "45 mins",
    teamSize: "4-12 people",
    description: "Review outages calmly without blame: map the timeline, surface contributing factors, and agree on durable fixes.",
    icon: "ShieldCheck",
    badgeColor: "bg-[#177354]/10 text-[#177354] border-[#177354]/20",
    zones: [
      { id: "pm-timeline", title: "Timeline & Impact", subtitle: "Key timestamps, detection, and customer impact", x: 80, y: 100, width: 390, height: 580, color: "border-[#cbd5e1] bg-[#f1f5f9]/70 text-[#1e293b]", headerBg: "bg-[#f1f5f9] text-[#1e293b]", stickyColor: "blue" },
      { id: "pm-factors", title: "Contributing Factors", subtitle: "What made the failure possible or harder to spot", x: 494, y: 100, width: 390, height: 580, color: "border-[#eccaca] bg-[#fdf2f2]/60 text-[#4a1f1f]", headerBg: "bg-[#fdf2f2] text-[#4a1f1f]", stickyColor: "pink" },
      { id: "pm-helped", title: "What Helped", subtitle: "Alerts, runbooks, or teamwork that sped recovery", x: 908, y: 100, width: 390, height: 580, color: "border-[#c4dfd3] bg-[#f0f7f4]/60 text-[#1e3a2d]", headerBg: "bg-[#f0f7f4] text-[#1e3a2d]", stickyColor: "green" },
      { id: "pm-prevent", title: "Preventive Actions", subtitle: "Follow-up tickets with owners and due sprints", x: 1322, y: 100, width: 390, height: 580, color: "border-[#e9dca8] bg-[#fef9e7]/60 text-[#3f3616]", headerBg: "bg-[#fef9e7] text-[#3f3616]", stickyColor: "yellow" }
    ],
    defaultStickyNotes: []
  },
  leanCoffee: {
    id: "leanCoffee",
    title: "Lean Coffee Workshop",
    category: "Workshops",
    badge: "Workshop",
    recommendedTime: "45 mins",
    teamSize: "3-12 people",
    description: "Agenda-less, democratic workshop where the team pitches topics, dot-votes, and timeboxes discussions.",
    icon: "Coffee",
    badgeColor: "bg-[#177354]/10 text-[#177354] border-[#177354]/20",
    zones: [
      { id: "lc-todo", title: "To Discuss", subtitle: "Pitch topics and dot-vote to prioritize", x: 80, y: 100, width: 390, height: 580, color: "border-[#e9dca8] bg-[#fef9e7]/60 text-[#3f3616]", headerBg: "bg-[#fef9e7] text-[#3f3616]", stickyColor: "yellow" },
      { id: "lc-doing", title: "Discussing", subtitle: "Current timeboxed topic (5 min default)", x: 494, y: 100, width: 390, height: 580, color: "border-[#cbd5e1] bg-[#f1f5f9]/70 text-[#1e293b]", headerBg: "bg-[#f1f5f9] text-[#1e293b]", stickyColor: "blue" },
      { id: "lc-done", title: "Done & Decisions", subtitle: "Key takeaways and agreed next steps", x: 908, y: 100, width: 390, height: 580, color: "border-[#c4dfd3] bg-[#f0f7f4]/60 text-[#1e3a2d]", headerBg: "bg-[#f0f7f4] text-[#1e3a2d]", stickyColor: "green" }
    ],
    defaultStickyNotes: []
  },
  impactEffort: {
    id: "impactEffort",
    title: "Impact vs. Effort Prioritization",
    category: "Workshops",
    badge: "Workshop",
    recommendedTime: "40 mins",
    teamSize: "4-12 people",
    description: "Sort improvement ideas and backlog bets by business value against engineering effort.",
    icon: "Target",
    badgeColor: "bg-[#177354]/10 text-[#177354] border-[#177354]/20",
    zones: [
      { id: "ie-quick", title: "Quick Wins", subtitle: "High impact, low effort — do first", x: 120, y: 90, width: 480, height: 310, color: "border-emerald-300 bg-emerald-50/80 text-emerald-950", headerBg: "bg-emerald-100 text-emerald-900", stickyColor: "green" },
      { id: "ie-major", title: "Major Projects", subtitle: "High impact, high effort — break down and plan", x: 640, y: 90, width: 480, height: 310, color: "border-sky-300 bg-sky-50/80 text-sky-950", headerBg: "bg-sky-100 text-sky-900", stickyColor: "blue" },
      { id: "ie-fill", title: "Fill-Ins", subtitle: "Low impact, low effort — batch when idle", x: 120, y: 430, width: 480, height: 310, color: "border-amber-300 bg-amber-50/80 text-amber-950", headerBg: "bg-amber-100 text-amber-900", stickyColor: "yellow" },
      { id: "ie-avoid", title: "Defer / Drop", subtitle: "Low impact, high effort — say no clearly", x: 640, y: 430, width: 480, height: 310, color: "border-rose-300 bg-rose-50/80 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" }
    ],
    defaultStickyNotes: []
  },
  workingAgreements: {
    id: "workingAgreements",
    title: "Team Working Agreements",
    category: "Workshops",
    badge: "Team Charter",
    recommendedTime: "45 mins",
    teamSize: "4-10 people",
    description: "Co-create clear expectations on communication, PR reviews, ceremonies, and focus time for a healthy squad.",
    icon: "Users",
    badgeColor: "bg-[#177354]/10 text-[#177354] border-[#177354]/20",
    zones: [
      { id: "wa-comms", title: "Communication", subtitle: "Slack norms, response SLAs, and async updates", x: 80, y: 100, width: 390, height: 580, color: "border-[#cbd5e1] bg-[#f1f5f9]/70 text-[#1e293b]", headerBg: "bg-[#f1f5f9] text-[#1e293b]", stickyColor: "blue" },
      { id: "wa-code", title: "Code & PR Reviews", subtitle: "Review turnaround, DoD, and pairing norms", x: 494, y: 100, width: 390, height: 580, color: "border-[#d8d0ea] bg-[#f6f4fb]/60 text-[#2e2444]", headerBg: "bg-[#f6f4fb] text-[#2e2444]", stickyColor: "purple" },
      { id: "wa-ceremonies", title: "Ceremonies & Focus", subtitle: "Core hours, meeting-free blocks, and timeboxes", x: 908, y: 100, width: 390, height: 580, color: "border-[#e9dca8] bg-[#fef9e7]/60 text-[#3f3616]", headerBg: "bg-[#fef9e7] text-[#3f3616]", stickyColor: "yellow" },
      { id: "wa-commit", title: "Shared Commitments", subtitle: "Agreements everyone signs off to uphold", x: 1322, y: 100, width: 390, height: 580, color: "border-[#c4dfd3] bg-[#f0f7f4]/60 text-[#1e3a2d]", headerBg: "bg-[#f0f7f4] text-[#1e3a2d]", stickyColor: "green" }
    ],
    defaultStickyNotes: []
  },
  hotAirBalloon: {
    id: "hotAirBalloon",
    title: "Hot Air Balloon",
    category: "Visual & Metaphor",
    badge: "Illustrated",
    recommendedTime: "35 mins",
    teamSize: "3-12 people",
    description: "Spot what lifts the team higher, what sunny skies lie ahead, what sandbags weigh you down, and which storm clouds to watch.",
    icon: "Cloud",
    badgeColor: "bg-sky-500/10 text-sky-700 border-sky-200",
    zones: [
      { id: "hab-air", title: "Hot Air (Lifting Us)", subtitle: "Energy, wins, and habits pushing us up", x: 60, y: 90, width: 380, height: 270, color: "border-orange-300 bg-orange-50/80 text-orange-950", headerBg: "bg-orange-100 text-orange-900", stickyColor: "orange" },
      { id: "hab-sky", title: "Sunny Skies (Ahead)", subtitle: "Opportunities and bright outcomes coming", x: 920, y: 90, width: 380, height: 270, color: "border-sky-300 bg-sky-50/80 text-sky-950", headerBg: "bg-sky-100 text-sky-900", stickyColor: "blue" },
      { id: "hab-bags", title: "Sandbags (Weight)", subtitle: "Blockers, toil, and friction slowing ascent", x: 60, y: 450, width: 380, height: 270, color: "border-rose-300 bg-rose-50/80 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" },
      { id: "hab-storm", title: "Storm Clouds (Risks)", subtitle: "Upcoming uncertainties to prepare for", x: 920, y: 450, width: 380, height: 270, color: "border-violet-300 bg-violet-50/80 text-violet-950", headerBg: "bg-violet-100 text-violet-900", stickyColor: "purple" }
    ],
    defaultStickyNotes: []
  },
  mountainClimber: {
    id: "mountainClimber",
    title: "Mountain Climber",
    category: "Visual & Metaphor",
    badge: "Illustrated",
    recommendedTime: "40 mins",
    teamSize: "4-12 people",
    description: "Map your sprint climb: celebrate the summit goal, credit your climbing gear, call out steep cliffs, and plan the next basecamp.",
    icon: "TrendingUp",
    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    zones: [
      { id: "mc-summit", title: "The Summit (Goal)", subtitle: "What reaching peak success looks like", x: 470, y: 60, width: 400, height: 230, color: "border-emerald-300 bg-emerald-50/80 text-emerald-950", headerBg: "bg-emerald-100 text-emerald-900", stickyColor: "green" },
      { id: "mc-gear", title: "Climbing Gear", subtitle: "Tools, teamwork, and habits that helped", x: 60, y: 260, width: 370, height: 260, color: "border-sky-300 bg-sky-50/80 text-sky-950", headerBg: "bg-sky-100 text-sky-900", stickyColor: "blue" },
      { id: "mc-cliffs", title: "Steep Cliffs", subtitle: "Hard obstacles and surprises on the climb", x: 930, y: 260, width: 370, height: 260, color: "border-rose-300 bg-rose-50/80 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" },
      { id: "mc-camp", title: "Next Basecamp", subtitle: "Action items before our next ascent", x: 470, y: 490, width: 400, height: 230, color: "border-amber-300 bg-amber-50/80 text-amber-950", headerBg: "bg-amber-100 text-amber-900", stickyColor: "yellow" }
    ],
    defaultStickyNotes: []
  },
  speedCar: {
    id: "speedCar",
    title: "Speed Car",
    category: "Visual & Metaphor",
    badge: "Illustrated",
    recommendedTime: "30 mins",
    teamSize: "3-10 people",
    description: "A fast, energetic metaphor: what turbocharged delivery, what parachute dragged velocity, roadblocks ahead, and the finish line.",
    icon: "Zap",
    badgeColor: "bg-amber-500/10 text-amber-700 border-amber-200",
    zones: [
      { id: "sc-engine", title: "Turbo Engine", subtitle: "What accelerated delivery this sprint", x: 60, y: 110, width: 380, height: 270, color: "border-emerald-300 bg-emerald-50/80 text-emerald-950", headerBg: "bg-emerald-100 text-emerald-900", stickyColor: "green" },
      { id: "sc-finish", title: "Finish Line", subtitle: "Next sprint goal & target outcome", x: 920, y: 110, width: 380, height: 270, color: "border-sky-300 bg-sky-50/80 text-sky-950", headerBg: "bg-sky-100 text-sky-900", stickyColor: "blue" },
      { id: "sc-chute", title: "Parachute (Drag)", subtitle: "What slowed the car down", x: 60, y: 450, width: 380, height: 270, color: "border-rose-300 bg-rose-50/80 text-rose-950", headerBg: "bg-rose-100 text-rose-900", stickyColor: "pink" },
      { id: "sc-road", title: "Roadblocks Ahead", subtitle: "Risks, potholes, and dependencies", x: 920, y: 450, width: 380, height: 270, color: "border-amber-300 bg-amber-50/80 text-amber-950", headerBg: "bg-amber-100 text-amber-900", stickyColor: "yellow" }
    ],
    defaultStickyNotes: []
  }
};
