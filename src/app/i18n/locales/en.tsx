import type { WorkCopy, WorkProject } from "../../portfolioWork";

const aiSupport = [
  {
    title: "Personalised AI advice",
    need: "How can you write with AI and keep a distinctive voice?",
    method: "I compare a writing sample with an AI draft. Together we identify the words and phrases worth keeping, then test new instructions on a LinkedIn post or newsletter.",
    result: "You’ll leave with a reusable prompt tailored to the voice you want and an editing checklist for your next drafts.",
  },
  {
    title: "AI use assessment",
    need: "You already use AI. Which tasks does it actually help with?",
    method: "I review how you draft, adapt and approve content. I identify where AI helps, where it creates extra editing work and where a human review is missing.",
    result: "You’ll receive an assessment of which practices to keep, change or stop, with a prioritised action list.",
  },
  {
    title: "Change management support",
    need: "How can you make AI part of your daily work, on your own or with a team?",
    method: "I help you set guidelines for responsible AI use. We test them on a campaign or newsletter, deciding what to delegate to AI, which sources to check and how to approve each piece before publishing.",
    result: "You’ll have a workflow and a plan to put it into practice. If you work with others, an AI use policy will also spell out who is responsible for what.",
  },
];

const en = {
  a11y: {
    skipToContent: "Skip to main content",
  },

  homeEditorial: {
    viewCv: "View my résumé",
    seeWork: "Explore my work",
    recommendations: "Recommendations",
    selectRecommendation: "Show this recommendation · {{name}}",
    teaserExamples: [
      {
        role: "Campaign manager",
        quote: "Carole helped us organise our campaign content. We knew what to publish, where to share it, and when.",
      },
      {
        role: "Communications director",
        quote: "The French and English copy kept the same voice. Both versions read naturally.",
      },

      { role: "Editorial lead", quote: "Carole helped us find the right words for our messages and organise the content for our next season." },
      { role: "Programme coordinator", quote: "Communication was clear from the first conversation. We had a shared direction and materials that were easy to pass on." },
    ],
    teaserRecommendation: "Blurred preview",
    pauseRecommendations: "Pause carousel",
    resumeRecommendations: "Resume carousel",
    latestArticles: "Latest blog posts",
    allArticles: "View all articles",
  },

  work: {
    intro: "Digital communications and graphic design projects, with the context and my contribution to each one.",
    seeAll: "View all work",
    viewProject: "View project",
    back: "All work",
    context: "Context",
    contribution: "My role",
    actions: "What I did",
    reference: "Related publication",
    projects: {
      "forum-metiers-communication": {
        title: "Forum des métiers de la communication",
        discipline: "Event coordination",
        summary: "I coordinated the Forum with Les Pros de la Comm du Bénin, from school visits to live coverage of the panels.",
        context: "In December 2026, Les Pros de la Comm du Bénin brought professionals and young people exploring careers in communications together in Cotonou. The Forum opened on 11 December at CCI Bénin.",
        contribution: "As volunteer project manager, I coordinated event planning and communications. I connected the teams with the association’s leadership to discuss proposals and decisions.",
        phases: [
          {
            title: "Before the Forum · Meeting students",
            paragraphs: [
              "I identified schools and arranged visits with teaching staff. We introduced students to careers in digital communications and invited them to meet professionals at the Forum.",
              "I also coordinated publicity with the team. When deadlines were tight, I designed some of the posters to support our graphic designer.",
            ],
          },
          {
            title: "During the Forum · Bringing the panels to a remote audience",
            paragraphs: [
              "The content creator and I planned how to cover each session. He shot and prepared the photos and videos while I followed the discussions, picking out key ideas and quotes.",
              "From the first day to the last, I wrote and published summaries as the panels unfolded, pairing them with images from each session. People who could not travel to Cotonou could follow the conversations live.",
            ],
          },
        ],
        sourceLabel: "See the Forum’s opening post",
      },
      "fellowship-open-dev-local": {
        title: "Open Dev Local Fellowship",
        discipline: "Digital communications · AfriCitizen",
        summary: "At AfriCitizen, I introduced the Fellowship on LinkedIn and Facebook by sharing stories about facilitators working in communities across Benin.",
        context: "AfriCitizen works in Benin in partnership with the Open Government Partnership (OGP). As part of this work, the Open Dev Local Fellowship campaign gave facilitators a platform to share the needs residents raised with them.",
        contribution: "I managed the Fellowship’s social media communications, focusing on LinkedIn and Facebook. I also published a few posts on Instagram. My report covers 16 LinkedIn posts and 14 Facebook posts from 20 May to 7 September 2026.",
        phases: [
          {
            title: "Explaining the programme on LinkedIn",
            paragraphs: [
              "I used two carousels to explain how facilitators were deployed across municipalities and what local data means.",
              "The launch post on 20 May received the most impressions (1,562). The 25 May carousel on facilitator deployment drew the most engagements (280), including 259 clicks.",
            ],
          },
          {
            title: "Sharing stories from the field on Facebook",
            paragraphs: [
              "I shared accounts from facilitators, covered surveys in Djougou and highlighted the needs residents raised in Ganvié. The story from Péhunco was the campaign’s most viewed Facebook post, with 4,226 views and 10 shares.",
              "June accounted for 58.4% of Facebook views. The challenge results on 30 June drew 3,205 views and 142 clicks. In July, the post on facilitator selection received more comments than any other campaign post on Facebook (14).",
            ],
          },
          {
            title: "What I learned from the campaign",
            paragraphs: [
              "The two LinkedIn carousels generated 437 of the 744 clicks. That’s nearly six in ten clicks from just two of the 16 posts. I’d use this format again to explain a new phase of the programme.",
              "Facebook drew 53 comments compared with 20 on LinkedIn, despite having two fewer posts. To encourage discussion, I’d share more community stories and address practical questions about joining the programme.",
            ],
          },
        ],
        sourceLabel: "Explore AfriCitizen",
      },
      "women-it": {
        title: "Women’It",
        discipline: "Video presentation",
        summary: "Presenting the video announcing that registration had opened for the second phase of Women’It.",
        context: "In March 2021, the nonprofit Je Veux Briller announced registration for the second phase of Women’It, its digital marketing training programme.",
        contribution: "I presented the announcement video. Later, as a communications assistant at the nonprofit, I helped deliver the programme.",
        actions: [
          "Present the announcement video for Je Veux Briller.",
          "Help create educational content for social media.",
          "Support event logistics and follow up with participants during the programme.",
        ],
        sourceLabel: "See the announcement from Je Veux Briller",
      },
      "investir-au-benin": {
        title: "Investir au Bénin",
        discipline: "Digital communications",
        summary: "Contributing to the editorial strategy, writing articles and managing the project’s digital channels.",
        context: "Investir au Bénin shares information on investment opportunities in Benin through online content and events.",
        contribution: "As a digital communications officer, I contributed to developing and rolling out the communications strategy.",
        actions: [
          "Write articles about investment opportunities in Benin.",
          "Manage and update the project’s digital channels.",
          "Help coordinate events and outreach activities.",
        ],
        sourceLabel: "See my Instagram post",
      },
      "slingshot": {
        title: "Slingshot",
        discipline: "Graphic design",
        summary: "A logo published in my Behance portfolio.",
        context: "Slingshot is one of the visual identity projects presented in my graphic design portfolio.",
        contribution: "I published the logo under the title “Slingshot logo”. The Behance page shows the work as I presented it.",
        sourceLabel: "See the Behance publication",
      },
      "wegal-space": {
        title: "Wegal Space / Wegal Connect",
        discipline: "Editorial coordination",
        summary: "Planning content and coordinating communications for programmes.",
        context: "Wegal’s programmes used several channels, including a blog, social media and visual materials.",
        contribution: "As a digital communications officer, I contributed to the editorial calendar and coordinated communications for the programmes.",
        actions: [
          "Plan and create content for social media and the blog.",
          "Help structure the editorial calendar.",
          "Follow up on visual production and contribute to internal and external communications.",
        ],
        sourceLabel: "Read my Women in Tech Benin profile",
      },
      "pawpy": {
        title: "Pawpy",
        discipline: "Visual identity exercise",
        summary: "A logo exercise combining a leash, a hand and a circle.",
        context: "I shared Pawpy as part of #1day1Design, a graphic design challenge.",
        contribution: "I explored a symbol for Pawpy and shared the design reasoning in a carousel.",
        actions: [
          "Build a symbol combining a leash, a hand and a circle.",
          "Show the logo and an example of its application in the carousel.",
        ],
        sourceLabel: "See the Instagram carousel",
      },
    } satisfies Record<WorkProject["slug"], WorkCopy>,
  },

  nav: {
    aboutHint: "My background and how I work",
    workHint: "Campaigns, events and graphic design",
    cvHint: "Experience, education and awards",
    profile: "About & work",
    work: "Selected work",
    home: "Home",
    services: "Services",
    manifesto: "Manifesto",
    about: "About",
    carnet: "Notebook",
    carnetMenuTitle: "Recommendations",
    blog: "Blog",
    toolsAndInspirations: "Resources & communities",
    readingsAndReferences: "Readings & references",
    contact: "Contact",
    language: "Choose language",
    theme: "Choose theme",
    openTheme: "Open theme choices",
    closeTheme: "Close theme choices",
    systemTheme: "Use system theme",
    darkTheme: "Switch to dark theme",
    lightTheme: "Switch to light theme",
    systemThemeDescription: "Adapts the site automatically to your device preference.",
    lightThemeDescription: "Keeps the interface bright and crisp, ideal for daytime reading.",
    darkThemeDescription: "Lowers brightness while keeping the editorial accents soft.",
    menu: "Open menu",
    openHeader: "Show full menu",
    cv: "Curriculum Vitae - CV",
    preview: "Preview",
    openService: "Open service",
    ourServices: "Our Services",
    allServices: "View all services",
    findService: "Find the right service",
    serviceHelp: "Not sure which service fits?",
    serviceHelpAction: "Find the right service for your project",
    serviceCategoryStrategy: "Strategy & direction",
    serviceCategoryContent: "Content & activation",
    serviceCategoryBrand: "Brand & design",
    serviceCategoryOther: "Other services",
    serviceDescriptionEditorial: "Define your editorial direction.",
    serviceDescriptionAudit: "Identify your next priorities.",
    serviceDescriptionCommunication: "Coordinate your digital presence.",
    serviceDescriptionContent: "Turn your ideas into content.",
    serviceDescriptionIdentity: "Build a consistent brand image.",
    serviceDescriptionAiAdvisory: "Guide how you use AI in communications.",
    serviceDescriptionOther: "Explore this service.",
    projectEstimator: "Estimate my project",
    comingSoon: "Coming soon",
    highlight: "Highlight",
    readCaseStudy: "Read case study",
    readArticle: "Read article",
    caseStudies: "Case studies",
    caseStudyTitle: "Rebuilding visibility for a coworking space in Cotonou",
    caseStudyMeta: "Article · 7 min",
  },

  hero: {
    eyebrow: "Digital communications officer",
    titleStart: "Build communication that’s",
    titleAccent: "clear & engaging.",
    titleEnd: "",
    description:
      "I coordinate your content, campaigns, and visibility efforts in both French and English so your brand speaks with one clear voice.",
    primaryCta: "Let's talk",
    secondaryCta: "Explore my services",
    badgeTop: "Carole Tonoukouen",
    badgeBottom: "Making wow happen",
    wowHint: "Press and hold to trigger the wow.",
    imageAlt: "Portrait of Carole Tonoukouen",
  },

  manifesto: {
    titleTop: "Posting without strategy",
    titleAccent: "is no longer enough.",
    p1: "In a saturated digital environment, attention is the rarest resource. Strong communication is not built on volume, but on relevance, clarity, and consistency.",
    p2: "It is time to move from reactive communication to intentional editorial organization.",
  },

  about: {
    titleTop: "Lovely to meet you,",
    titleAccent: "I'm Carole",
    p1: "I help brands bring more structure to the way they communicate—without losing what makes them distinctive.",
    p2: "I combine editorial coordination, writing, and production oversight with a collaborative approach built on listening, clarity, and open dialogue.",
    cta: "Discover my approach",
    imageAlt: "Portrait of Carole Tonoukouen",
    traits: [
      { label: "Writer" },
      { label: "Strategist" },
      { label: "Coffee lover" },
    ],
  },

  services: {
    strategy: {
      title: "Editorial",
      accent: "strategy",
      description: "I clarify your editorial direction, audiences, voice and the topics that guide your communications.",
    },
    visibility: {
      title: "Communications",
      accent: "and visibility",
      description: "I coordinate campaigns across social media and events to bring your projects to a wider audience.",
    },
    identity: {
      title: "Visual",
      accent: "identity",
      description: "I design your logo, colour palette and brand guidelines, then apply them across print and digital materials.",
    },
    content: {
      title: "Content",
      accent: "creation",
      description: "I turn your ideas and material into copy, visuals, carousels or scripts for your selected channels.",
    },
    aiAdvisory: {
      title: "AI Advisory",
      accent: "for Communications",
      description: "Generative AI advice for communications, AI use assessments and change management support.",
      formatsHeading: "What kind of AI support do you need?",
    },
    titleAccent: "My",
    titleRest: "Services",
    subtitle:
      "Tailored support to structure your content and communication actions.",
    pageEyebrow: "Services",
    pageTitleStart: "Services to structure",
    pageTitleAccent: "your digital presence",
    pageDescription:
      "Each support offer connects strategy, editorial organization, and content creation so your communication becomes clearer, more consistent, and more useful to your audience.",
    pageSignalOne: "Strategy before publishing",
    pageSignalTwo: "Organization before scattering",
    includedPreview: "Support preview",
    featuredOffer: "Trending offer",
    pageCtaEyebrow: "Choose the right frame",
    pageCtaTitle: "Not sure yet which support format matches your need?",
    pageCtaDescription:
      "Tell me about your context, channels, and priorities. I will help identify the clearest support format before we start.",
    pageCta: "Talk about my need",
    openService: "View the offer",
    serviceMap: "Offer map",
    designBridgeEyebrow: "Visual identity",
    designBriefCta: "Fill the design brief",
    designBridgeDescription:
      "This brief frames the graphic need before creation: logo, brand guidelines, visual direction, assets, and usage constraints.",
    items: [
      {
        slug: "strategie-editoriale",
        title: "Editorial",
        accent: "Strategy",
        description:
          "Definition of your editorial line, content pillars, and distinctive positioning across social platforms.",
        menuDescription: "Clarify your editorial line.",
        detailIntro:
          "A clear foundation that turns scattered ideas into a durable editorial line people can understand and follow.",
        metricValue: "3 to 5",
        metricLabel: "content pillars structured to guide recurring publishing",
        projectTitle: "Clarifying a founder's authority",
        projectDescription:
          "Organizing LinkedIn angles, prioritizing expert topics, and preparing a monthly editorial calendar.",
        bullets: ["Positioning audit", "Content pillars", "Editorial calendar"],
        presentation: "Many brands today publish out of simple habit, without a clear strategic direction. This leads to scattered efforts and a blurry message for the audience. A rigorous editorial strategy helps refocus your messaging on what truly matters, by defining authority topics and a unique tone.",
        whatIsIncluded: [
          "In-depth audit of your existing editorial positioning",
          "Definition of your 3 to 5 strategic content pillars",
          "Creation of your brand editorial guidelines (tone of voice, style, writing rules)",
          "Setup of a sustainable, long-term content calendar model",
          "Research of unique editorial angles tailored for your channels"
        ],
        targetAudience: [
          "Founders wanting to clarify their authority on LinkedIn",
          "Companies wishing to structure their content consistently",
          "Brands undergoing a pivot or a product launch"
        ],
        concreteApplications: [
          "Formalized LinkedIn editorial guidelines and brand playbooks",
          "Notion content calendar templates ready to be activated",
          "Curated expert topic grids prepared for copywriting"
        ]
      },
      {
        slug: "communication-digitale",
        title: "Digital",
        accent: "Communication",
        description:
          "Online presence coordination, editorial calendars, and campaign support to strengthen day-to-day visibility.",
        menuDescription: "Guide every brand conversation.",
        detailIntro:
          "Ongoing guidance to keep a creative direction, publish intentionally, and connect content to business goals.",
        metricValue: "+4",
        metricLabel: "weeks of editorial visibility planned ahead",
        projectTitle: "Creating a reliable publishing rhythm",
        projectDescription:
          "Setting the cadence, coordinating content, and tracking themes that create stronger conversations.",
        bullets: ["Editorial planning", "Creative coordination", "Performance review"],
        presentation: "Managing your digital presence daily requires precious time and a steady cadence. My role is to guide your communication channels comprehensively, aligning recurring content with your product launches, events, and brand visibility objectives.",
        whatIsIncluded: [
          "Comprehensive daily management of your online presence",
          "Coordination of your monthly publishing schedules",
          "Organization of milestone moments and visibility campaigns",
          "Monitoring of creative production and visual assets",
          "Monthly performance reviews and strategic angle optimizations"
        ],
        targetAudience: [
          "Organizations and projects requiring a reliable communication partner",
          "Brands seeking operational consistency and regularity",
          "Project owners during milestone launching phases"
        ],
        concreteApplications: [
          "Fully structured, end-to-end campaign editorial calendars",
          "Consistent publishing schedules and coordinated launches",
          "Actionable, simple analytical performance reports"
        ]
      },
      {
        slug: "creation-contenus",
        title: "Content",
        accent: "Creation",
        description:
          "High-value post writing, compelling visual concepts, and formats adapted to the standards of each platform.",
        menuDescription: "Create consistent content.",
        detailIntro:
          "Content designed to carry the brand voice, support consistency, and build a more natural relationship with the audience.",
        metricValue: "12+",
        metricLabel: "editorial formats that can be adapted month after month",
        projectTitle: "Turning expertise into content",
        projectDescription:
          "Turning long-form ideas into posts, carousel angles, and short scripts to maintain a clear presence without starting over.",
        bullets: ["Post writing", "Carousel angles", "Short scripts"],
        presentation: "Creating content shouldn't be left to chance. Every publication must combine meticulously crafted text and a fluid layout. I translate your ideas and expertise into engaging formats — long-form posts, visual carousels, short-form scripts — tailored to the codes of each platform.",
        whatIsIncluded: [
          "Writing high-value posts (LinkedIn, social networks)",
          "Designing concepts and narrative angles for your carousels",
          "Scriptwriting for your short-form videos (TikTok, Reels)",
          "Visual layout design for your key assets",
          "Creating cross-channel recyclable content formats"
        ],
        targetAudience: [
          "Professionnels wishing to delegate writing for their expert posts",
          "Brands needing high-quality, regular communication assets",
          "Creators wanting to repurpose long-form content into short formats"
        ],
        concreteApplications: [
          "Written and optimized LinkedIn posts ready for engagement",
          "Visual templates and carousel storyboards ready to use",
          "Short-form video scripts structured with hooks and call-to-actions"
        ]
      },
      {
        slug: "audit-consulting",
        title: "Audit &",
        accent: "Consulting",
        description:
          "In-depth review of your current presence with strategic recommendations to improve performance.",
        menuDescription: "Spot the next priority moves.",
        detailIntro:
          "A direct read of your current presence to identify what slows understanding, engagement, or conversion.",
        metricValue: "48h",
        metricLabel: "to receive a first actionable synthesis",
        projectTitle: "Finding gaps between image and message",
        projectDescription:
          "Reviewing existing content, bios, recurring messages, and the most useful editorial opportunities.",
        bullets: ["Profile diagnostic", "Content review", "Prioritized action plan"],
        presentation: "Before taking action, it is essential to conduct a clear assessment. The audit of your digital presence pinpoints exactly what slows message comprehension, uncovers missed editorial opportunities, and delivers a prioritized action plan to optimize your results.",
        whatIsIncluded: [
          "Full diagnostic of your social media profiles and channels",
          "Semantic and visual analysis of your recent publications",
          "Identification of engagement or conversion bottlenecks",
          "Summary of your editorial strengths, weaknesses, and opportunities",
          "Prioritized action plan delivered within 48 hours to revive your presence"
        ],
        targetAudience: [
          "Businesses experiencing a drop in engagement on their channels",
          "Projects wanting to validate their message before a major investment",
          "Brands wishing to restart with healthy editorial foundations"
        ],
        concreteApplications: [
          "Complete, clear, and easy-to-read semantic audit reports",
          "Immediate optimization recommendations for your profiles",
          "Prioritized editorial roadmaps ready to be executed"
        ]
      },
      {
        slug: "visual-identity",
        featured: true,
        title: "Visual",
        accent: "Identity",
        description:
          "Creation or clarification of your graphic universe: logo, brand guidelines, art direction, and digital brand assets.",
        menuDescription: "Structure your brand image.",
        detailIntro:
          "A coherent visual frame that makes your brand recognizable, readable, and easier to adapt across digital touchpoints.",
        metricValue: "5+",
        metricLabel: "brand assets aligned around one visual direction",
        projectTitle: "Moving from brand idea to visual system",
        projectDescription:
          "Clarifying the graphic universe, logo direction, palette, typography, social uses, and first digital adaptations.",
        bullets: ["Logo & marks", "Brand guidelines", "Digital adaptations"],
        presentation:
          "A visual identity is not only a beautiful logo. It defines a graphic coherence that supports your message, content, and launches. This offer sets the useful foundations: art direction, usage rules, palette, typography, graphic elements, and formats ready to live online.",
        whatIsIncluded: [
          "Framing the graphic need and brand personality",
          "Art direction: inspirations, atmosphere, references, and boundaries",
          "Creation or improvement of the logo and recognition marks",
          "Simple brand guidelines: colors, typography, and usage rules",
          "Adaptations for social profiles, publications, and digital assets"
        ],
        targetAudience: [
          "Brands or independents launching a new activity",
          "Projects whose current image no longer reflects the offer level",
          "Companies wanting to harmonize assets before a campaign"
        ],
        concreteApplications: [
          "Design brief completed before creation to avoid vague zones",
          "Mini brand guideline kit usable by the team or providers",
          "Visual starter kit for social media, presentations, and website"
        ]
      },
      {
        slug: "conseil-accompagnement-ia",
        title: "AI Advisory",
        accent: "for Communications",
        description: "Generative AI advice for communications, AI use assessments and change management support.",
        menuDescription: "Guide how you use AI in communications.",
        detailIntro: "I help you decide when to use generative AI in your communications, how to keep your voice and what to check before you publish.",
        metricValue: "3",
        metricLabel: "ways to support your communications",
        projectTitle: "",
        projectDescription: "",
        presentation: "I work with individuals, freelancers, businesses, nonprofits and institutions.",
        bullets: aiSupport.map(item => item.title),
        targetAudience: aiSupport.map(item => item.need),
        whatIsIncluded: aiSupport.map(item => item.method),
        concreteApplications: aiSupport.map(item => item.result),
      },
    ],
  },

  testimonials: {
    eyebrow: "Testimonials",
    titleStart: "Kind words from",
    titleAccent: "my clients",
    previous: "Previous testimonial",
    next: "Next testimonial",
    items: [
      {
        quote:
          "I worked with Carole on several projects and especially appreciated her creativity and ability to quickly understand her clients’ needs. I recommend her support without hesitation.",
        name: "Bachiratou ISSIAKO TOURE",
        role: "CEO, Wegal Space",
      },
      {
        quote:
          "Carole understands my brand, what it stands for, and creates content that is genuinely aligned with my vision. She does beautiful work capturing my unique voice.",
        name: "Cynthia S.",
        role: "Podcast host",
      },
      {
        quote:
          "She taught us how to use each platform effectively and stay on top of what is relevant today. I definitely recommend the investment.",
        name: "Julian F.",
        role: "Consulting director",
      },
    ],
  },

  footer: {
    muteSound: "Mute sound",
    enableSound: "Enable sound",
    role: "Digital communications officer",
    tagline:
      "I help brands clarify their message and structure content that truly matters.",
    navTitle: "Navigation",
    servicesTitle: "Services",
    carnetTitle: "Notebook",
    socialTitle: "Follow / Contact",
    contactEmail: "Contact / Email",
    copyright: "Digital communication.",
    backToTop: "Back to top",
    overscrollLine1: "Clear ideas.",
    overscrollLine2: "Messages that resonate.",
    christmasLine1: "A little magic.",
    christmasLine2: "So many good things to come.",
    visitSnow: "Discover Cotonou in the snow",
    playSnow: "Enter: shooting star. Hold the space bar for heavier snow. Escape to stop.",
    holdForSnow: "Click and hold for heavier snow",
    touchSnow: "Press and hold to make it snow",
    shootStar: "Send a shooting star across the sky",
    greetRider: "Wave to the rider",
    greetWalker: "Wave hello",
    holdToAccelerate: "Hold to accelerate",
    behance: "Behance",
    linkedin: "LinkedIn",
    contact: "Contact",
    language: "Language",
  },

  contactSection: {
    eyebrow: "Get in touch",
    titleStart: "Tell me what",
    titleAccent: "you need",
    description:
      "Share a few details about your brand, your channels, or the support you are looking for. I will get back to you with a clear next step.",
    name: "Name",
    email: "Email",
    subject: "Subject",
    message: "Message",
    submit: "Send message",
    submitting: "Sending…",
    success: "Thank you, your message has been sent to Carole.",
    sendError: "Your message could not be sent. Please try again in a moment.",
    meetingLink: "Or choose to book a call",
    errors: {
      nameRequired: "Please enter your name.",
      emailRequired: "Please enter your email address.",
      emailInvalid: "The email address is not valid.",
      messageRequired: "Please write your message.",
      formSummary: "Some fields need your attention. Review the messages below.",
    },
  },

  blog: {
    eyebrow: "Editorial journal",
    title: "Blog",
    subtitle:
      "A personal space where I share reflections, methods, and field notes on digital communication, social platforms, and content creation.",
    cmsNote: "Local source before CMS",
    categoryLabel: "Digital communication",
    featured: "Featured article",
    latestEyebrow: "Latest notes",
    latestTitle: "Read now",
    readArticle: "Read article",
    readArticleLabel: "Read article: {{title}}",
    backToBlog: "Back to blog",
    takeawaysTitle: "Key takeaways",
    allCategories: "All",
    searchLabel: "Search articles",
    searchPlaceholder: "Search by title, topic, or category",
    emptyState: "No article matches this search.",
    posts: [
      {
        slug: "cas-client-coworking-cotonou",
        featured: true,
        title: "Case study: rebuilding visibility for a coworking space in Cotonou",
        excerpt:
          "How clearer messaging, a realistic content calendar, and local proof helped a shared workspace generate more qualified inquiries.",
        category: "Case study",
        date: "June 14, 2026",
        readingTime: "7 min",
        takeaways: [
          "A useful case study starts with context, then shows the decisions and results.",
          "Local visibility depends on social proof as much as publishing frequency.",
          "An editorial calendar can support sales when it connects offers, events, and testimonials.",
        ],
        sections: [
          {
            title: "The context",
            body: [
              "The client, anonymized here, is a coworking space based in Cotonou. The space had an active on-site community, but its digital presence did not fully reflect the energy of its events, residents, and monthly offers.",
              "Posts mostly appeared when something felt urgent: announcing a workshop, filling a room, or sharing an event photo. People understood the place, but not always why they should book now.",
            ],
          },
          {
            title: "The problem to solve",
            body: [
              "The audit revealed three gaps: an unclear offer in the bio, visuals that changed style too often, and few proof-led posts such as customer notes, behind-the-scenes moments, before-and-after event recaps, or participant feedback.",
              "The priority was not to publish more. The message needed to become more stable: who works here, for what need, and what should an interested person do next.",
            ],
          },
          {
            title: "The method",
            body: [
              "We built a four-pillar grid: spaces and offers, community, events, and proof. Each pillar had simple formats to produce: short visit, mini-interview, photo recap, workshop announcement, and explanation post.",
              "The calendar covered six weeks. Timely content supported upcoming events, while evergreen content explained room rental, memberships, and use cases for freelancers, small teams, and trainers.",
            ],
          },
          {
            title: "The results",
            body: [
              "After six weeks, profile visits increased by 38%, qualified inbound messages moved from scattered questions to 11 tracked inquiries, and two workshops reached their registration threshold earlier than usual.",
              "Those numbers are modest, but they say something important: when the message is clear and repeated through several angles, people understand faster what they can do with the brand.",
            ],
          },
        ],
      },
      {
        slug: "calendrier-editorial-campagne-lancement",
        title: "Build an editorial calendar around a launch",
        excerpt:
          "A four-step method to prepare, announce, prove, and follow up on a new offer without improvising every post.",
        category: "Organization",
        date: "April 22, 2026",
        readingTime: "6 min",
        takeaways: [
          "A launch starts before launch day, with content that frames the problem.",
          "Each week should have a role: prepare, announce, prove, follow up.",
          "The calendar must stay simple enough to actually produce.",
        ],
        sections: [
          {
            title: "Start with the useful date",
            body: [
              "The calendar does not begin with the first post. It begins with the date when the audience should understand the offer and know what to do: book, request a quote, register, or share the information.",
              "From that date, work backward: what content must prepare demand, answer objections, and build trust before the main announcement?",
            ],
          },
          {
            title: "Split the campaign into four moments",
            body: [
              "The first week frames the problem. The second presents the offer. The third brings proof: behind-the-scenes material, examples, testimonials, and practical details. The fourth follows up with frequent questions and final reminders.",
              "This structure avoids saying everything in one post. It also gives each format a job: a reel to show, a carousel to explain, a story to answer, and a short post to remind.",
            ],
          },
          {
            title: "Plan resources before writing",
            body: [
              "Editorial calendars often fail because visuals, photos, and practical details arrive too late. Before writing, list what already exists and what must be produced.",
              "That step makes the plan more honest. If the team has no customer photos, it is better to plan a behind-the-scenes post than a testimonial that cannot be collected in time.",
            ],
          },
        ],
      },
      {
        slug: "audit-linkedin-instagram-message",
        title: "Audit your message across LinkedIn and Instagram",
        excerpt:
          "Nine simple signals to spot gaps between what your brand wants to say and what your profiles actually communicate.",
        category: "Audit",
        date: "March 7, 2026",
        readingTime: "5 min",
        takeaways: [
          "A useful audit compares message, proof, and calls to action.",
          "LinkedIn and Instagram can carry the same strategy with different rhythms.",
          "Fix what blocks understanding before producing more content.",
        ],
        sections: [
          {
            title: "Read the profiles like a newcomer",
            body: [
              "The first question is blunt but effective: can someone discovering the brand understand in ten seconds who is helped, how, and why they should keep reading?",
              "Look at the bio, banner, three latest posts, links, and calls to action. If each element tells a different story, the audience has to connect the dots alone.",
            ],
          },
          {
            title: "Compare the proof available",
            body: [
              "A strong message needs evidence to support it: results, work examples, screenshots, client feedback, event photos, or method explanations.",
              "On Instagram, that proof can be visual and fast. On LinkedIn, it can be more argued. In both cases, it should make the promise credible.",
            ],
          },
          {
            title: "Prioritize three corrections",
            body: [
              "An audit should not end with an endless list. I prefer to extract three priorities: clarify the promise, strengthen proof, and simplify the next action requested.",
              "That hierarchy helps fix what truly gets in the way, then build a more coherent calendar for the following weeks.",
            ],
          },
        ],
      },
      {
        slug: "brief-identite-visuelle-logo-charte",
        title: "What to clarify before creating a logo or brand guide",
        excerpt:
          "The strategic questions to ask before producing a visual identity, so the result is useful beyond a beautiful first mockup.",
        category: "Visual identity",
        date: "January 18, 2026",
        readingTime: "6 min",
        takeaways: [
          "A design brief should describe the brand's role before discussing colors.",
          "Concrete use cases prevent an identity that is hard to apply.",
          "The logo is only one part of the system: tone, visuals, rules, and formats matter too.",
        ],
        sections: [
          {
            title: "Start from real usage",
            body: [
              "A visual identity does not live only on a mockup. It has to work on an Instagram profile, a commercial proposal, an event poster, a story, an email signature, or a presentation.",
              "Before discussing style, list the formats that will be used most often. They define the constraints: readability, ratios, contrast, and level of detail.",
            ],
          },
          {
            title: "Name the brand personality",
            body: [
              "Saying a brand should feel modern is not enough. Modern can mean institutional, warm, minimal, bold, or premium depending on the context.",
              "The brief should choose precise words, but also explain what they exclude. That boundary helps the designer avoid attractive routes that do not serve the brand.",
            ],
          },
          {
            title: "Connect identity and communication",
            body: [
              "A brand guide becomes truly useful when it helps the team publish more easily: templates, hierarchy rules, photo choices, post examples, and tone principles.",
              "That is also the natural bridge with a design brief: the goal is not only a beautiful result, but a system the team can use in daily communication.",
            ],
          },
        ],
      },
    ],
  },

  cv: {
    eyebrow: "Curriculum vitae",
    role: "Communications officer",
    summary: "I coordinate digital communications from editorial planning through publication. My background includes web writing, platform management and adapting content in French and English.",
    contacts: [
      { label: "Email", value: "caroletonoukouen@gmail.com", href: "mailto:caroletonoukouen@gmail.com" },
      { label: "Phone", value: "+229 01 95 93 44 54", href: "tel:+2290195934454" },
      { label: "Location", value: "Cotonou, Benin" },
      { label: "Behance", value: "@caroletonoukouen", href: "https://www.behance.net/caroletonoukouen" },
    ],
    download: "Download my CV",
    distinction: "Recognition",
    viewCertificate: "View certificate",
    closeCertificate: "Close",
    fitCertificate: "Fit to window",
    fullCertificate: "Open full size",
    awards: [
      {
        certificate: "/certificates/femmes-tech-septentrion-2023-2x.jpg",
        year: "2023",
        title: "Women in Tech Certificate of Distinction",
        region: "Top 10 · Northern Benin",
        issuer: "Awarded jointly by Women Techmakers Parakou and Women in Tech Bénin",
        support: "With support from Enabel and the European Union",
      },
    ],
    volunteering: "Volunteering",
    volunteerWork: [
      {
        name: "Les Pros de la Comm",
        href: "https://lesprosdelacomm.bj/",
        detail: "I work with the team to introduce the public to careers in communications.",
      },
      { name: "Women in Tech Benin", detail: "Posters and banners for community events." },
      { name: "African Women Act", detail: "Visuals promoting women’s empowerment across Africa." },
      { name: "Sainte-Trinité de Guêma parish", detail: "Print and digital materials for parish events." },
    ],
    results: [
      {
        organization: "AfriCitizen",
        workSlug: "fellowship-open-dev-local",
        campaign: "Open Dev Local Fellowship · 20 May – 7 September 2026",
        description: "As part of AfriCitizen’s partnership with the Open Government Partnership (OGP) in Benin, I managed the Fellowship’s social media communications, focusing on LinkedIn and Facebook.",
        metrics: [
          ["18,735", "views on 14 Facebook posts"],
          ["9,921", "impressions on 16 LinkedIn posts"],
          ["1,300+", "clicks across both networks"]
        ]
      },
      {
        organization: "Investir au Bénin",
        metrics: [
          ["5,000+", "followers in under ten months, up from 130"],
          ["+45%", "organic traffic"]
        ]
      },
      {
        organization: "Light Innovation",
        metrics: [
          ["+30%", "organic traffic from SEO articles"]
        ]
      },
      {
        organization: "ONG Je Veux Briller",
        metrics: [
          ["40", "registrations in one month"]
        ]
      }
    ],
    languages: "Languages",
    languageLevels: ["French · native", "English · B2, upper-intermediate"],
    education: "Education and certifications",
    qualifications: [
      ["2026", "Growth marketing", "Digital Africa & Digital Valley"],
      ["2022", "Social media strategy", "ImpactHer"],
      ["2022", "SEO writing", "LFI"],
      ["2020", "Bachelor’s degree in American literature and civilization", "University of Parakou"],
      ["2019", "Graphic design certificate", "EtriLabs"],
    ],
    skills: "Skills",
    skillIntro: "A selection of the skills and tools I use regularly.",
    expertise: [
      {
        field: "Writing and translation",
        tags: ["SEO writing", "Institutional communications", "French–English translation", "Content adaptation", "Storytelling", "ChatGPT", "Claude"],
      },
      {
        field: "Design and publishing",
        tags: ["Graphic design", "Community management", "Canva", "Adobe Creative Suite", "WordPress", "Figma", "FigJam", "Figma Buzz", "CapCut", "Midjourney"],
      },
      {
        field: "Coordination and analysis",
        tags: ["Event planning", "Project tracking", "Campaign analysis", "Meta Business Suite", "Trello", "Things", "Notion", "Microsoft 365"],
      },
    ],
    experienceTitle: "Experience",
    experiences: [
      {
        organization: "Les Pros de la Comm du Bénin",
        title: "Volunteer Project Manager · Forum des métiers de la communication",
        period: "Cotonou · December 2026",
        bullets: [
          "I coordinated event planning and communications across teams in consultation with the association’s leadership.",
          "I identified schools, arranged visits and introduced students to careers in digital communications to encourage them to attend the forum.",
          "I planned live coverage with the content creator responsible for photography and video. Each day, I published panel summaries and quotes so people could follow the discussions remotely.",
          "I designed additional posters to help the graphic designer meet deadlines.",
        ],
      },
      {
        organization: "AfriCitizen",
        title: "Digital communications officer",
        period: "October 2024 – present",
        bullets: [
          "I create content on civic participation and governance, manage social channels and cover the organisation’s events."
        ]
      },
      {
        title: "Digital communications officer",
        organization: "Investir au Bénin",
        period: "May 2024 - August 2025",
        bullets: [
          "Contributed to the development and deployment of the communication strategy",
          "Wrote articles about investment opportunities in Benin",
          "Managed and animated digital platforms",
          "Coordinated events and visibility activities",
        ],
      },
      {
        title: "Digital communications officer",
        organization: "Wegal Space / Wegal Connect",
        period: "August 2024 - August 2025",
        bullets: [
          "Contributed to Wegal Space’s monthly newsletter",
          "Planned and created content for social media and the blog",
          "Contributed to editorial calendar structuring",
          "Coordinated program-related communication actions",
          "Supervised visual asset production",
          "Contributed to internal and external communication",
        ],
      },
      {
        organization: "Réseau Revia Afrique",
        title: "Graphic designer",
        period: "January – August 2025",
        bullets: [
          "I helped define the network’s visual identity and applied it across its communications materials."
        ]
      },
      {
        title: "Web services communications officer",
        organization: "Light Innovation",
        period: "August 2023 - April 2024",
        bullets: [
          "I wrote just over twenty articles optimised for search engines.",
          "I published and updated website content in WordPress.",
          "I managed subscriptions and monitored web hosting services.",
        ],
      },
      {
        title: "Communications assistant",
        organization: "ONG Je Veux Briller",
        period: "June 2021 - Feb. 2023",
        bullets: [
          "Supported the creation of educational content for social platforms",
          "Coordinated logistics for the WomenIT program",
          "Followed up with participants and supported field activities",
          "Drafted activity reports",
        ],
      },
      {
        organization: "Urban FM · Parakou",
        title: "Radio presenting intern",
        period: "August – December 2018",
        bullets: [
          "I created and hosted my own radio show about women’s lives at home and at work.",
          "I interviewed women and men in the street. On air, I introduced the topic, played their responses and took calls from listeners.",
          "I also hosted the 1 pm music programme, sometimes running the studio controls myself as I switched between music and talk.",
          "At the Parakou International Fair, I approached exhibitors with my manager, wrote their advertising scripts and promoted their products live on air.",
        ]
      },
    ],
  },

  contactPage: {
    eyebrow: "Contact",
    titleStart: "Choose how",
    titleAccent: "to connect",
    description:
      "To tell me about your needs, send a message or suggest a time for a call.",
    formOption: "Send a request",
    formOptionDescription: "I will respond with a clear next step within up to 48 hours.",
    meetingOption: "Request a call",
    meetingOptionDescription: "Choose a 45-minute slot to discuss your needs. Carole will review your request within 24 hours and reply by email.",
    formTitle: "Describe your need",
    meetingTitle: "Book a time",
    meetingDescription: "Choose the time that works for you so we can talk through your request directly.",
    meetingCta: "Book a call",
    calendarTitle: "Appointment calendar with Carole",
    bookingSubmittedTitle: "Your appointment request has been sent.",
    bookingSubmittedDescription: "Carole will review your request within 24 hours. You will receive an email to let you know whether it has been confirmed or declined.",
  },

  serviceDetail: {
    eyebrow: "Service",
    metric: "Useful metric",
    project: "Related project",
    includes: "What this can include",
    audience: "Who it is for",
    audienceTitle: "The profiles that will recognize themselves in this support",
    applications: "Concrete applications",
    applicationsTitle: "What this expertise can produce",
    presentationBlockTitle: "The working frame",
    presentationBlockText:
      "This section gathers the deliverables and reference points that make the support scope clear.",
    caseStudy: "Case study",
    caseStudyTitle: "An example in practice",
    caseStudyIntro:
      "The project area shows how the service can become concrete actions, deliverables, and editorial decisions.",
    caseStudyProblem: "Starting point",
    caseStudyMethod: "Method",
    caseStudyOutput: "Deliverable",
    back: "Back to services",
    cta: "Let's discuss this need",
    nextService: "Next offer",
  },

  servicesConstruction: {
    eyebrow: "Services",
    titleStart: "Section",
    titleAccent: "under construction",
    headline: "The services are taking shape",
    tagline: "A clearer page is coming soon. In the meantime, you can return home or contact me directly.",
    description:
      "The detailed service pages are being prepared. In the meantime, feel free to explore the rest of the site or contact me to discuss your needs.",
    note: "This section will soon include a full presentation of each service offering.",
    seoTitle: "Services — under construction | Carole Tonoukouen",
    backHome: "Back to homepage",
    contact: "Contact me",
  },

  errorPages: {
    notFound: {
      title: "Page not found",
      description:
        "The page you're looking for doesn't exist or has been moved. Please check the URL or go back to the homepage.",
      backHome: "Back to homepage",
      explore: "Explore services",
    },
    routeError: {
      title: "Something went wrong",
      description:
        "An error occurred while loading this page. You can try again or go back to the homepage.",
      retry: "Try again",
    },
    critical: {
      title: "Something went wrong",
      description:
        "An unexpected error occurred. Please try again or go back to the homepage.",
    },
  },

  aboutEditorial: {
    journeyTitle: "My background",
    first: "“You studied English.",
    second: "How did you end up in communications?”",
    story: "Read my story in French",
    radio: "I created and hosted a radio show about women’s lives at home and at work. I recorded interviews on the streets of Parakou, played them on air and invited listeners to call in.",
    women: "In 2020, I was teaching English when I joined Women’It to learn graphic design. A year later, I joined the Je Veux Briller team to help organise the training and support participants.",
    intro: "While studying English in Parakou, I learned to interview people on the radio. Graphic design and writing for the web came next. Today I write in both French and English. It was at Wegal Space that I found my place in digital communications.",
    wegalTitle: "Wegal Space, a turning point",
    wegal: "At Wegal Space and Wegal Connect, I planned content, oversaw visual production and organised meetups and talks. I also managed social media for Investir au Bénin and applied Réseau Revia Afrique’s visual identity across its communications materials.",
    afriCitizenTitle: "My work at AfriCitizen today",
    afriCitizen: "As Digital Communications Officer at AfriCitizen, I manage our social media channels and cover events on civic participation and governance. One of my recent projects, the Open Dev Local Fellowship, gave me the chance to show what that work looks like in local communities.",
    workTitle: "Two recent projects",
    forum: "I coordinated the forum with Les Pros de la Comm. I visited schools to introduce students to careers in communications, then shared quotes and live summaries from the panel discussions.",
    fellowship: "At AfriCitizen, I used carousel posts to explain the programme and told stories about local facilitators. Our 14 Facebook posts drew 18,735 views and our 16 LinkedIn posts generated 9,921 impressions.",
  },
  aboutPage: {
    hero: {
      title: "About",
      subtitle:
        "Here, I share my background, the perspective I bring to my work, and the way I like to collaborate.",
    },
    imageAlt: "Portrait of Carole Tonoukouen",
    identity: {
      label: "Who I am",
      greeting: "Lovely to meet you. I'm Carole Tonoukouen.",
      role: "Digital communications officer specializing in editorial coordination and writing",
      paragraphs: [
        "I'm based in Cotonou and work with businesses, organizations, and project owners who want to organize their messaging more effectively and build an online presence that feels true to who they are, without being swept up in the constant pace of social media.",
        "My experience in editorial coordination and platform management gradually led me to work with brands that want to move away from reactive, day-to-day messaging and build a more thoughtful editorial rhythm with a clear sense of purpose.",
        "Over time, one belief has become central to my work. A brand does not build a lasting relationship with its audience by publishing more, but by choosing messages that are relevant, consistent, and grounded in its reality.",
      ],
    },
    support: {
      label: "How I support you",
      paragraphs: [
        "For me, every collaboration begins with careful listening. It means understanding what defines your brand, how it expresses itself, and what you want to develop, without imposing a voice that does not feel like your own.",
        "I also believe the conversation should remain straightforward and the direction easy to follow. Choices are explained, priorities remain visible, and decisions are made with you through direct, open dialogue.",
        "Every situation calls for a different response. That is why I do not rely on a ready-made formula. I prefer a framework that is solid enough to move forward with confidence and flexible enough to evolve with your needs.",
      ],
    },
    value: {
      label: "What this changes for you",
      paragraphs: [
        "You gain a more harmonious presence, where individual pieces of content support one another and make your message easier to recognize. Your audience can clearly understand what sets you apart, while the people involved share a common set of reference points.",
        "You also reduce the day-to-day weight of communication. Instead of starting from scratch every time you need to speak, you move forward with a guiding thread that makes decisions easier and helps you stay on course over time.",
      ],
    },
    closing: {
      paragraphs: [
        "Whether your needs are already clearly defined or still taking shape, I'd be happy to discuss them with you.",
      ],
    },
    ctaBand: {
      title: "Let's talk about your project",
      subtitle:
        "Tell me about your context, priorities, and what you have in mind. Together, we can identify the type of collaboration that best fits your situation.",
      ctaPrimary: "Contact me",
      ctaSecondary: "View my services",
    },
  },

  carnetPage: {
    eyebrow: "Notebook",
    title: "Useful resources & communities",
    subtitle: "A selection of African libraries, editorial tools, and communities to support research, content strategy, and professional growth.",
    searchPlaceholder: "Search for a resource, community, or topic",
    emptyState: "No item matches this search.",
    typeFilterLabel: "Content type",
    typeFilters: ["All", "Resource", "Community"],
    categories: ["All", "Monitoring & inspiration", "Social media", "Women & digital"],
    items: [
      { title: "LE DÉPÔT", type: "Resource", categories: ["Monitoring & inspiration", "Social media"], desc: "A living library for African communication, built to discover, submit, and reference campaigns from French-speaking Africa.", link: "https://ledepot.co/" },
      { title: "Social Media Room", type: "Community", categories: ["Social media"], desc: "A pan-African community and support structure for growing social media skills, joining training programs, and exchanging with professionals.", link: "https://socialmediaroom.africa/" },
      { title: "Les Pros de la Comm", type: "Community", categories: ["Social media"], desc: "This network in Benin connects students and communications professionals through mentoring and the Forum des métiers de la communication.", link: "https://lesprosdelacomm.bj/" },
      { title: "LAVEIYE", type: "Resource", categories: ["Monitoring & inspiration", "Social media"], desc: "A monitoring platform gathering African marketing campaigns to analyze, benchmark, and build stronger creative concepts.", link: "https://laveiye.com/" },
      { title: "WOMEN IN TECH BENIN", type: "Community", categories: ["Women & digital"], desc: "A platform connecting, training, and inspiring girls and women in Benin's digital sector through role models, mentors, career sheets, and events.", link: "https://womenintech.bj/" },
      { title: "Calendrier du CM 229", type: "Resource", categories: ["Monitoring & inspiration", "Social media"], desc: "A local editorial tool updated every year with key dates, campaign inspiration, and practical advice from digital professionals in Benin.", link: "https://calendrierducm.bj/" },
      { title: "Women Techmakers Abomey-Calavi", type: "Community", categories: ["Women & digital"], desc: "A community for women passionate about programming technologies, with capacity-building sessions, networking, and inspiration around emerging tech.", link: "https://www.linkedin.com/company/women-techmakers-abomey-calavi/" }
    ],
    discoverBook: "View on Google Books",
    discoverBookLabel: "View {{title}} on Google Books (opens in new tab)",
    readingsTitle: "Readings & references",
    readingsSection1Desc: "Reference reads that sharpen the eye, structure ideas, and feed the practice.",
    readingsSection2Desc: "Newsletters and short-form pieces kept as useful watch notes to revisit.",
    readingsSubtitle: "The books, newsletters, and key contents that accompany my professional growth and nourish my industry knowledge.",
    readingsSections: [
      {
        title: "Recommended books",
        items: [
          { title: "Everybody Writes", author: "Ann Handley", date: "2014", desc: "I find it essential for creating content with more clarity. It helps structure ideas and tell simple stories with confidence.", link: "https://books.google.com/books?id=QGtECQAAQBAJ" },
          { title: "Storybrand", author: "Donald Miller", date: "2017", desc: "I like how simply it brings a brand message back to what matters: the customer, their problem, and a clear promise.", link: "https://books.google.com/books?id=b3xDDgAAQBAJ" },
          { title: "Le Bug Humain", author: "Sébastien Bohler", date: "2019", desc: "I keep it as a reference for understanding attention reflexes, biases, and what digital environments can amplify.", link: "https://books.google.com/books?id=_yODDwAAQBAJ" }
        ]
      },
      {
        title: "Articles, newsletters & cited contents",
        items: [
          { title: "Marketing Brew", author: "Brew Team", desc: "A tri-weekly newsletter decoding brand news, creative campaigns, and changes in the advertising sector." },
          { title: "Growth Letter", author: "Yann Leonardi", desc: "Concrete breakdowns of marketing strategies, product positioning, and the psychology of attention." }
        ]
      }
    ]
  },
} as const;

export default en;
