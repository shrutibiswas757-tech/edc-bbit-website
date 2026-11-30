/**
 * EDC BBIT - Seed Data and Initial State
 * Budge Budge Institute of Technology Entrepreneurship Development Cell
 * Comprehensive data registry for Cell Leadership, 2025-26 Core Committee,
 * Alumni & Founding Pioneers, Flagship Events & Hackathons, and Ecosystem Universe.
 */

window.INITIAL_EDC_DATA = {
  cellInfo: {
    name: "Entrepreneurship Development Cell",
    shortName: "EDC BBIT",
    parentCollege: "Budge Budge Institute of Technology (BBIT)",
    tagline: "Igniting Ideas, Fostering Innovation & Building Future Founders",
    motto: "From Job Seekers to Job Creators",
    visionMotto: "Enunciate | Empower | Effectuate",
    linkedinUrl: "https://www.linkedin.com/company/ed-cell-bbit/",
    email: "edc.bbit.official@gmail.com",
    address: "Budge Budge Institute of Technology, Nischintapur, Budge Budge, Kolkata, West Bengal - 700137",
    affiliations: [
      "Institution's Innovation Council (IIC - MoE)",
      "BBIT Research & Development (R&D) Cell",
      "Coders' Club BBIT",
      "Google Developer Groups on Campus (GDGC BBIT)",
      "E-Cell IIT Bombay (Associate Partner)"
    ]
  },

  stats: [
    { label: "Active Members & Innovators", value: "350+", icon: "users" },
    { label: "Flagship Events & Summits", value: "25+", icon: "calendar" },
    { label: "Student Startups Mentored", value: "18+", icon: "rocket" },
    { label: "Prize Pool & Grants", value: "₹2.5L+", icon: "award" }
  ],

  initiatives: [
    {
      id: "meetups",
      title: "Organise High-Impact Meetups",
      icon: "users",
      description: "Hosting collaborative campus meetups bringing together student entrepreneurs, angel investors, and industry veterans to pitch ventures and build relationships.",
      tags: ["Investor Meetups", "Networking", "Startup Pitch"]
    },
    {
      id: "training",
      title: "Training & Incubation Sessions",
      icon: "cpu",
      description: "Conducting specialized workshops to empower entrepreneurs in refining pitching skills, prototype validation, market research, and investment navigation.",
      tags: ["Pitch Deck Training", "Incubation", "Prototype Design"]
    },
    {
      id: "investors",
      title: "Investors & Venture Linkage",
      icon: "trending-up",
      description: "Dedicated events connecting student startups with seed funds, angel syndicates, and institutional grant opportunities under the aegis of the R&D Cell.",
      tags: ["Seed Capital", "Angel Network", "Investor Pitch"]
    },
    {
      id: "hackathons",
      title: "Flagship Hackathons & SIH Rounds",
      icon: "code",
      description: "Organizing multi-day continuous hackathons like INNOV8 3.0 and Innovation Ignite 4.0 as screening grounds for the national Smart India Hackathon.",
      tags: ["INNOV8 3.0", "SIH 2025", "Rapid Prototyping"]
    },
    {
      id: "school-outreach",
      title: "School Outreach & STEM Programs",
      icon: "globe",
      description: "Extending incubation and prototype awareness to BBIT Public School students (Class VI to X), fostering scientific curiosity and early design thinking.",
      tags: ["School Outreach", "STEM Design", "Prototype Labs"]
    },
    {
      id: "ecosystem",
      title: "Cross-Club Campus Synergy",
      icon: "zap",
      description: "Seamlessly collaborating with Coders' Club, GDGC BBIT, R&D Cell, and IIC to bridge the gap between engineering code and viable commercial models.",
      tags: ["IIC Collaboration", "GDGC Synergy", "R&D Cell"]
    }
  ],

  ecosystemNodes: [
    {
      id: "bbit-campus",
      nodeKey: "planet-top",
      orbit: "inner",
      title: "BBIT Kolkata",
      subtitle: "Campus community",
      badge: "Campus Center",
      legendClass: "legend-teal",
      description: "The campus home of EDC BBIT, supporting student entrepreneurship, cutting-edge engineering labs, and institutional startup incubation policy (NISP).",
      overview: "Budge Budge Institute of Technology (BBIT) is an AICTE and MAKAUT approved technical institution in Kolkata. It houses advanced computing facilities, central auditorium, research hubs, and comprehensive innovation infrastructure empowering students from ideation to startup incorporation.",
      events: ["Institutional Incubation Policy (NISP)", "Annual Convocation & Tech Fests", "Smart Campus Prototyping Labs", "National Innovation Rankings (ARIIA)"],
      stats: "3,500+ Students • 8 Engineering Depts • Modern Auditorium",
      url: "https://bbit.edu.in",
      urlLabel: "Visit Official BBIT Portal"
    },
    {
      id: "rd-cell",
      nodeKey: "planet-bottom",
      orbit: "inner",
      title: "R&D Cell",
      subtitle: "Research & prototypes",
      badge: "Research & Patents",
      legendClass: "legend-teal",
      description: "Headed by Dean Dr. Prof. Ashok Kumar Shaw, connects scientific research with practical venture validation, patent filing, and prototype grants.",
      overview: "The BBIT Research & Development (R&D) Cell provides institutional backing for applied research, reliability optimization, and translation of student projects into commercially viable intellectual property. Operates as the apex supervisory body for EDC initiatives.",
      events: ["Prototype Design & Development Workshops", "Intellectual Property & Patent Mentoring", "Faculty Research Incubation", "Hardware Testing Facilities"],
      stats: "15+ Patents Filed • R&D Seed Grants • Dedicated Lab Space",
      url: "https://bbit.edu.in",
      urlLabel: "Explore BBIT R&D Cell"
    },
    {
      id: "iic-bbit",
      nodeKey: "planet-left",
      orbit: "middle",
      title: "Institution's Innovation Council",
      subtitle: "Innovation council",
      badge: "MoE Innovation Cell",
      legendClass: "legend-coral",
      description: "Operating under the Ministry of Education (MoE) Innovation Cell framework to catalyze hackathons, National Science Day, and B-Plan contests.",
      overview: "IIC BBIT systematically nurtures the culture of innovation across all departments. It conducts internal screening for the Smart India Hackathon (SIH), organizes National Science Day celebrations, manages B-Plan exhibitions, and coordinates with Innovation Ambassadors.",
      events: ["Innovation Ignite 4.0 (SIH Internal Hackathon)", "National Science Day Celebration (28 Feb 2025)", "Poster Presentation of Business Plans (28-30 Apr 2025)", "MoE Innovation Ambassador Sessions"],
      stats: "Ministry of Education Certified • Top Tier Innovation Rating",
      url: "https://mic.gov.in",
      urlLabel: "MoE Innovation Cell Portal"
    },
    {
      id: "gdgc-bbit",
      nodeKey: "planet-right",
      orbit: "middle",
      title: "GDGC on Campus",
      subtitle: "Developer community",
      badge: "Tech Community",
      legendClass: "legend-coral",
      description: "Google Developer Groups on Campus brings student coders together to master cloud, mobile, and AI technologies powering tomorrow's startups.",
      overview: "GDGC BBIT is the student developer arm organizing hands-on bootcamps, Google Cloud study jams, GenAI hackathons, and developer conferences. It works closely with EDC to build software products and technical MVPs for student founders.",
      events: ["GenAI Study Jams 2024–25 Swag Distribution", "Google Cloud Study Jams & Badges", "Web & Android App Development Sprints", "Solution Challenge Global Prep"],
      stats: "500+ Community Members • Google Badges • Tech Sprints",
      url: "https://gdg.community.dev/",
      urlLabel: "Join GDG on Campus BBIT"
    },
    {
      id: "student-founders",
      nodeKey: "planet-upper",
      orbit: "outer",
      title: "Student Founders",
      subtitle: "Ideas & ventures",
      badge: "Startup Teams",
      legendClass: "legend-violet",
      description: "Student venture teams exploring bold business ideas, engineering MVPs, and taking their first steps toward commercial independence.",
      overview: "EDC BBIT actively incubates and supports student startup teams from 1st to 4th year across deep-tech, med-tech, automation, and social impact. Provides peer feedback, pilot testing on campus, pitch coaching, and direct access to founder alumni networks.",
      events: ["NextWave (Smart Automation - Ignite 4.0 Winner)", "Dawn Forge (Women Safety Analytics)", "MediMaa (MedTech Solutions - 1st Poster Prize)", "Pinggy (Founded by Alum Dr. Bishakh Chandra Ghosh - 6x Growth)"],
      stats: "18+ Active Student Startups • SIH Finalist Teams",
      url: "https://www.linkedin.com/company/ed-cell-bbit/",
      urlLabel: "Discover BBIT Student Startups"
    },
    {
      id: "mentors-industry",
      nodeKey: "planet-lower-left",
      orbit: "outer",
      title: "Mentors & Industry",
      subtitle: "Guidance & insight",
      badge: "Advisory Board",
      legendClass: "legend-violet",
      description: "Connects students with distinguished academic leadership, founder alumni, and industry professionals for practical guidance and investor readiness.",
      overview: "Our mentorship network includes Dean Dr. Ashok Kumar Shaw, Convener Dr. Munshi Yusuf Alam, Principal Dr. Sandip Malik, startup founder Dr. Bishakh Chandra Ghosh (Pinggy), alongside venture capitalists and visiting industry speakers who mentor students on real market execution.",
      events: ["Workshop on Effective Sales & Marketing with Dr. Bishakh Ghosh", "One-on-One Founder Pitch Reviews", "Venture Feasibility & Unit Economics Mentoring", "Angel Investor Pitch Preparation"],
      stats: "25+ Industry Mentors • 1-on-1 Pitch Reviews • Seed Mentoring",
      url: "https://www.linkedin.com/company/ed-cell-bbit/",
      urlLabel: "Connect with Cell Mentors"
    },
    {
      id: "events-challenges",
      nodeKey: "planet-lower-right",
      orbit: "outer",
      title: "Events & Challenges",
      subtitle: "Build & collaborate",
      badge: "Flagship Arena",
      legendClass: "legend-violet",
      description: "Workshops, 32-hour hackathons, idea challenges, and school outreach programs that turn raw ambition into shared learning and awards.",
      overview: "The beating pulse of campus life. From the marquee INNOV8 3.0 continuous hackathon to Innovation Ignite 4.0, school outreach bootcamps, and B-Plan poster competitions, EDC events provide a high-stakes, rewarding launchpad for students.",
      events: ["INNOV8 3.0 — 32-Hour Continuous Hackathon", "Innovation Ignite 4.0 — Pitch & Poster Challenge", "Prototype Design & Development: School Outreach Program", "Poster Presentation of Business Plans"],
      stats: "1,200+ Annual Participants • ₹2.5L+ Cash Prizes Awarded",
      url: "#events",
      urlLabel: "Explore Full Event Gallery"
    }
  ],

  events: [
    {
      id: "ignite-4",
      title: "Innovation Ignite 4.0 — Pitch & Poster Competition",
      badge: "SIH Screening Round",
      status: "Official Milestone",
      date: "22nd – 25th August, 2025",
      venue: "BBIT Central Auditorium & Seminar Hall",
      category: "competitions",
      categoryLabel: "Competitions & Hackathons",
      coverImage: "assets/images/events/ignite-flyer.png",
      gallery: [
        "assets/images/events/ignite-flyer.png",
        "assets/images/events/ignite-stage-pitch.jpg",
        "assets/images/events/ignite-classroom-presentation.jpg",
        "assets/images/events/ignite-judges-panel.jpg",
        "assets/images/events/ignite-group-photo.jpg",
        "assets/images/events/ignite-gate-banner.jpg"
      ],
      description: "The premier multi-day innovation screening round organized by EDC & IIC BBIT in association with Coder's Club, GDG on Campus BBIT, and E-Cell IIT Bombay. Comprised of high-stakes Pitch Competitions, Poster Presentations, and B-Plan Linkages simulating national Smart India Hackathon (SIH) rounds.",
      stats: "35+ Teams • Pitch & Poster Rounds • E-Cell IIT Bombay Assoc.",
      organizers: "EDC BBIT, IIC BBIT, Coder's Club, GDG on Campus, under aegis of R&D Cell BBIT",
      judges: [
        { name: "Prof. (Dr.) Moumita Poddar", role: "Dean of MBA, BBIT" },
        { name: "Dr. Rahul Bosu", role: "Associate Professor in ECE" },
        { name: "Mrs. Kakuli Sen Gupta", role: "HOD in ECE, BBIT" },
        { name: "Dr. Bidrohi Bhattacharya", role: "HOD in EE, BBIT" },
        { name: "Dr. Ravi Shankar Sinha", role: "Assistant Professor in ME" },
        { name: "Dr. Raj Kumar Paul", role: "Assistant Professor in CSE" },
        { name: "Mrs. Uzma Jahangir", role: "Poster Competition Judge" },
        { name: "Md. Momtaj Ansari", role: "Professor in ME, BBIT" }
      ],
      winners: {
        pitch: [
          { prize: "First Prize 🏆", team: "NEXTWAVE", theme: "Smart Automation" },
          { prize: "Second Prize 🥈", team: "DAWN FORGE", theme: "Women Safety Analytics" },
          { prize: "Third Prize 🥉", team: "VASTRA", theme: "Miscellaneous" }
        ],
        poster: [
          { prize: "First Prize 🏆", team: "MEDIMAA", theme: "MedTech" },
          { prize: "Second Prize 🥈", team: "TECH EXPLORER", theme: "Miscellaneous" },
          { prize: "Third Prize 🥉", team: "DAWN FORGE", theme: "Women Safety Analytics" }
        ]
      },
      highlights: [
        "Screening and preparatory round for Smart India Hackathon (SIH) internal hackathon.",
        "Simulated national hackathon pitch format with strict jury Q&A and technical evaluation.",
        "Awarded cash prizes, merit certificates, and institutional incubation linkage."
      ]
    },
    {
      id: "sales-marketing",
      title: "Workshop on Effective Sales & Marketing Strategies for Startups",
      badge: "Executive Masterclass",
      status: "Completed Program",
      date: "21st February, 2025 (1:00 PM – 2:00 PM)",
      venue: "BBIT Seminar Hall & Online",
      category: "workshops",
      categoryLabel: "Workshops & Masterclasses",
      coverImage: "assets/images/events/sales_marketing_img2.jpg",
      gallery: [
        "assets/images/events/sales_marketing_img2.jpg",
        "assets/images/events/sales_marketing_img3.jpg",
        "assets/images/events/sales_marketing_img4.jpg",
        "assets/images/events/sales_marketing_img5.jpg",
        "assets/images/events/sales_marketing_img6.jpg"
      ],
      description: "An intensive masterclass organized by IIC & EDC BBIT featuring Dr. Bishakh Chandra Ghosh, Founder of 'Pinggy' — a bootstrapped network infrastructure startup that achieved 6x revenue growth in 2024. Focused on early sales, investor pitching, customer acquisition, and unit economics.",
      stats: "Keynote Speaker • 6x Growth Case Study • GDG Swag Jam",
      speaker: {
        name: "Dr. Bishakh Chandra Ghosh",
        role: "Founder of Pinggy (Bootstrapped Network Infrastructure Startup)",
        credentials: "Ph.D. IIT Kharagpur (2023), B.Tech NIT Durgapur (2018), Multiple US Patent Applications, Top-tier IEEE/ACM author."
      },
      highlights: [
        "Real-world breakdown of scaling a bootstrapped tech venture without external venture capital.",
        "How to craft compelling sales pitches for enterprise clients and early adopters.",
        "Gen AI Study Jams 2024–25 Swag Distribution by GDG on Campus BBIT."
      ],
      links: {
        attendance: "https://drive.google.com/file/d/1LfuGi0i0WVoWS4sYzSpFRtMsfsvL9S-N/view?usp=sharing",
        media: "https://drive.google.com/file/d/14IJXZ5oHBQLHuiQNA85i3fFkpT63fzT/view?usp=sharing",
        feedback: "https://docs.google.com/spreadsheets/d/1pjmE1XWtJAg5YHGSX8BPUK1n3l-eA1oC/edit?usp=sharing&ouid=102406012169833756230&rtpof=true&sd=true"
      }
    },
    {
      id: "prototype-outreach",
      title: "Workshop on Prototype Design & Development: School Outreach Program",
      badge: "School Outreach",
      status: "Completed Program",
      date: "30th April, 2025 (10:30 AM – 12:30 PM)",
      venue: "BBIT Central Auditorium",
      category: "outreach",
      categoryLabel: "Outreach & STEM",
      coverImage: "assets/images/events/school_outreach_img2.jpg",
      gallery: [
        "assets/images/events/school_outreach_img2.jpg",
        "assets/images/events/school_outreach_img3.jpg",
        "assets/images/events/school_outreach_img4.jpg",
        "assets/images/events/school_outreach_img5.jpg",
        "assets/images/events/school_outreach_img6.jpg",
        "assets/images/events/school_outreach_img7.jpg"
      ],
      description: "A transformative outreach workshop organized by IIC & EDC BBIT under the aegis of R&D Cell for BBIT Public School students of Class VI to X. Imparted foundational concepts of accelerators, incubation, problem identification, and physical prototype development.",
      stats: "Class VI–X Students • Prototype Labs • Incubation Awareness",
      highlights: [
        "Enlightened young school students and teachers about early-stage venture development and incubation support.",
        "Live demonstrations of prototype design and creative problem-solving.",
        "Interactive Q&A on government startup schemes and student entrepreneurship."
      ],
      links: {
        attendance: "https://drive.google.com/file/d/1RpqfyHZQKlx19uxlRWkbC-92eO7RNkY1/view?usp=sharing",
        feedback: "https://docs.google.com/spreadsheets/d/1pjmE1XWtJAg5YHGSX8BPUK1n3l-eA1oC/edit?usp=sharing&ouid=102406012169833756230&rtpof=true&sd=true",
        facebook: "https://www.facebook.com/profile.php?id=100094596799540"
      }
    },
    {
      id: "poster-bplan",
      title: "One Day Program on Poster Presentation of Business Plans",
      badge: "B-Plan Exhibition",
      status: "Completed Program",
      date: "28th – 30th April, 2025 (10:30 AM onwards)",
      venue: "Room No. AC-401 (E-Classroom), BBIT",
      category: "competitions",
      categoryLabel: "Competitions & Hackathons",
      coverImage: "assets/images/events/poster_bplan_img2.jpg",
      gallery: [
        "assets/images/events/poster_bplan_img2.jpg",
        "assets/images/events/poster_bplan_img3.jpg",
        "assets/images/events/poster_bplan_img4.jpg",
        "assets/images/events/poster_bplan_img5.jpg",
        "assets/images/events/poster_bplan_img6.jpg",
        "assets/images/events/poster_bplan_img7.jpg",
        "assets/images/events/poster_bplan_img8.jpg"
      ],
      description: "A competitive exhibition where interdisciplinary student teams transformed innovative concepts into structured business posters. Judged by college leadership on financial viability, market scalability, and engineering ingenuity.",
      stats: "B-Plan Posters • Principal & Deans Panel • E-Certificates",
      judges: [
        { name: "Prof. (Dr.) Sandip Malik", role: "Principal, BBIT" },
        { name: "Mr. Subhadeep Majumder", role: "HOD, CSE-Artificial Intelligence, BBIT" },
        { name: "Prof. (Dr.) Himadri Biswas", role: "Dean, Computer Science & Engineering, BBIT" },
        { name: "Dr. Raj Kumar Pal", role: "Associate Professor, CSE, BBIT" }
      ],
      highlights: [
        "Students learned to synthesize complex business models into convincing visual posters.",
        "Jury examined technology readiness, revenue streams, and risk mitigation.",
        "Winners and runners-up awarded official certificates of merit."
      ],
      links: {
        attendance: "https://drive.google.com/file/d/1QTN6oG7NVmG_Wmpc7tmEvMCjRxuDX5x8/view?usp=sharing",
        feedback: "https://docs.google.com/spreadsheets/d/1zjEKUeipd6uSsIR5OwDerJXO70M9kNPC/edit?usp=sharing&ouid=100713571468563146891&rtpof=true&sd=true",
        facebook: "https://www.facebook.com/profile.php?id=100094596799540"
      }
    },
    {
      id: "science-day",
      title: "National Science Day — Fostering Public Trust in Science",
      badge: "Science & Innovation",
      status: "Completed Program",
      date: "28th February, 2025 (2:45 PM onwards)",
      venue: "BBIT Seminar Hall (Physical Mode)",
      category: "outreach",
      categoryLabel: "Outreach & STEM",
      coverImage: "assets/images/events/bbit-campus.jpg",
      gallery: [
        "assets/images/events/bbit-campus.jpg",
        "assets/images/events/ignite-stage-pitch.jpg"
      ],
      description: "Commemorating Sir C.V. Raman's Nobel Prize-winning Raman Effect discovery under the national theme 'Fostering public trust in science'. Explored science funding avenues in India, overcoming hardware/software hurdles, and converting scientific research into commercial ventures.",
      stats: "Eminent Physics & Biology Faculty • Raman Effect Tribute • STEM Funding",
      speakers: [
        { name: "Prof. (Dr.) Labakanta Mandal", role: "Associate Professor of Physics, BSH Dept, BBIT" },
        { name: "Prof. Fahad Zafar", role: "Assistant Professor of Biology, BSH Dept, BBIT" }
      ],
      highlights: [
        "Discussion on sources of funding available for scientific and STEM research in India.",
        "Strategies for scientists and software/hardware developers to attract angel investors.",
        "Encouraging young minds to break out of silos and pursue interdisciplinary research."
      ],
      links: {
        attendance: "https://drive.google.com/file/d/1EqZpf7KckfTTtkIVFYDdF3pFENFq9Mk/view?usp=sharing"
      }
    },
    {
      id: "innov8-3",
      title: "INNOV8 3.0 — 32-Hour Continuous Hackathon",
      badge: "Flagship Hackathon",
      status: "Annual Flagship",
      date: "30 Sept – 1 Oct (Annual Milestone)",
      venue: "BBIT Academic Building & Central Lab Complex",
      category: "competitions",
      categoryLabel: "Competitions & Hackathons",
      coverImage: "assets/images/events/ignite-stage-pitch.jpg",
      gallery: [
        "assets/images/events/ignite-stage-pitch.jpg",
        "assets/images/events/ignite-classroom-presentation.jpg",
        "assets/images/events/ignite-group-photo.jpg"
      ],
      description: "BBIT's signature 32-hour non-stop engineering and product hackathon. Brings together over 45+ student teams building high-impact software and IoT hardware prototypes, supported by industry mentors and jury evaluations.",
      stats: "45+ Teams • ₹25,000+ Prize Pool • 32 Hours Continuous",
      highlights: [
        "Overnight continuous hacking, prototyping, and mentorship rounds.",
        "Dual tracks: Software/AI and Hardware/IoT embedded systems.",
        "Direct fast-track entry to internal incubation and state hackathons."
      ]
    },
    {
      id: "esummit-legacy",
      title: "EDC E-Summit & Founding Meetup Series",
      badge: "Pioneer Milestone",
      status: "Legacy Foundation",
      date: "Founding Era (2022–2024)",
      venue: "BBIT Central Auditorium & Online",
      category: "workshops",
      categoryLabel: "Workshops & Masterclasses",
      coverImage: "assets/images/events/ignite-group-photo.jpg",
      gallery: [
        "assets/images/events/ignite-group-photo.jpg",
        "assets/images/events/ignite-gate-banner.jpg"
      ],
      description: "The foundational entrepreneurship summits and meetup series established by the pioneering student committee (AB_Vicky, Isha Kumari Gupta, Laiba Sajid) that built the very bedrock of EDC BBIT under the guiding motto 'Enunciate | Empower | Effectuate'.",
      stats: "Founding Era • Investor Meetups • Student Incubation Genesis",
      highlights: [
        "Established the first dedicated student portal and directory for entrepreneurship at BBIT.",
        "Convened campus-wide ideation challenges bridging basic science, IT, and core engineering.",
        "Laid the groundwork for today's thriving 350+ member student cell."
      ]
    }
  ],

  facultyLeadership: [
    {
      id: "ashok-shaw",
      name: "Dr. Prof. Ashok Kumar Shaw",
      role: "President",
      designation: "President, EDC BBIT & IIC • Dean (R&D)",
      academicTitle: "Dean (Research & Development), Professor & HOD (BSH & Mathematics)",
      category: "Faculty Leadership",
      department: "Mathematics & Basic Science and Humanities (BSH)",
      bio: "Dean of Research & Development and Professor & Head of Department (BSH/Mathematics) at BBIT. Providing visionary academic leadership, institutional mentoring, and research-to-commercialization roadmaps, empowering students with reliability optimization and engineering innovation to build viable ventures.",
      badge: "President — EDC BBIT & IIC",
      image: "assets/images/dr-ashok-shaw.jpg",
      initials: "AS",
      specialization: ["Reliability Optimization", "Fuzzy Mathematics", "Supply Chain Systems", "R&D Incubation"],
      officialUrl: "https://bbit.edu.in",
      email: "edc.bbit.official@gmail.com",
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      avatarBg: "#000000"
    },
    {
      id: "yusuf-alam",
      name: "Dr. Prof. Munshi Yusuf Alam",
      role: "Convener",
      designation: "Convener, EDC BBIT • Associate Professor (CSE)",
      academicTitle: "Associate Professor, Department of Computer Science & Engineering",
      category: "Faculty Leadership",
      department: "Computer Science & Engineering (Cyber Security & AI)",
      bio: "Associate Professor in the Department of Computer Science & Engineering at BBIT. Orchestrating EDC administration, flagship hackathons (INNOV8), startup incubation bootcamps, and bridging student creators with advanced research in IoT, pervasive computing, machine learning, and seed venture guidance.",
      badge: "Convener — EDC BBIT",
      image: "assets/images/dr-munshi-yusuf-alam.jpg",
      initials: "YA",
      specialization: ["Cyber Security", "Pervasive Computing", "Internet of Things (IoT)", "Machine Learning"],
      officialUrl: "https://bbit.edu.in",
      email: "edc.bbit.official@gmail.com",
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      avatarBg: "#18181b"
    }
  ],

  // Official 2025-26 Core Committee & Volunteers
  coreMembers: [
    {
      id: "rajib-karmakar",
      name: "Rajib Karmakar",
      role: "Core Member",
      designation: "Core Member",
      year: "4th Year",
      contact: "9153136004",
      department: "Engineering (BBIT)",
      category: "core leadership 4th",
      bio: "4th Year Core Member guiding strategic cell initiatives, event execution, and student startup acceleration.",
      skills: ["Strategic Planning", "Team Leadership", "Operations", "Event Logistics"],
      linkedin: "https://www.linkedin.com/in/rajibkarmakar47/",
      github: "https://github.com/shrutibiswas757-tech",
      photo: "assets/images/rajib-karmakar.jpg",
      photoClass: "avatar-rajib",
      initials: "RK",
      avatarBg: "linear-gradient(135deg, #18181b, #000000)",
      isHighlight: false
    },
    {
      id: "supravat-pal",
      name: "Supravat Pal",
      role: "Core Member",
      designation: "Core Member",
      year: "4th Year",
      contact: "7439928855",
      department: "Engineering (BBIT)",
      category: "core leadership 4th",
      bio: "4th Year Core Member coordinating student innovation pipelines, technical evaluation, and event operations.",
      skills: ["Operations Management", "Event Planning", "Student Coordination", "Logistics"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      github: "https://github.com/shrutibiswas757-tech",
      photo: "assets/images/supravat-pal.jpg",
      photoClass: "avatar-supravat",
      initials: "SP",
      avatarBg: "linear-gradient(135deg, #27272a, #18181b)",
      isHighlight: false
    },
    {
      id: "tirtha-shankar-khan",
      name: "Tirtha Shankar Khan",
      role: "Core Member",
      designation: "Core Member",
      year: "4th Year",
      contact: "9382087189",
      department: "Engineering (BBIT)",
      category: "core leadership 4th",
      bio: "4th Year Core Member spearheading technical oversight, cross-club synchronization, and major hackathon challenges.",
      skills: ["Project Coordination", "Technical Oversight", "Outreach", "Operations"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      photo: "assets/images/ex-members/tirtha-sankar-khan.png",
      initials: "TK",
      avatarBg: "linear-gradient(135deg, #3f3f46, #27272a)",
      isHighlight: false
    },
    {
      id: "subrata-biswas",
      name: "Subrata Biswas",
      role: "Core Member",
      designation: "Core Member",
      year: "4th Year",
      contact: "9679148283",
      department: "Engineering (BBIT)",
      category: "core leadership 4th",
      bio: "4th Year Core Member leading external institutional partnerships, corporate outreach, and incubator network relations.",
      skills: ["Corporate Relations", "Sponsorships", "Strategic Partnerships", "Negotiation"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SB",
      avatarBg: "linear-gradient(135deg, #09090b, #18181b)",
      isHighlight: false
    },
    {
      id: "avinaba-mitra",
      name: "Avinaba Mitra",
      role: "Core Member",
      designation: "Core Member",
      year: "3rd Year",
      contact: "9734094131",
      department: "Engineering (BBIT)",
      category: "core leadership 3rd",
      bio: "3rd Year Core Member leading innovation strategy, hackathon tracks, and technical operational execution.",
      skills: ["Innovation Strategy", "Hackathon Logistics", "Tech Operations", "Problem Solving"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      photo: "assets/images/avinaba-mitra.jpg",
      photoClass: "avatar-avinaba",
      initials: "AM",
      avatarBg: "linear-gradient(135deg, #52525b, #18181b)",
      isHighlight: false
    },
    {
      id: "ayush-das",
      name: "Ayush Das",
      role: "Volunteer",
      designation: "Volunteer",
      year: "3rd Year",
      contact: "7044810697",
      department: "Engineering (BBIT)",
      category: "volunteer 3rd",
      bio: "3rd Year Volunteer driving student hackathon participation, team registrations, and hands-on workshop setups.",
      skills: ["Team Management", "Event Logistics", "Student Relations", "Stage Flow"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "AD",
      avatarBg: "linear-gradient(135deg, #27272a, #09090b)",
      isHighlight: false
    },
    {
      id: "sayon-dey",
      name: "Sayon Dey",
      role: "Volunteer",
      designation: "Volunteer",
      year: "3rd Year",
      contact: "7044030571",
      department: "Engineering (BBIT)",
      category: "volunteer 3rd",
      bio: "3rd Year Volunteer managing digital content, social announcements, and creative design assets for EDC BBIT campaigns.",
      skills: ["Social Media", "Graphic Design", "Content Strategy", "Digital Outreach"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SD",
      avatarBg: "linear-gradient(135deg, #18181b, #27272a)",
      isHighlight: false
    },
    {
      id: "shreya-shagun",
      name: "Shreya Shagun",
      role: "Volunteer",
      designation: "Volunteer",
      year: "3rd Year",
      contact: "7903112318",
      department: "Engineering (BBIT)",
      category: "volunteer 3rd",
      bio: "3rd Year Volunteer coordinating public relations, speaker reception, and hospitality for college summit delegates.",
      skills: ["Public Relations", "Speaker Hospitality", "Event Moderation", "Outreach"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SS",
      avatarBg: "linear-gradient(135deg, #3f3f46, #18181b)",
      isHighlight: false
    },
    {
      id: "shubham-saurav",
      name: "Shubham Saurav",
      role: "Volunteer",
      designation: "Volunteer",
      year: "3rd Year",
      contact: "9155099309",
      department: "Engineering (BBIT)",
      category: "volunteer 3rd",
      bio: "3rd Year Volunteer assisting with campus technology demonstrations, audio-visual technical setups, and hackathon infrastructure.",
      skills: ["Tech Infrastructure", "Lab Support", "Event Operations", "Hardware Setup"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SS",
      avatarBg: "linear-gradient(135deg, #52525b, #27272a)",
      isHighlight: false
    },
    {
      id: "surojit-roy",
      name: "Surojit Roy",
      role: "Volunteer",
      designation: "Volunteer",
      year: "3rd Year",
      contact: "7980488817",
      department: "Engineering (BBIT)",
      category: "volunteer 3rd",
      bio: "3rd Year Volunteer assisting with ground logistics, audio-visual technical setups, and event stage flow management.",
      skills: ["Logistics Management", "Technical Setup", "Event Coordination", "Operations"],
      linkedin: "https://www.linkedin.com/in/surojit-roy-04a844373/",
      photo: "assets/images/surojit-roy.jpg",
      photoClass: "avatar-surojit",
      initials: "SR",
      avatarBg: "linear-gradient(135deg, #18181b, #000000)",
      isHighlight: false
    },
    {
      id: "kuntal-mondal",
      name: "Kuntal Mondal",
      role: "Volunteer",
      designation: "Volunteer",
      year: "3rd Year",
      contact: "6294402163",
      department: "Information Technology",
      category: "volunteer 3rd",
      bio: "3rd Year Volunteer handling media capture, digital certificate administration, and technical coordination.",
      skills: ["Media Operations", "Infrastructure", "Technical Coordination", "Photography"],
      linkedin: "https://www.linkedin.com/in/kuntal-mondal-b40b07300/",
      photo: "assets/images/kuntal-mondal.jpg",
      photoClass: "avatar-kuntal",
      initials: "KM",
      avatarBg: "linear-gradient(135deg, #27272a, #09090b)",
      isHighlight: false
    },
    {
      id: "prasant-adhikari",
      name: "Prasant Adhikari",
      role: "Volunteer",
      designation: "Volunteer",
      year: "2nd Year",
      contact: "6291682885",
      department: "Engineering (BBIT)",
      category: "volunteer 2nd",
      bio: "2nd Year Volunteer actively engaging student communities, team on-boarding, and seminar hall logistics.",
      skills: ["Community Engagement", "Registration Desk", "Hall Management", "Team Support"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "PA",
      avatarBg: "linear-gradient(135deg, #18181b, #3f3f46)",
      isHighlight: false
    },
    {
      id: "sayandip-hazra",
      name: "Sayandip Hazra",
      role: "Volunteer",
      designation: "Volunteer",
      year: "2nd Year",
      contact: "7044030571",
      department: "Engineering (BBIT)",
      category: "volunteer 2nd",
      bio: "2nd Year Volunteer assisting with workshop scheduling, digital participant check-ins, and participant communications.",
      skills: ["Event Scheduling", "Digital Check-ins", "Participant Relations", "Documentation"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SH",
      avatarBg: "linear-gradient(135deg, #27272a, #18181b)",
      isHighlight: false
    },
    {
      id: "suman-kundu",
      name: "Suman Kundu",
      role: "Volunteer",
      designation: "Volunteer",
      year: "2nd Year",
      contact: "7908985161",
      department: "Engineering (BBIT)",
      category: "volunteer 2nd",
      bio: "2nd Year Volunteer facilitating tech desk queries, hardware peripheral access, and participant guidance.",
      skills: ["Helpdesk Support", "Hardware Distribution", "Participant Assistance", "Team Spirit"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SK",
      avatarBg: "linear-gradient(135deg, #3f3f46, #09090b)",
      isHighlight: false
    },
    {
      id: "shreyashee-chatterjee",
      name: "Shreyashee Chatterjee",
      role: "Volunteer",
      designation: "Volunteer",
      year: "2nd Year",
      contact: "6289297607",
      department: "Engineering (BBIT)",
      category: "volunteer 2nd",
      bio: "2nd Year Volunteer heading student registrations, feedback collection, and certificate dispatch coordination.",
      skills: ["Registration Management", "Data Records", "Feedback Analysis", "Event Hosting"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SC",
      avatarBg: "linear-gradient(135deg, #18181b, #27272a)",
      isHighlight: false
    },
    {
      id: "soumyajeet-mukherjee",
      name: "Soumyajeet Mukherjee",
      role: "Volunteer",
      designation: "Volunteer",
      year: "2nd Year",
      contact: "7908076616",
      department: "Engineering (BBIT)",
      category: "volunteer 2nd",
      bio: "2nd Year Volunteer assisting with venue arrangements, stage flow, and sound/projection technical support.",
      skills: ["AV Operations", "Stage Logistics", "Crowd Management", "Technical Support"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SM",
      avatarBg: "linear-gradient(135deg, #52525b, #18181b)",
      isHighlight: false
    },
    {
      id: "subham-gupta",
      name: "Subham Gupta",
      role: "Volunteer",
      designation: "Volunteer",
      year: "2nd Year",
      contact: "6290074251",
      department: "Engineering (BBIT)",
      category: "volunteer 2nd",
      bio: "2nd Year Volunteer assisting with mentor coordination, pitch timekeeping, and judging score tabulations.",
      skills: ["Timekeeping", "Score Tabulation", "Mentor Coordination", "Event Flow"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      initials: "SG",
      avatarBg: "linear-gradient(135deg, #09090b, #3f3f46)",
      isHighlight: false
    },
    {
      id: "shruti-biswas",
      name: "Shruti Biswas",
      role: "Lead Developer & Organizer",
      designation: "Developer & Organizer",
      year: "2nd Year",
      contact: "7044411911",
      department: "Computer Science & Engineering",
      category: "volunteer developer highlight 2nd",
      bio: "Developer & Organizer of the official EDC BBIT website and portal. Architecting web systems, student onboarding passes, and interactive member registries.",
      skills: ["Full Stack Development", "Web Architecture", "UI/UX Design", "Event Operations"],
      linkedin: "https://www.linkedin.com/in/shruti-biswas-127250313/",
      github: "https://github.com/shrutibiswas757-tech",
      photo: "assets/images/shruti-biswas.jpg",
      photoClass: "avatar-shruti",
      initials: "SB",
      avatarBg: "linear-gradient(135deg, #18181b, #000000)",
      isHighlight: true
    }
  ],

  // Alumni, Founding Pioneers & Former Committee (Extracted from abvicky.github.io/EDC-BBIT)
  alumniMembers: [
    {
      id: "shubhangi-gupta",
      name: "Dr. Shubhangi Gupta",
      role: "Chief Patron",
      designation: "Chief Patron, EDC BBIT • Executive Director, BBIT",
      department: "Executive Directorate, BBIT",
      category: "governing alumni",
      bio: "Executive Director of Budge Budge Institute of Technology and Chief Patron of EDC BBIT. Championing student entrepreneurship policies, seed grant allocations, and institutional incubation infrastructure.",
      photo: "assets/images/ex-members/ed_mam.jpg",
      skills: ["Institutional Leadership", "Venture Policy", "Academic Innovation", "Strategic Growth"],
      badge: "Chief Patron",
      officialUrl: "https://bbit.edu.in"
    },
    {
      id: "vicky-prasad-mahato",
      name: "Vicky Prasad Mahato",
      role: "Founding Core Member",
      designation: "Founding Core Member & Web Architect",
      department: "Computer Science & Engineering",
      category: "core alumni",
      bio: "Founding core member and system architect of the original EDC BBIT web platform. Pioneered student developer initiatives, event technology, and digital presence.",
      photo: "assets/images/ex-members/ab_vicky.jpg",
      skills: ["System Architecture", "Web Engineering", "Product Design", "Hackathon Ops"],
      linkedin: "https://www.linkedin.com/in/abvicky/",
      github: "https://github.com/abvicky",
      badge: "Founding Core"
    },
    {
      id: "isha-kumari-gupta",
      name: "Isha Kumari Gupta",
      role: "Founding Core Member",
      designation: "Founding Core Member & Lead Designer",
      department: "Computer Science & Engineering",
      category: "core alumni",
      bio: "Founding core committee member driving creative direction, visual branding, student outreach, and early EDC summits.",
      photo: "assets/images/ex-members/isha-kumari-gupta.jpg",
      skills: ["UI/UX Design", "Creative Branding", "Community Outreach", "Event Planning"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      badge: "Founding Core"
    },
    {
      id: "laiba-sajid",
      name: "Laiba Sajid",
      role: "Founding Core Member",
      designation: "Founding Core Member & Operations",
      department: "Computer Science & Engineering",
      category: "core alumni",
      bio: "Founding core committee member coordinating cross-department student engagement, speaker sessions, and promotional campaigns.",
      photo: "assets/images/ex-members/laiba-sajid.png",
      skills: ["Operations", "PR & Communications", "Event Coordination", "Content"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      badge: "Founding Core"
    },
    {
      id: "chandan-shaw",
      name: "Chandan Shaw",
      role: "Founding Core Member",
      designation: "Founding Core Member",
      department: "Engineering (BBIT)",
      category: "core alumni",
      bio: "Pioneered foundational startup meetups, logistics execution, and technical student mentorship during EDC's early growth.",
      photo: "assets/images/ex-members/chandan-shaw.jpg",
      skills: ["Venture Operations", "Mentorship", "Technical Coordination", "Logistics"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      badge: "Founding Core"
    },
    {
      id: "rajashree-das",
      name: "Rajashree Das",
      role: "Founding Core Member",
      designation: "Founding Core Member",
      department: "Engineering (BBIT)",
      category: "core alumni",
      bio: "Core contributor to early-stage ideathons, workshop moderation, and interdisciplinary student networking.",
      photo: "assets/images/ex-members/rajashree-das.jpg",
      skills: ["Ideation Facilitation", "Community Engagement", "Team Management"],
      linkedin: "https://www.linkedin.com/company/ed-cell-bbit/",
      badge: "Founding Core"
    },
    {
      id: "dharmendra-kumar",
      name: "Dharmendra Kumar",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Contributed to early event ground operations, participant desks, and session coordination.",
      photo: "assets/images/ex-members/dharmendra-modi.jpg",
      skills: ["Event Operations", "Logistics", "Coordination"],
      badge: "Past Volunteer"
    },
    {
      id: "akanksha-srivastava",
      name: "Akanksha Srivastava",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted in student outreach, speaker hospitality, and feedback collection for early EDC meetups.",
      photo: "assets/images/ex-members/akshu-srivastava.jpg",
      skills: ["Student Outreach", "Public Relations", "Event Management"],
      badge: "Past Volunteer"
    },
    {
      id: "jameela-m-imam",
      name: "Jameela M Imam",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Supported session registrations, campus promotions, and workshop helpdesk.",
      photo: "assets/images/ex-members/jameela-m-imam.jpg",
      skills: ["Promotions", "Helpdesk", "Student Relations"],
      badge: "Past Volunteer"
    },
    {
      id: "khushi-arya",
      name: "Khushi Arya",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Engaged in campus creative promotions, event hall arrangements, and team support.",
      photo: "assets/images/ex-members/khushi-arya.jpeg",
      skills: ["Creative Support", "Event Logistics", "Teamwork"],
      badge: "Past Volunteer"
    },
    {
      id: "pooja-rai",
      name: "Pooja Rai",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Coordinated volunteer assignments, attendance recording, and delegate support.",
      photo: "assets/images/ex-members/pooja-rai.jpg",
      skills: ["Volunteer Ops", "Attendance Systems", "Hospitality"],
      badge: "Past Volunteer"
    },
    {
      id: "shalu-rai",
      name: "Shalu Rai",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted with ideation workshop registration and event documentation.",
      photo: "assets/images/ex-members/shalu-rai.jpg",
      skills: ["Registration Desk", "Documentation", "Team Support"],
      badge: "Past Volunteer"
    },
    {
      id: "monalisa-chatterjee",
      name: "Monalisa Chatterjee",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Handled stage flow, speaker welcoming, and session timing control during meetups.",
      photo: "assets/images/ex-members/monalisa-chatterjee.jpg",
      skills: ["Stage Flow", "Speaker Reception", "Coordination"],
      badge: "Past Volunteer"
    },
    {
      id: "sanu-singh",
      name: "Sanu Singh",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Coordinated technical projection, participant assistance, and campus banner setups.",
      photo: "assets/images/ex-members/sanu-singh.jpg",
      skills: ["Technical Support", "Banner Setup", "Operations"],
      badge: "Past Volunteer"
    },
    {
      id: "nitish-samrat",
      name: "Nitish Samrat",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Supported student teams in brainstorming workshops and ideation pitch rooms.",
      photo: "assets/images/ex-members/nitish-samrat.png",
      skills: ["Team Facilitation", "Ideation", "Workshop Ops"],
      badge: "Past Volunteer"
    },
    {
      id: "rahul-sharma",
      name: "Rahul Sharma",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Handled digital certificates and on-ground participant crowd flow.",
      photo: "assets/images/ex-members/rahul-sharma.jpg",
      skills: ["Certification", "Crowd Flow", "Logistics"],
      badge: "Past Volunteer"
    },
    {
      id: "rituparna-saha",
      name: "Rituparna Saha",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Coordinated delegate registration desks, feedback recording, and student communications.",
      photo: "assets/images/ex-members/rituparna-saha.jpg",
      skills: ["Communications", "Desk Coordination", "Reporting"],
      badge: "Past Volunteer"
    },
    {
      id: "rohan-yadav",
      name: "Rohan Yadav",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Supported audiovisual setup and auditorium crowd logistics during startup meets.",
      photo: "assets/images/ex-members/rohan-yadav.jpg",
      skills: ["Audiovisual Ops", "Auditorium Setup", "Technical Support"],
      badge: "Past Volunteer"
    },
    {
      id: "snehasish-bhaduri",
      name: "Snehasish Bhaduri",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted in campus poster displays, marketing promotions, and tech assistance.",
      photo: "assets/images/ex-members/snehasish-bhaduri.jpg",
      skills: ["Poster Displays", "Promotion", "Event Ops"],
      badge: "Past Volunteer"
    },
    {
      id: "muskan-bharati",
      name: "Muskan Bharati",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Supported student team guidance, inquiry handling, and speaker reception.",
      photo: "assets/images/ex-members/muskan-bharti.jpg",
      skills: ["Team Guidance", "Helpdesk", "Public Relations"],
      badge: "Past Volunteer"
    },
    {
      id: "arfat-umar",
      name: "Arfat Umar",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Aided in student logistics, seating management, and event safety protocols.",
      photo: "assets/images/ex-members/arfat-umar.jpg",
      skills: ["Venue Management", "Logistics", "Operations"],
      badge: "Past Volunteer"
    },
    {
      id: "debanjan-jana",
      name: "Debanjan Jana",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted in technical equipment distribution and speaker stage assistance.",
      photo: "assets/images/ex-members/debanjan-jana.jpg",
      skills: ["Equipment Support", "Stage Ops", "Teamwork"],
      badge: "Past Volunteer"
    },
    {
      id: "ishita-sarkar",
      name: "Ishita Sarkar",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted in certificate distributions and campus-wide event outreach.",
      photo: "assets/images/ex-members/ishita-sarkar.jpg",
      skills: ["Outreach", "Certificates", "Student Support"],
      badge: "Past Volunteer"
    },
    {
      id: "kunal-kumar",
      name: "Kunal Kumar",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Aided in logistics flow, student registration confirmation, and event materials.",
      photo: "assets/images/ex-members/kunal-kumar.jpg",
      skills: ["Logistics", "Material Distribution", "Coordination"],
      badge: "Past Volunteer"
    },
    {
      id: "mohammad-ekhlaque",
      name: "Mohammad Ekhlaque",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Supported speaker coordination, venue access control, and feedback collection.",
      photo: "assets/images/ex-members/mohammad-ekhlaque.jpg",
      skills: ["Access Control", "Venue Ops", "Feedback Handling"],
      badge: "Past Volunteer"
    },
    {
      id: "supratim-ghosh",
      name: "Supratim Ghosh",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted in tech support, projector controls, and hackathon workspace arrangements.",
      photo: "assets/images/ex-members/supratim-ghosh.jpg",
      skills: ["Workspace Setup", "Tech Support", "Coordination"],
      badge: "Past Volunteer"
    },
    {
      id: "tanisha-shaw",
      name: "Tanisha Shaw",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Engaged in registration desk management, certificate verification, and hospitality.",
      photo: "assets/images/ex-members/tanisha-shaw.jpg",
      skills: ["Registration", "Verification", "Hospitality"],
      badge: "Past Volunteer"
    },
    {
      id: "tanya-singh",
      name: "Tanya Singh",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Supported participant interaction, ideation desk support, and volunteer tasks.",
      photo: "assets/images/ex-members/tanya-singh.jpg",
      skills: ["Participant Support", "Event Coordination", "Teamwork"],
      badge: "Past Volunteer"
    },
    {
      id: "tomojit-dutta",
      name: "Tomojit Dutta",
      role: "Past Volunteer",
      designation: "Volunteer (Founding Era)",
      department: "Engineering (BBIT)",
      category: "volunteer alumni",
      bio: "Assisted in workshop schedule tracking, attendee verification, and tech support.",
      photo: "assets/images/ex-members/tomojit-dutta.jpg",
      skills: ["Schedule Tracking", "Attendee Support", "Operations"],
      badge: "Past Volunteer"
    }
  ]
};

// Export for Node environments (testing) while keeping as global in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { INITIAL_EDC_DATA };
}
