/* ============================================================================
 *  site.ts — THE ONLY FILE YOU NEED TO EDIT FOR ROUTINE UPDATES.
 *
 *  Change the brand name, bio text, outbound links, or the channel list here.
 *  Nothing in src/components or src/app needs to be touched to add a channel,
 *  reword a bio line, or swap a portfolio URL.
 * ========================================================================= */

/* ---------------------------------------------------------------- brand -- */

/** Change this one line to rebrand: "Crantwiz Media", "Crantwiz Network"... */
export const BRAND = "Crantwiz";

/** Revealed when the Crantwiz heading is hovered, same as the homepage
 *  heading. Leading space because it continues the heading on the same line. */
export const BRAND_ASIDE =
  " pulled this name out of thin air cause I thought it sounded cool";

/** Typeface for the whole site. Flip this one word to compare.
 *  Add another option by adding an `html.font-NAME` block in globals.css. */
export const FONT: "lexend" | "arial" = "lexend";

/** How often the server re-fetches YouTube stats, in seconds. 300 = 5 minutes.
 *  Costs 1 quota unit per refresh (free allowance is 10,000/day). */
/** Where the Crantwiz site lives.
 *  While it shares this deployment it is the "/crantwiz" route. Once Crantwiz
 *  has its own domain, paste the full URL here (e.g. "https://crantwiz.com")
 *  and every link to it across the site becomes an external link that opens in
 *  a new tab. No other file needs to change: this is the only place the
 *  address is written down. */
export const CRANTWIZ_URL = "/crantwiz";

/** Where this site actually lives. Used to turn relative paths into the
 *  absolute URLs that link previews need, since a chat app resolving an image
 *  has no page to resolve it against. */
export const SITE_URL = "https://tizzi.me";

/** The one contact given out anywhere on the site. Shown in the footer. */
export const DISCORD_URL = "https://discord.com/users/964523481666560061";

export const STATS_REVALIDATE_SECONDS = 300;

/* ----------------------------------------------------------------- types -- */

/** One picture in a gallery. Leave `images` empty and the gallery says so
 *  rather than rendering broken frames. Drop files in /public and point `src`
 *  at them, e.g. "/japan/invite.png". */
export type GalleryImage = {
  src: string;
  alt: string;
  caption?: string;
  /** Consecutive pictures sharing a group become one figure under one
   *  caption, so a pair does not repeat the same line twice. */
  group?: string;
  /** Draw the caption over the picture, large. Meant for an emoji, not a
   *  sentence. */
  overlay?: boolean;
};

export type Segment =
  | { kind: "text"; value: string }
  | { kind: "link"; value: string; href: string; newTab?: boolean }
  /** Inline phrase that expands into a small story card on hover/tap.
   *  `title` is optional: leave it out when the card is one paragraph and a
   *  heading would just be repeating the phrase you hovered. */
  | {
      kind: "reveal";
      value: string;
      title?: string;
      body: string;
      href?: string;
      hrefLabel?: string;
    }
  /** Hidden until clicked. For things that are better as a small surprise. */
  | { kind: "spoiler"; value: string; reveal: string }
  /** A phrase that carries a set of pictures. Hovering it continues the
   *  sentence with `lead`; clicking it opens the pictures. */
  | {
      kind: "gallery";
      value: string;
      /** Shown on hover, to tease rather than explain. */
      teaser: string;
      /** The rest of the sentence, revealed beside the phrase on hover. */
      lead: string;
      title: string;
      images: GalleryImage[];
    }
  /** A phrase that finishes its own sentence on hover. Same treatment as
   *  the gallery phrase, without the pictures. */
  | { kind: "aside"; value: string; lead: string }
  /** A nested drop-down inside the extras list. Same motion as "other stuff",
   *  but it carries its own items and owns its own open state. */
  | { kind: "expandable"; value: string; items: Paragraph[] }
  /** Toggles a list of extra items open. Used once, for "other stuff". */
  | { kind: "disclosure"; value: string };

export type Paragraph = Segment[];

export type Stats = {
  subscribers: number;
  views: number;
  videos: number;
};

export type Channel = {
  /** URL-safe id, also used as the React key. */
  slug: string;
  name: string;
  /** The UC... id from the channel URL. Used for the API call. */
  channelId: string;
  /** Short role line, shown under the name. */
  /** Optional one-liner under the name. */
  role?: string;
  /** Someone to thank, shown when the card is hovered.
   *  `emphasis` names a phrase inside `text` to set in the solid colour, for
   *  the bit that is said with weight. */
  credit?: {
    name: string;
    avatar: string;
    text: string;
    emphasis?: string;
  };
  /** The strategy note — one or two sentences. */
  note: string;
  /** Optional badge, e.g. a standout video result. */
  highlight?: string;
  /** Marks the flagship channel so it can lead the grid. */
  flagship?: boolean;
  /** Shown only if the YouTube API is unreachable or no key is set.
   *  Leave undefined and the card renders a dash instead of a wrong number. */
  fallback?: Stats;
};

export type OutboundLink = {
  label: string;
  href: string | null;
  /** Shown on hover or tap. Keep it to a sentence or two. */
  note?: string;
  /** Optional link inside that note. */
  noteLink?: { label: string; href: string | null };
};

/** One entry on the /scripts page. Adding another is adding one object here.
 *  View counts are live from YouTube; the typed one is only the fallback. */
export type Script = {
  slug: string;
  title: string;
  /** Any normal YouTube URL; the video id is pulled out of it. */
  youtubeUrl: string;
  /** Optional aside, shown in brackets after the title. */
  note?: string;
  /** Written out as you want it displayed, e.g. "380K+". */
  views: string;
  /** The Google Doc for the script itself. Leave out to hide the link. */
  docUrl?: string;
};

/* ------------------------------------------------------------------ site -- */

export const person = {
  name: "Tizzi",
  /* The page heading. It says what he does rather than hello, so the opening
     line underneath can get straight on with the detail. */
  greeting: "Creative Director (YouTube)",
  /* What the title actually covers, revealed on hover. The title alone is a
     job description; this is the work. Leading space because it continues the
     heading on the same line. */
  greetingAside: " Ideation/Scripting/Editing/Thumbnails",
  /* The short form, for the link preview card. The heading on the page keeps
     the "(YouTube)" because it is answering "director of what"; on a card with
     nothing else on it, the bracket is just noise. */
  role: "Creative Director",
};

export const TWITTER_URL: string | null = "https://x.com/tizzi_k";

/** The landing-page bio. Each array is one paragraph; each paragraph is a list
 *  of segments so a phrase can carry a link, a reveal, or a disclosure.
 *
 *  Deliberately short. The page should say who you are and stop; anything
 *  more is behind something the visitor chooses to open. */
export const bio: Paragraph[] = [
  [
    /* Toronto taken out on purpose. To put it back, the original line was:
         "Go by Tizzi online. I'm 17, living in Toronto. Running " */
    /* Was: "I'm 17, running [Crantwiz], a small network of YouTube channels."
       "own channels" is the link into /crantwiz now. Since the Network
       section came off the homepage this is the only way in from here. */
    {
      kind: "text",
      value: "Go by Tizzi online. I'm 17, working on some of my ",
    },
    {
      kind: "link",
      value: "own channels",
      href: CRANTWIZ_URL,
      newTab: true,
    },
    { kind: "text", value: "." },
  ],
  /* The app line, linked to the landing page of the thing being built. */
  [
    {
      kind: "text",
      value: "Currently trying my hand at ",
    },
    /* The mobile game. */
    {
      kind: "link",
      value: "mobile",
      href: "https://scraplinegame.pages.dev/",
      newTab: true,
    },
    { kind: "text", value: " and " },
    /* The web app. */
    {
      kind: "link",
      value: "web app",
      href: "https://swivofpv.pages.dev/",
      newTab: true,
    },
    { kind: "text", value: " development." },
  ],
  [
    {
      kind: "text",
      value:
        "Started out as a video editor and now obsessed with all things YouTube. Also on ",
    },
    {
      kind: "link",
      value: "Everygen's",
      href: "https://everygen.ai/",
      newTab: true,
    },
    { kind: "text", value: " hiring team (scouting talent)." },
  ],
  [
    { kind: "text", value: "Outside of YouTube, I sometimes do " },
    { kind: "disclosure", value: "other stuff" },
    { kind: "text", value: " too." },
  ],
];

/** Opened by the "other stuff" link above. Same segment format as the bio, so
 *  these can carry reveals, spoilers and galleries too. */
export const otherStuff: Paragraph[] = [
  [
    { kind: "text", value: "Finished top 30 in a " },
    {
      kind: "reveal",
      value: "game jam",
      body: "Hack Club is a global nonprofit network of student led high school coding clubs. They basically want teens to code and ship stuff. I finished in the top 30 of their Shiba Arcade event. The game is still playable, and it's pretty rough around the edges, but I'm still happy with how it turned out since it was my first time.",
      href: "https://lovely-torte-2b3aef.netlify.app/tizzis%20final%20game%20tt",
      hrefLabel: "Play the game",
    },
    { kind: "text", value: " hosted by " },
    {
      kind: "link",
      value: "Hack Club",
      href: "https://shiba.hackclub.com/",
    },
    { kind: "text", value: " and won a " },
    {
      kind: "gallery",
      value: "trip to Japan",
      teaser: "there are pictures",
      title: "Shiba Arcade",
      /* Opens with the full stop that closes "trip to Japan", because the
         paragraph supplies its own after this segment and that one then lands
         at the very end of the sentence. */
      lead: ". 🥹 Wasn't able to go due to visa complications",
      /* The files these point at live in public/japan. Anything that fails to
         load is dropped from the gallery rather than showing a broken frame,
         so a missing file is invisible rather than embarrassing. */
      images: [
        {
          src: "/japan/invite.png",
          alt: "The invitation email to the Shiba Arcade exhibition at Spacebar Studio",
          caption: "The invite.",
        },
        {
          src: "/japan/arcade.jpg",
          alt: "Participants building arcade cabinets at Spacebar Studio",
          caption: "From the people who made it.",
        },
        {
          src: "/japan/room.png",
          alt: "Someone asleep in a bunk at the venue",
        },
        {
          src: "/japan/ticket.png",
          alt: "The order for the first 30 tickets to Shiba Arcade",
          caption: "Bought the ticket.",
        },
        {
          src: "/japan/couldnt-go.png",
          alt: "A list of people who bought a ticket and then could not go",
          caption: "🥀",
          overlay: true,
        },
        {
          src: "/japan/la-peace.png",
          alt: "The la peace meme",
          caption: "Sucked a lot in the moment, but I've found la peace.",
        },
      ],
    },
    { kind: "text", value: "." },
  ],
  [
    {
      kind: "expandable",
      value: "some random facts about me",
      items: [
        [
          {
            kind: "text",
            value:
              "I was really into Rubik's Cubes during Covid. My best 3x3 solve was around 18 seconds.",
          },
        ],
        [
          { kind: "text", value: "I can type at around " },
          {
            kind: "reveal",
            value: "120 wpm",
            body: "Genuinely one of the most underrated skills to have. Saves a ton of time in the long run.",
          },
        ],
        [{ kind: "text", value: "I LOVE drones." }],
        [{ kind: "text", value: "Also into Robotics/tech" }],
        [
          { kind: "text", value: "The skill I'm most proud of: " },
          {
            kind: "spoiler",
            value: "I can make it work",
            reveal: "I can make it work.",
          },
        ],
      ],
    },
  ],
];

/** Outbound portfolio links. href: null renders a "coming soon" placeholder. */
export const links: OutboundLink[] = [
  {
    label: "Editing portfolio",
    /* Was the Google Site, https://sites.google.com/view/tizzi-portfolio/home */
    href: "/editing",
    note: "This is really outdated. But I post my latest work on",
    noteLink: { label: "Twitter/X", href: TWITTER_URL },
  },
  {
    label: "Thumbnail portfolio",
    href: "https://dazzling-bonbon-df7594.netlify.app/",
    note: "This one's pretty outdated too. I don't really consider myself a \"thumbnail artist\" these days.",
  },
  {
    label: "Scripts portfolio",
    href: "/scripts",
    note: "Mostly read through and edit scripts instead of writing from scratch.",
  },
];

/* --------------------------------------------------------------- editing -- */

/** Shown under the heading on /editing. Copied from the old Google Site. */
export const EDITING_LINES = [
  "Story > Effects",
  "Always on schedule",
  "Just send the footage, I'll handle the editing without needing constant input.",
];

export const EDITING_CONTACT = "Let's work together :)";

/** A channel edited for. `subscribers` is the figure from the old Google Site,
 *  used whenever there is no live count. With a `channelId` the live
 *  subscriber count from YouTube replaces it.
 *
 *  `network: true` marks a Crantwiz channel. Those stay behind the network
 *  password here too, the same as on /crantwiz, so they are never sent to a
 *  visitor who has not unlocked it. */
export type EditingClient = {
  name: string;
  /** Left out when the channel is gone, so nothing links to a dead page. */
  href?: string;
  channelId?: string;
  subscribers: string;
  /** Profile picture from the Google Site. */
  avatar?: string;
  /** Aside after the count, e.g. "main". */
  note?: string;
  network?: boolean;
};

/** One edited video. `views` is the fallback figure; the live count from
 *  YouTube replaces it. The count is only shown with `showViews`, the same
 *  videos the Google Site labelled: the rest are there for the edit, not the
 *  numbers. */
export type EditedVideo = {
  youtubeUrl: string;
  title: string;
  channel: string;
  views: number;
  showViews?: boolean;
  short?: boolean;
  network?: boolean;
};

/** Flip to true to show the Crantwiz channels (Star Anime, Forge) and their
 *  videos to everyone on /editing. While false they need the network password,
 *  the same one as /crantwiz. */
export const EDITING_SHOWS_NETWORK = true;

/** Client messages, best first. Screenshots in public/editing/testimonials.
 *
 *  They were taken at different zoom levels, so each has its own `scale`,
 *  measured so the Discord text comes out the same size in all of them (about
 *  16px for a line with descenders). The order also packs them into tidy rows
 *  on a wide screen: Fabio, Ned, then pairs, then the last three together. */
export const testimonials = [
  { src: "/editing/testimonials/fabio.png", width: 1280, height: 344, scale: 0.73, alt: "fabio468: Wow dude this is insanely well paced. And you delivered in like 6 hrs. Nahhhh you’re flexing on me. Insanely well done" },
  { src: "/editing/testimonials/ned-murray.png", width: 1280, height: 118, scale: 0.73, alt: "Ned Murray: You want to do another one after this? My other staff member is a lemon and I would rather pay you twice" },
  { src: "/editing/testimonials/machine.png", width: 504, height: 168, scale: 0.76, alt: "Bro you are a machine!!! I’ve just checked the sheet!!!" },
  { src: "/editing/testimonials/ash.png", width: 779, height: 308, scale: 0.55, alt: "Ash: let me check it out now. dude this is so good" },
  { src: "/editing/testimonials/wamp.png", width: 864, height: 178, scale: 0.47, alt: "wamp: MY MAN THIS VIDEO IS AMAZING" },
  { src: "/editing/testimonials/chica.png", width: 966, height: 323, scale: 0.485, alt: "chica: send paypal" },
  { src: "/editing/testimonials/kirill.png", width: 1254, height: 165, scale: 0.55, alt: "Kirill: Fully reviewed, great broll choice" },
  { src: "/editing/testimonials/randy.png", width: 565, height: 167, scale: 0.53, alt: "randy: This my friend is a banger. Great work" },
  { src: "/editing/testimonials/loots.png", width: 583, height: 125, scale: 0.53, alt: "Loots: You rock!" },
  { src: "/editing/testimonials/zesh.png", width: 604, height: 170, scale: 0.53, alt: "Zesh: Yoo @Tizzi Looks sick" },
];

export const editingClients: EditingClient[] = [
  {
    name: "Loot Llama",
    avatar: "/editing/clients/loot-llama.png",
    href: "https://www.youtube.com/@lootsyt",
    channelId: "UC2JX99xHXPSk4JD1-Exg_pA",
    subscribers: "620K",
  },
  {
    name: "Chica",
    avatar: "/editing/clients/chica.png",
    href: "https://www.youtube.com/@chicalive",
    channelId: "UCKfFviyQkZMTOIJpxfbESUg",
    subscribers: "2.1M",
  },
  {
    name: "Cheevz",
    avatar: "/editing/clients/cheevz.png",
    href: "https://www.youtube.com/@CheevzYT",
    channelId: "UCpiiKb64lXnb_eDC1GJixww",
    subscribers: "334K",
  },
  {
    name: "JarAnime",
    avatar: "/editing/clients/jaranime.png",
    href: "https://www.youtube.com/@jaranime0",
    channelId: "UCt-P4Z2jWlxAlOLOURgM6gA",
    subscribers: "100K",
  },
  {
    name: "Forge",
    avatar: "/editing/clients/forge.png",
    href: "https://www.youtube.com/channel/UCru3lHd7hvDsOePEIKeK9Vw",
    channelId: "UCru3lHd7hvDsOePEIKeK9Vw",
    subscribers: "3.4K",
    network: true,
  },
  {
    name: "Specular",
    avatar: "/editing/clients/specular.png",
    href: "https://www.youtube.com/@SpecularNove",
    channelId: "UC366hEEKJlXs6T-90SOFvug",
    subscribers: "36.5K",
  },
  /* Crylo and ImDrew took their channels down, so they keep the figures typed
     on the Google Site and have no link. */
  {
    /* Channel taken down, so no link. */
    name: "Crylo",
    avatar: "/editing/clients/crylo.png",
    subscribers: "10K",
  },
  {
    name: "Jac",
    avatar: "/editing/clients/jac.png",
    href: "https://www.youtube.com/@JacccBlox",
    channelId: "UCjExxl8VXy0MdmCtNYaz7UA",
    subscribers: "107K",
    note: "main",
  },
  {
    name: "Lockin Junior",
    avatar: "/editing/clients/lockin-junior.png",
    href: "https://www.youtube.com/@lockinjunior",
    channelId: "UCxjnPUhT7rAjZv2yfQjduFw",
    subscribers: "81K",
  },
  {
    /* Channel taken down, so no link. */
    name: "ImDrew",
    avatar: "/editing/clients/imdrew.png",
    subscribers: "33K",
  },
  {
    name: "Star Anime",
    avatar: "/editing/clients/star-anime.png",
    href: "https://www.youtube.com/@StarAnime0",
    channelId: "UCW-RsP9NXc_4pWZqucRnPAA",
    subscribers: "11K",
    network: true,
  },
];

/** Exactly the Google Site order, which is deliberate: the first one sits
 * beside the heading, then in pairs: two new
 * Roblox edits (no counts, new channel), four anime videos that did well
 * (counts shown), an anime and a Roblox edit that did not (no counts, the
 * edit is still good), then the Loot Llama Shorts. */
export const editedVideos: EditedVideo[] = [
  {
    youtubeUrl: "https://youtu.be/o1ZXU-JnJtA",
    title: "By FAR, The Most Philosophical Anime",
    channel: "Star Anime",
    views: 276_770,
    showViews: true,
    network: true,
  },
  {
    youtubeUrl: "https://youtu.be/GIHdrUV4-Dc",
    title: "I Built The SAFEST Base in 99 Nights In The Forest With ZERO Robux!",
    channel: "Forge",
    views: 1_533,
    network: true,
  },
  {
    youtubeUrl: "https://youtu.be/9LiPV45r-zM",
    title: "Upgrading My Subscribers Accounts In Blox Fruits!",
    channel: "Forge",
    views: 7_446,
    network: true,
  },
  {
    youtubeUrl: "https://youtu.be/OXdBvXPF2mQ",
    title: "The Greatest Depiction of Child Abuse in Anime",
    channel: "Star Anime",
    views: 872_510,
    showViews: true,
    network: true,
  },
  {
    youtubeUrl: "https://youtu.be/EuTohhhZysQ",
    title: "The ENTIRE Story Of Tokyo Ghoul In 109 Minutes",
    channel: "JarAnime",
    views: 1_298_058,
    showViews: true,
  },
  {
    youtubeUrl: "https://youtu.be/d9SefOlRp5M",
    title: "The ENTIRE Story Of Fullmetal Alchemist In 120 Minutes",
    channel: "JarAnime",
    views: 409_872,
    showViews: true,
  },
  {
    youtubeUrl: "https://youtu.be/mM5FHYvBEc0",
    title: "When Two Authors Write The Same Story Differently",
    channel: "Star Anime",
    views: 186_802,
    showViews: true,
    network: true,
  },
  {
    youtubeUrl: "https://youtu.be/0B92BnjtUzw",
    title: "The ENTIRE Story Of Look Back In 18 Minutes | No AI Voice",
    channel: "Star Anime",
    views: 621,
    network: true,
  },
  {
    youtubeUrl: "https://youtu.be/gDl_H2lZc0g",
    title: "Trolling Toxic GIRLS With HACKS In Escape Tsunami For Brainrots!",
    channel: "Cadeez",
    views: 1_825,
  },
  {
    youtubeUrl: "https://youtube.com/shorts/cE1zIPsDFbY",
    title: "Fortnite TRIVIA!",
    channel: "Loot Llama",
    views: 365_426,
    showViews: true,
    short: true,
  },
  {
    youtubeUrl: "https://youtube.com/shorts/gV5jEcvSc2U",
    title: "Fortnite Trivia! 🧐",
    channel: "Loot Llama",
    views: 630_238,
    showViews: true,
    short: true,
  },
  {
    youtubeUrl: "https://youtube.com/shorts/Cm0YCWA7Cmg",
    title: "Fortnite TRIVIA!",
    channel: "Loot Llama",
    views: 157_845,
    showViews: true,
    short: true,
  },
  {
    youtubeUrl: "https://youtube.com/shorts/wM29dXWzBTo",
    title: "Fortnite TRIVIA",
    channel: "Loot Llama",
    views: 177_187,
    showViews: true,
    short: true,
  },
];

/* --------------------------------------------------------------- scripts -- */

/** Shown under the heading on /scripts. */
export const SCRIPTS_INTRO = "A few scripts I've worked on.";

export const SCRIPTS_NOTE =
  "There aren't many here because these days I mostly read through and edit scripts rather than writing whole ones from scratch.";

/** The second line under the intro: what "editing other people's scripts"
 *  actually involves, so the short list above does not undersell it. */
export const SCRIPTS_INVOLVEMENT =
  "I'm still heavily involved in almost all of them. I write almost all of the intros (for the videos I produce) myself, cause I'm extremely picky when it comes to that.";

/** Add an entry by adding an object. Nothing else needs touching.
 *
 *  `views` is what shows if YouTube cannot be reached; otherwise it is live. */
export const scripts: Script[] = [
  {
    slug: "child-abuse-anime",
    title: "The Greatest Depiction of Child Abuse in Anime",
    youtubeUrl: "https://youtu.be/OXdBvXPF2mQ",
    views: "872K+",
    note: "scripted the first half",
    docUrl:
      "https://docs.google.com/document/d/14ifkEmnqCZVVhKBKJGE9QLPALFreTdAPrJg2T3un3NU/edit?usp=sharing",
  },
  {
    slug: "two-authors-same-story",
    title: "When Two Authors Write The Same Story Differently",
    youtubeUrl: "https://youtu.be/mM5FHYvBEc0",
    views: "186K+",
    docUrl:
      "https://docs.google.com/document/d/1cgBynF90vbcYqeaZ2t_YSkLUpSb-JO2aNJSW2xyBFRw/edit?usp=sharing",
  },
  {
    slug: "blox-fruits-money-glitches",
    title:
      'ABUSING All "Billion Money" Glitches in BLOX FRUITS! | 1st 2nd and 3rd Sea!',
    youtubeUrl: "https://youtu.be/u1Yg_ORtdbs",
    views: "185K+",
    note: "a gaming video, so not much to script. Rough outline and the overall idea of the video",
    docUrl:
      "https://docs.google.com/document/d/1JTiAjZV3ebExbtYSqvVDfnkcq05rjdtgOHsV_u0A57Q/edit?usp=sharing",
  },
];

/* -------------------------------------------------------------- channels -- */

/** Shown under the grid. */
export const NETWORK_NOTE = "More channels will be added soon.";

/** Append to this array to add a channel. No component changes needed. */
export const channels: Channel[] = [
  {
    slug: "staranime",
    name: "Star Anime",
    channelId: "UCW-RsP9NXc_4pWZqucRnPAA",
    /* No days to monetize badge here on purpose. It was 80: first upload
       Dec 30, 2025, accepted into YPP Mar 20, 2026. */
    highlight: "2nd video is at 870K+ views",
    note: "The flagship channel and the fastest growing one in the network. I do everything on it myself apart from the scripts and the voiceover (though I still review every script closely)",
    credit: {
      name: "Alserex",
      avatar: "/people/alserex.png",
      text: "Huge shoutout to Alserex, couldn't have done it without him. 10/10 voiceovers, literally THE best person I could have met for this 🍀",
      emphasis: "THE best",
    },
    flagship: true,
  },
  {
    slug: "also-ran",
    name: "Forge",
    channelId: "UCru3lHd7hvDsOePEIKeK9Vw",
    /* First upload Jun 23, 2025. Accepted into YPP Jul 12, 2025. */
    highlight: "19 days to monetize",
    note: "I don't really post on this one anymore, but it gave me my first taste of success with long form YouTube.",
    credit: {
      name: "SednaFlyz",
      avatar: "/people/sednaflyz.png",
      text: "Videos were recorded by SednaFlyz.",
    },
  },
];

/** Convenience: flagship first, then the rest in the order written above. */
export const orderedChannels: Channel[] = [...channels].sort(
  (a, b) => Number(Boolean(b.flagship)) - Number(Boolean(a.flagship)),
);
