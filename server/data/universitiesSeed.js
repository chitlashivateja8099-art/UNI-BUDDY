export const FAQ_CATEGORIES = [
  'Admissions',
  'Academics',
  'Fees',
  'Scholarships',
  'Examinations',
  'Hostel',
  'Transportation',
  'Placements',
  'Campus facilities',
];

export const UNIVERSITIES_SEED = [
  {
    slug: 'reva-university',
    name: 'REVA University',
    shortName: 'REVA',
    location: 'Yelahanka, Bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Private State University',
    established: 2012,
    accreditation: 'NAAC A+ Accredited | UGC Recognized | NIRF Ranked',
    tagline: 'Knowledge, Innovation & Holistic Campus Life in North Bengaluru',
    website: 'https://www.reva.edu.in',
    dataDisclaimer:
      'Reference & sample academic data compiled for UniBuddy demonstration. Verify exact fee slabs, dates, and cutoffs on reva.edu.in.',
    courses: [
      'B.Tech (CSE, AI & ML, ECE, Civil, Mechanical, Aerospace)',
      'BBA, B.Com, BA Journalism & Mass Communication',
      'B.Arch & B.Des',
      'LL.B, BA LL.B (Hons.), BBA LL.B (Hons.)',
      'M.Tech, MBA, MCA, M.Sc, Ph.D. Programs',
    ],
    admissionProcess:
      'Admissions for engineering and professional programs accept REVA CET (REVA Common Entrance Test), KCET, COMEDK UGET, or JEE Main scores depending on the quota, followed by counselling and document verification. Management/merit seats require online application via the REVA Admissions Portal.',
    eligibility:
      'B.Tech: 10+2 / PUC with Physics, Mathematics, and Chemistry/CS/Biology with minimum 45% aggregate (40% for reserved categories). MBA: Bachelor’s degree with 50% aggregate + CAT/MAT/CMAT/REVA MAT.',
    feeStructure:
      'Sample/Reference Range: B.Tech ₹1.6L – ₹4.5L per year (varies by specialization & KCET vs University quota); MBA ₹3.5L – ₹4.5L per year; BBA/B.Com ₹1.1L – ₹1.8L per year.',
    scholarships:
      'REVA Merit Scholarships based on 10+2 / REVA CET / KCET rank, Sports & Cultural Excellence Scholarships, Defence/Martyrs Ward concessions, and Karnataka State SSP/NSP scholarship facilitation.',
    hostelFacilities:
      'Separate on-campus hostels for boys and girls with single, twin, and triple sharing rooms, Wi-Fi, 24/7 security, laundry, study halls, gym access, and multi-cuisine vegetarian/non-vegetarian dining mess.',
    placementInfo:
      'Active Career Development Centre (CDC) with pre-placement training from Year 2. Sample recruiters include Infosys, TCS, Cognizant, Capgemini, Bosch, Deloitte, Amazon, and Goldman Sachs. Indicative median/average packages vary by branch (typically ₹4.5L – ₹7.5L LPA, with top offers higher).',
    campusFacilities:
      '45-acre green campus in Kattigenahalli, Yelahanka featuring central library, amphitheatre, indoor/outdoor sports complex, innovation labs, medical centre, and campus shuttle buses across Bengaluru.',
    contactInfo: {
      email: 'admissions@reva.edu.in',
      phone: '+91-80-4696-6966',
      address: 'Rukmini Knowledge Park, Kattigenahalli, Yelahanka, Bengaluru, Karnataka 560064',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'What entrance exams are accepted for B.Tech admission at REVA University?',
        answer:
          'REVA University accepts KCET (Karnataka quota), COMEDK UGET, JEE Main, and its own REVA CET entrance examination. Shortlisted applicants complete counselling and original document verification.',
      },
      {
        category: 'Fees',
        question: 'What is the approximate annual tuition fee for B.Tech at REVA University?',
        answer:
          'Sample reference fees range roughly from ₹1.6 Lakh per year under KCET quota to ₹3.0–₹4.5 Lakh per year under University/Management quota depending on the specialization such as CSE or AI & ML. Always confirm current fee circulars on reva.edu.in.',
      },
      {
        category: 'Scholarships',
        question: 'Does REVA University provide merit or sports scholarships?',
        answer:
          'Yes. REVA offers merit scholarships for top rankers in REVA CET, KCET, and Class 12 board exams, along with scholarships for national/state-level sports achievers and eligible government post-matric schemes.',
      },
      {
        category: 'Hostel',
        question: 'Are hostel facilities mandatory or optional for outstation students?',
        answer:
          'Hostel accommodation is optional. REVA provides modern on-campus boys and girls hostels with Wi-Fi, mess dining, 24/7 security, and medical support.',
      },
      {
        category: 'Transportation',
        question: 'Does REVA University run college buses across Bengaluru?',
        answer:
          'Yes, REVA operates a wide fleet of AC and non-AC buses connecting major areas of Bengaluru (Hebbal, Indiranagar, Majestic, Electronic City, Whitefield, etc.) to the Yelahanka campus.',
      },
      {
        category: 'Placements',
        question: 'How does placement training work at REVA University?',
        answer:
          'The Career Development Centre runs aptitude, coding, and soft-skills bootcamps starting in early semesters, inviting IT, core engineering, consulting, and analytics recruiters each year.',
      },
      {
        category: 'Examinations',
        question: 'What grading and examination system does REVA follow?',
        answer:
          'REVA follows a Choice Based Credit System (CBCS) with continuous internal assessments (CIA) and end-semester examinations graded on a 10-point CGPA scale.',
      },
    ],
  },
  {
    slug: 'iit-bombay',
    name: 'IIT Bombay',
    shortName: 'IITB',
    location: 'Powai, Mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    country: 'India',
    type: 'Institute of National Importance (Public)',
    established: 1958,
    accreditation: 'Institute of National Importance | Top NIRF Engineering Ranked',
    tagline: 'Gyanam Paramam Dhyeyam — Premier Engineering, Research & Innovation Hub',
    website: 'https://www.iitb.ac.in',
    dataDisclaimer:
      'Reference & sample institutional overview for UniBuddy demo. Official JoSAA/GATE/JAM fee & cutoff notices live at iitb.ac.in.',
    courses: [
      'B.Tech & Dual Degree (CSE, Electrical, Mechanical, Aerospace, Chemical, Civil, Metallurgical)',
      'B.S. (Mathematics, Chemistry, Economics)',
      'B.Des (IDC School of Design)',
      'M.Tech, M.Sc, MBA (SJMSOM), M.Des, Ph.D.',
    ],
    admissionProcess:
      'B.Tech / B.S. admissions are strictly through JEE Main qualification followed by JEE Advanced rank and JoSAA centralized counselling. B.Des admits via UCEED; M.Tech via GATE/COAP; MBA via CAT.',
    eligibility:
      'B.Tech: 10+2 with Physics, Chemistry, Mathematics meeting JoSAA 75% (65% SC/ST) or top 20 percentile board criterion + valid JEE Advanced rank.',
    feeStructure:
      'Sample/Reference Range: Tuition approx. ₹2.0L per year for General/OBC (full tuition waiver for SC/ST/PwD and income-based waivers under ₹1L–₹5L family income). Total semester charges with hostel & mess typically ₹1.2L–₹1.4L per semester for non-waiver students.',
    scholarships:
      'Merit-cum-Means (MCM) Scholarship, Institute Free Studentship, SC/ST tuition waivers, Named Alumni Scholarships, and Central/State NSP fellowships.',
    hostelFacilities:
      '18 residential hostels inside the scenic Powai campus nestled between Vihar and Powai lakes, featuring single/shared rooms, mess dining, reading rooms, high-speed LAN/Wi-Fi, and vibrant inter-hostel culture.',
    placementInfo:
      'One of India’s strongest placement ecosystems managed by the Placement Cell. Sample recruiters include Google, Microsoft, Apple, Jane Street, Goldman Sachs, McKinsey, Tata Group, and ISRO. Domestic & international offers span software, quant, core, and consulting.',
    campusFacilities:
      '550-acre green Powai campus with Central Library, SINE startup incubator, Olympic-size swimming pool, gymkhana grounds, Student Activity Centre (SAC), and campus hospital.',
    contactInfo: {
      email: 'registrar@iitb.ac.in',
      phone: '+91-22-2572-2545',
      address: 'Main Gate Rd, IIT Area, Powai, Mumbai, Maharashtra 400076',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'How do students get into B.Tech at IIT Bombay?',
        answer:
          'Candidates must qualify JEE Main, secure a top rank in JEE Advanced, and participate in JoSAA centralized seat allocation.',
      },
      {
        category: 'Scholarships',
        question: 'What scholarships and tuition fee waivers are offered at IIT Bombay?',
        answer:
          'IIT Bombay provides 100% tuition fee waivers for SC/ST/PwD students and families earning under ₹1 Lakh/year, 2/3rd waiver for family income between ₹1L–₹5L, plus Merit-cum-Means (MCM) and donor scholarships.',
      },
      {
        category: 'Fees',
        question: 'What is the typical semester fee at IIT Bombay?',
        answer:
          'Sample reference tuition is ₹1,00,000 per semester (before income/category waivers), plus hostel, gymkhana, and mess advance charges totaling roughly ₹1.25L–₹1.40L per semester. Verify exact fee notifications on iitb.ac.in.',
      },
      {
        category: 'Hostel',
        question: 'Is hostel accommodation guaranteed at IIT Bombay?',
        answer:
          'Yes, IIT Bombay is predominantly residential and provides hostel accommodation for admitted full-time B.Tech, Dual Degree, and postgraduate students subject to hostel allocation rules.',
      },
      {
        category: 'Campus facilities',
        question: 'What entrepreneurship and research facilities exist at IIT Bombay?',
        answer:
          'IIT Bombay houses SINE (Society for Innovation and Entrepreneurship), Tinkerers’ Lab, central research facilities, and student technical teams like IITB Racing and Student Satellite.',
      },
      {
        category: 'Placements',
        question: 'Which sectors recruit heavily from IIT Bombay?',
        answer:
          'Software & AI, Quantitative Finance, Management Consulting, Core Engineering, Semiconductors, and R&D organizations recruit across Phase 1 and Phase 2 placement drives.',
      },
    ],
  },
  {
    slug: 'iit-delhi',
    name: 'IIT Delhi',
    shortName: 'IITD',
    location: 'Hauz Khas, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    type: 'Institute of National Importance (Public)',
    established: 1961,
    accreditation: 'Institute of National Importance | Top NIRF Ranked',
    tagline: 'Leading Technology, Policy & Startup Research Campus in the National Capital',
    website: 'https://home.iitd.ac.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Confirm official fee circulars and JoSAA rules on home.iitd.ac.in.',
    courses: [
      'B.Tech (CSE, Mathematics & Computing, Electrical, Mechanical, Chemical, Textile, Civil, Energy)',
      'B.Des',
      'Dual Degree (B.Tech + M.Tech)',
      'M.Tech, M.Sc, MBA (DMS), MPP, Ph.D.',
    ],
    admissionProcess:
      'B.Tech admissions via JEE Advanced + JoSAA counselling. B.Des via UCEED. M.Tech via GATE; MBA via CAT; M.Sc via IIT JAM.',
    eligibility:
      '10+2 with PCM and minimum 75% (65% SC/ST) or top 20 percentile of respective board, plus valid JEE Advanced rank for B.Tech.',
    feeStructure:
      'Sample/Reference Range: Tuition approx. ₹2.0L per year (full/partial waivers by category and family income); hostel & mess approx. ₹45,000–₹60,000 per semester.',
    scholarships:
      'MCM Scholarship, Institute Merit Prizes, SC/ST/PwD fee remission, Donor & Alumni Endowed Scholarships.',
    hostelFacilities:
      '13+ hostels named after mountain ranges (Kumaon, Nilgiri, Aravali, Jwalamukhi, Kailash, Himadri, etc.) with Wi-Fi, common rooms, mess, and sports courts.',
    placementInfo:
      'Strong placement track record across Tech, Consulting (BCG, Bain, McKinsey), Quant, and Core Engineering. Hundreds of recruiters participate annually via OCS (Office of Career Services).',
    campusFacilities:
      '320-acre urban campus in Hauz Khas near Delhi Metro, featuring Central Library, FITT incubator, Dogra Hall, swimming pool, and lush academic blocks.',
    contactInfo: {
      email: 'webmaster@admin.iitd.ac.in',
      phone: '+91-11-2659-7135',
      address: 'IIT Delhi Main Rd, Hauz Khas, New Delhi, Delhi 110016',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'Does IIT Delhi offer a B.Tech in Mathematics and Computing?',
        answer:
          'Yes, IIT Delhi offers both a 4-year B.Tech and a 5-year Dual Degree in Mathematics and Computing, admitted via JEE Advanced and JoSAA.',
      },
      {
        category: 'Transportation',
        question: 'How well connected is IIT Delhi to public transport?',
        answer:
          'IIT Delhi has a dedicated IIT Delhi Metro Station on the Delhi Metro Magenta Line right outside the campus gate, plus electric campus shuttles inside.',
      },
      {
        category: 'Scholarships',
        question: 'What financial aid is available for undergraduate students at IIT Delhi?',
        answer:
          'Eligible students receive income-based tuition fee remission (100% under ₹1L, 2/3rd under ₹5L), SC/ST/PwD tuition waivers, and Merit-cum-Means pocket allowances.',
      },
      {
        category: 'Hostel',
        question: 'What are the hostel facilities like at IIT Delhi?',
        answer:
          'On-campus hostels provide furnished rooms, LAN/Wi-Fi, mess facilities, music/reading rooms, and inter-hostel sports and cultural fests like Rendezvous.',
      },
    ],
  },
  {
    slug: 'iit-madras',
    name: 'IIT Madras',
    shortName: 'IITM',
    location: 'Guindy / Adyar, Chennai',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    type: 'Institute of National Importance (Public)',
    established: 1959,
    accreditation: 'NIRF #1 Overall & Engineering (Multi-Year) | Institute of National Importance',
    tagline: 'Siddhir Bhavati Karmaja — Premier Deep-Tech Research & BS Online Degree Pioneer',
    website: 'https://www.iitm.ac.in',
    dataDisclaimer:
      'Reference & sample institutional data for UniBuddy demo. Verify official admissions & fee rules on iitm.ac.in.',
    courses: [
      'B.Tech (CSE, Data Science & AI, Electrical, Mechanical, Aerospace, Ocean Engg, Chemical, Civil)',
      'Dual Degree & Interdisciplinary Dual Degree (IDDD)',
      'BS in Data Science & Applications (Online/Hybrid)',
      'M.Tech, M.Sc, MBA (DoMS), MS by Research, Ph.D.',
    ],
    admissionProcess:
      'On-campus B.Tech through JEE Advanced + JoSAA. Notably, IIT Madras also offers an open-entry BS in Data Science and Electronic Systems via a dedicated qualifier exam without JEE.',
    eligibility:
      'B.Tech: 10+2 PCM with JoSAA eligibility + JEE Advanced rank. BS Data Science: Class 12 pass + clearing the 4-week qualifier process.',
    feeStructure:
      'Sample/Reference Range: On-campus B.Tech tuition ~₹2.0L/year (with standard IIT income/category waivers); Hostel & mess ~₹45,000–₹55,000 per semester.',
    scholarships:
      'MCM Scholarship, Institute Free Studentship, SC/ST fee exemption, and corporate CSR scholarships for BS Data Science learners.',
    hostelFacilities:
      'Over 20 hostels inside a serene 617-acre forest campus shared with blackbucks and spotted deer; separate mess blocks, cycle-friendly roads, and Wi-Fi.',
    placementInfo:
      'Consistently records high placement percentages across AI, Systems, Semiconductors (Qualcomm, NVIDIA, Intel), Finance, and Consulting.',
    campusFacilities:
      'IIT Madras Research Park (India’s first university-based research park), Central Library, Nirmaan pre-incubator, and Centre for Innovation (CFI).',
    contactInfo: {
      email: 'deanacad@iitm.ac.in',
      phone: '+91-44-2257-8000',
      address: 'Sardar Patel Rd, Adyar, Chennai, Tamil Nadu 600036',
    },
    faqs: [
      {
        category: 'Academics',
        question: 'Can I study at IIT Madras without clearing JEE Advanced?',
        answer:
          'For on-campus B.Tech programs, JEE Advanced is mandatory. However, IIT Madras offers its popular BS in Data Science & Applications and BS in Electronic Systems via its own qualifier exam.',
      },
      {
        category: 'Campus facilities',
        question: 'Are motorized vehicles allowed for students inside IIT Madras?',
        answer:
          'Student motorized two-wheelers/cars are generally restricted to preserve the deer-habitat forest ecosystem; students use bicycles, walking paths, and electric campus buses.',
      },
      {
        category: 'Placements',
        question: 'Which core and tech companies hire at IIT Madras?',
        answer:
          'Top recruiters span semiconductors (Qualcomm, Texas Instruments, NVIDIA), software/AI (Google, Microsoft, Adobe), consulting, and core R&D.',
      },
    ],
  },
  {
    slug: 'nit-trichy',
    name: 'NIT Trichy',
    shortName: 'NITT',
    location: 'Tanjore Main Road, Tiruchirappalli',
    city: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    country: 'India',
    type: 'Institute of National Importance (Public NIT)',
    established: 1964,
    accreditation: 'Top-Ranked NIT in NIRF | Institute of National Importance',
    tagline: 'Flagship National Institute of Technology with Strong Core & Software Placements',
    website: 'https://www.nitt.edu',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Confirm JoSAA/CSAB and NITT official circulars on nitt.edu.',
    courses: [
      'B.Tech (CSE, ECE, EEE, Mechanical, Chemical, Civil, ICE, Production, Metallurgy)',
      'B.Arch (5-Year)',
      'M.Tech, MCA, MBA, M.Sc, Ph.D.',
    ],
    admissionProcess:
      'B.Tech and B.Arch admissions are through JEE Main rank followed by JoSAA / CSAB counselling (with 50% Home State Tamil Nadu and 50% Other State quotas). M.Tech via GATE (CCMT); MCA via NIMCET.',
    eligibility:
      '10+2 with PCM (minimum 75% or top 20 percentile per JoSAA norms) and valid JEE Main score.',
    feeStructure:
      'Sample/Reference Range: B.Tech tuition ~₹1.25L per year (waivers for SC/ST/PwD and income < ₹1L; 2/3rd waiver for ₹1L–₹5L); hostel & mess ~₹35,000–₹45,000 per semester.',
    scholarships:
      'Government of India income-based tuition fee waivers, NSP scholarships, and Alumni Association merit awards.',
    hostelFacilities:
      'Over 25 hostels (Agate, Coral, Diamond, Opal, Garnet, etc.) accommodating nearly all students with central mess options, Wi-Fi, and sports grounds.',
    placementInfo:
      'Strong placement record in both core manufacturing/PSU/semiconductors and software engineering (Microsoft, Oracle, DE Shaw, L&T, Caterpillar, BPCL).',
    campusFacilities:
      '800-acre campus featuring Octagon Computer Centre, Orion & LHC lecture complexes, Central Library, Sports Centre, swimming pool, and Festember/Pragyan venues.',
    contactInfo: {
      email: 'acad@nitt.edu',
      phone: '+91-431-250-3000',
      address: 'National Institute of Technology, Tanjore Main Rd, Tiruchirappalli, Tamil Nadu 620015',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'Does NIT Trichy have a Home State quota?',
        answer:
          'Yes, like other NITs, NIT Trichy allocates 50% of B.Tech seats to Tamil Nadu Home State candidates and 50% to Other State candidates via JoSAA based on JEE Main ranks.',
      },
      {
        category: 'Fees',
        question: 'What tuition fee waivers are available at NIT Trichy?',
        answer:
          'SC/ST/PwD students and students with annual family income below ₹1 Lakh receive 100% tuition remission; families with income between ₹1L and ₹5L receive a 2/3rd tuition remission.',
      },
      {
        category: 'Hostel',
        question: 'Are first-year students allotted separate hostels at NIT Trichy?',
        answer:
          'Yes, first-year students are housed in dedicated freshman hostels with strict anti-ragging monitoring and access to nearby mess halls.',
      },
    ],
  },
  {
    slug: 'vit-vellore',
    name: 'VIT Vellore',
    shortName: 'VIT',
    location: 'Katpadi, Vellore',
    city: 'Vellore',
    state: 'Tamil Nadu',
    country: 'India',
    type: 'Deemed-to-be University (Private)',
    established: 1984,
    accreditation: 'NAAC A++ | Institution of Eminence (IoE) Status | NIRF Top Private Engineering',
    tagline: 'Fully Flexible Credit System (FFCS) & Global Technical Campus',
    website: 'https://vit.ac.in',
    dataDisclaimer:
      'Reference & sample academic data for UniBuddy demo. Verify VITEEE fee categories and dates on vit.ac.in.',
    courses: [
      'B.Tech (CSE & Specializations, IT, ECE, EEE, Mechanical, Bioengineering, Civil)',
      'Integrated M.Tech (5-Year)',
      'BBA, B.Com, B.Sc, B.Des, B.Arch',
      'M.Tech, MCA, MBA, M.Sc, Ph.D.',
    ],
    admissionProcess:
      'B.Tech admissions are conducted through VITEEE (VIT Engineering Entrance Examination) followed by rank-based online counselling across Fee Categories 1 to 5. Non-engineering UG courses admit based on 10+2 merit.',
    eligibility:
      'B.Tech: 10+2 with PCM/PCB and minimum 60% aggregate (50% for reserved categories/NE states) + valid VITEEE rank.',
    feeStructure:
      'Sample/Reference Range: B.Tech tuition varies by VITEEE rank category (Category 1 ~₹1.98L/yr up to Category 5 ~₹4.93L/yr). Hostel + Mess ranges ₹1.1L – ₹2.2L/yr based on AC/non-AC and sharing.',
    scholarships:
      'GV School Development Programme (GVSDP) offering 25% to 100% tuition waivers for top VITEEE rankers, plus state/central board topper waivers (STARS scheme for rural TN toppers).',
    hostelFacilities:
      'Extensive residential blocks (Men’s & Women’s hostels) with 1/2/3/4/6-bed AC and non-AC rooms, paid laundry, multiple dining messes (Veg, Non-Veg, Special, Food Park), and gyms.',
    placementInfo:
      'Centralized Career Development Centre with Super Dream (₹10L+) and Dream offers from Microsoft, Amazon, PayPal, Cisco, TCS, Cognizant, and Accenture.',
    campusFacilities:
      '372-acre green campus with Technology Tower, Pearl Research Park, Periyar Central Library, Anna Auditorium, Olympic-standard pool, and Katpadi Railway Station proximity.',
    contactInfo: {
      email: 'ugadmission@vit.ac.in',
      phone: '+91-416-220-2020',
      address: 'Vellore Institute of Technology, Katpadi, Vellore, Tamil Nadu 632014',
    },
    faqs: [
      {
        category: 'Academics',
        question: 'What is FFCS at VIT Vellore?',
        answer:
          'FFCS (Fully Flexible Credit System) lets students choose their own courses, faculty members, and class timetable slots every semester based on academic curriculum requirements.',
      },
      {
        category: 'Fees',
        question: 'How do Category 1 to Category 5 fees work in VITEEE counselling?',
        answer:
          'Seats in each branch are split into 5 fee slabs. Higher VITEEE ranks secure Category 1 (lowest tuition, ~₹1.98L/yr sample reference), while later ranks may choose higher categories if Category 1 fills.',
      },
      {
        category: 'Transportation',
        question: 'How far is VIT Vellore from Chennai or Bengaluru?',
        answer:
          'VIT Vellore is roughly 3 km from Katpadi Junction Railway Station and about 2.5–3 hours by road from both Chennai and Bengaluru.',
      },
    ],
  },
  {
    slug: 'srm-university',
    name: 'SRM University (SRMIST)',
    shortName: 'SRMIST',
    location: 'Kattankulathur, Chennai',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    type: 'Deemed-to-be University (Private)',
    established: 1985,
    accreditation: 'NAAC A++ | UGC Category I University | ABET Accredited Programs',
    tagline: 'Multidisciplinary Engineering, Medicine, Management & Global Semester Abroad',
    website: 'https://www.srmist.edu.in',
    dataDisclaimer:
      'Reference & sample institutional data for UniBuddy demo. Confirm SRMJEEE schedules & fees on srmist.edu.in.',
    courses: [
      'B.Tech (CSE, AI, Cybersecurity, Aerospace, Biotech, ECE, Mechanical, Mechatronics)',
      'MBBS, BDS, B.Pharm, Physiotherapy (Health Sciences)',
      'BBA, B.Com, BA, B.Sc, Law',
      'M.Tech, MBA, MCA, M.Sc, Ph.D.',
    ],
    admissionProcess:
      'B.Tech admission is primarily through SRMJEEE (conducted in multiple online phases) or JEE Main/SAT scores, followed by online choice filling and seat allotment.',
    eligibility:
      'B.Tech: Pass in 10+2 with PCM/PCB and minimum 60% aggregate in Physics, Chemistry, and Mathematics/Biology.',
    feeStructure:
      'Sample/Reference Range: B.Tech tuition ₹2.5L – ₹4.75L per year depending on specialization (CSE/AI specializations sit at the upper end); Hostel & mess ₹1.1L – ₹2.3L/yr.',
    scholarships:
      'Founder’s Scholarship (up to 100% tuition + hostel waiver for top SRMJEEE/JEE rankers), Socio-Economic Scholarships, Defence & Sports Scholarships.',
    hostelFacilities:
      'Dedicated multi-storey AC and non-AC hostels on the Kattankulathur campus, with biometric security, Wi-Fi, study lounges, and multi-state dining messes.',
    placementInfo:
      'Strong placement cell attracting 800+ companies including Amazon, Microsoft, Google, Morgan Stanley, Bosch, Hyundai, and IT services firms.',
    campusFacilities:
      '250+ acre KTR campus featuring Sir C.V. Raman Research Park, SRM Medical College Hospital, central library, Dr. T.P. Ganesan Auditorium, and Potheri suburban rail access.',
    contactInfo: {
      email: 'admissions.india@srmist.edu.in',
      phone: '+91-44-2741-7000',
      address: 'SRM Nagar, Kattankulathur, Chengalpattu District, Tamil Nadu 603203',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'How is SRMJEEE conducted for SRM University?',
        answer:
          'SRMJEEE is conducted in multiple remote-proctored online phases across the admission season. Applicants can appear in one or more phases to improve their rank.',
      },
      {
        category: 'Scholarships',
        question: 'What does SRM’s Founder’s Scholarship cover?',
        answer:
          'The Founder’s Scholarship offers up to 100% tuition fee waiver (and hostel/mess benefits for top rankers) based on SRMJEEE top ranks, JEE Main ranks, or board topper status.',
      },
      {
        category: 'Campus facilities',
        question: 'Does SRM Kattankulathur have an on-campus hospital?',
        answer:
          'Yes, SRM Medical College Hospital & Research Centre is situated right next to the main campus, providing 24/7 emergency and outpatient healthcare.',
      },
    ],
  },
  {
    slug: 'bits-pilani',
    name: 'BITS Pilani',
    shortName: 'BITS',
    location: 'Vidya Vihar, Pilani',
    city: 'Pilani',
    state: 'Rajasthan',
    country: 'India',
    type: 'Deemed-to-be University (Institution of Eminence)',
    established: 1964,
    accreditation: 'Institution of Eminence (IoE) | NAAC A Accredited',
    tagline: 'Zero-Reservation Pure Merit, Practice School & Startup Culture',
    website: 'https://www.bits-pilani.ac.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Check bitsadmission.com for official BITSAT & fee circulars.',
    courses: [
      'B.E. (CSE, ECE, EEE, E&I, Mechanical, Chemical, Civil, Manufacturing)',
      'M.Sc (Integrated Dual Degree in Economics, Physics, Mathematics, Chemistry, Bio)',
      'B.Pharm',
      'M.E., MBA (Business Analytics), Ph.D.',
    ],
    admissionProcess:
      'Admissions to First Degree (B.E./B.Pharm/M.Sc) are strictly merit-based through BITSAT (computer-based entrance test) with direct admission offered to central/state board first-rankers.',
    eligibility:
      '10+2 with PCM (PCB for B.Pharm) with minimum 75% aggregate in PCM/PCB and at least 60% in each individual subject + valid BITSAT score.',
    feeStructure:
      'Sample/Reference Range: Tuition approx. ₹2.59L per semester (~₹5.2L–₹5.6L/year including summer term/hostel/mess). Verify latest fee sheet on bitsadmission.com.',
    scholarships:
      'Institute Merit Scholarship (up to 100% tuition) and Merit-Cum-Need (MCN) Scholarship (15% to 80% tuition waiver depending on CGPA and family income).',
    hostelFacilities:
      '100% residential campus with Bhawans (Ram, Budh, Gandhi, Krishna, Meera, Vyas, Shankar, etc.), single-seater rooms in senior years, high-speed LAN, and student-run messes.',
    placementInfo:
      'Renowned Practice School (PS-I & PS-II) 6-month industry internships often convert to PPOs. Top recruiters include Google, Microsoft, Uber, Goldman Sachs, Nvidia, and Atlassian.',
    campusFacilities:
      '328-acre Vidya Vihar campus featuring Clock Tower, Saraswati Temple, Student Activity Centre, Central Library, and Desert Oasis / Apogee fest infrastructure.',
    contactInfo: {
      email: 'admnoc@pilani.bits-pilani.ac.in',
      phone: '+91-1596-242-205',
      address: 'Vidya Vihar, Pilani, Jhunjhunu District, Rajasthan 333031',
    },
    faqs: [
      {
        category: 'Academics',
        question: 'What is unique about BITS Pilani’s Dual Degree and Zero-Attendance culture?',
        answer:
          'BITS allows students in integrated M.Sc programs to pick a second B.E. degree based on first-year CGPA, and emphasizes flexible attendance and continuous evaluation alongside mandatory Practice School internships.',
      },
      {
        category: 'Scholarships',
        question: 'How does the Merit-Cum-Need (MCN) scholarship work at BITS Pilani?',
        answer:
          'Students whose family income falls below the prescribed threshold can receive 25%, 40%, 80%, or even 100% tuition waivers based on their semester CGPA performance.',
      },
      {
        category: 'Placements',
        question: 'What is Practice School (PS-II) at BITS Pilani?',
        answer:
          'PS-II is a compulsory 5.5-month full-time credit-bearing industry internship in the final year where students work at leading tech, finance, and core firms and frequently earn pre-placement offers.',
      },
    ],
  },
  {
    slug: 'christ-university',
    name: 'Christ University',
    shortName: 'CHRIST',
    location: 'Hosur Road, Bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Deemed-to-be University (Private)',
    established: 1969,
    accreditation: 'NAAC A+ Accredited | UGC Recognized',
    tagline: 'Excellence and Service — Premier Humanities, Commerce, Law, Management & Tech',
    website: 'https://christuniversity.in',
    dataDisclaimer:
      'Reference & sample institutional info for UniBuddy demo. Verify official admission rounds and fee tables at christuniversity.in.',
    courses: [
      'BBA, B.Com (Hons.), BA Economics / Psychology / Journalism',
      'B.Tech (Kengeri Campus – CSE, AI, ECE, Mechanical, Civil)',
      'BA LL.B (Hons.), BBA LL.B (Hons.)',
      'BCA, B.Sc Data Science / Computer Science',
      'MBA, M.Sc Psychology, M.Com, LLM, Ph.D.',
    ],
    admissionProcess:
      'Selection involves online application followed by Christ University Entrance Test (CUET – Christ’s own test, for applicable courses), Skill Assessment, Micro Presentation (MP), and Personal Interview (PI).',
    eligibility:
      'UG: Pass in 10+2 (Karnataka PUC / ISC / CBSE / equivalent) with course-specific subject prerequisites (e.g., Math/CS for Data Science; PCM for B.Tech).',
    feeStructure:
      'Sample/Reference Range: BA/B.Com/BBA ₹1.1L – ₹2.4L per year; B.Tech ₹1.9L – ₹2.4L per year; MBA ₹4.5L – ₹5.5L per year (varies by Karnataka vs Non-Karnataka/NRI fee slab).',
    scholarships:
      'Merit Scholarships (fee refund/concession based on academic excellence), Financial Assistance for economically weaker students, and Alumni Association grants.',
    hostelFacilities:
      'Separate residence halls near Central, Bannerghatta, and Kengeri campuses (Jonas Hall, St. Kuriakose Elias Hall, etc.) with strict curfews, study spaces, and catering.',
    placementInfo:
      'Strong placements for Commerce, Finance, Consulting, Analytics, and Law via the Placement Cell; top recruiters include Deloitte, EY, KPMG, PwC, Goldman Sachs, DE Shaw, and Accenture.',
    campusFacilities:
      'Lush eco-friendly Central Campus on Hosur Road with Knowledge Centre library, auditoriums, sports grounds, and strict 85% attendance discipline.',
    contactInfo: {
      email: 'mail@christuniversity.in',
      phone: '+91-80-4012-9100',
      address: 'Dharmaram College Post, Hosur Road, Bengaluru, Karnataka 560029',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'What is the Micro Presentation and Personal Interview at Christ University?',
        answer:
          'During selection rounds, applicants deliver a 90-second extempore speech (Micro Presentation) on a given topic followed by a Personal Interview and Skill Assessment.',
      },
      {
        category: 'Examinations',
        question: 'How strict is attendance at Christ University?',
        answer:
          'Christ University enforces a minimum 85% attendance requirement across subjects to be eligible to appear in End Semester Examinations.',
      },
      {
        category: 'Fees',
        question: 'Are fees different for Karnataka and Non-Karnataka students at Christ University?',
        answer:
          'Yes, for many programs Christ University maintains slightly lower fee slabs for Karnataka domicile students compared to other Indian states and NRI/International students.',
      },
    ],
  },
  {
    slug: 'amity-university',
    name: 'Amity University',
    shortName: 'Amity Noida',
    location: 'Sector 125, Noida',
    city: 'Noida',
    state: 'Uttar Pradesh',
    country: 'India',
    type: 'Private University',
    established: 2005,
    accreditation: 'NAAC A+ Accredited | WASC & QAA Accredited | UGC Recognized',
    tagline: 'Multidisciplinary Global Private Campus in Delhi-NCR',
    website: 'https://www.amity.edu',
    dataDisclaimer:
      'Reference & sample academic data for UniBuddy demo. Confirm exact campus/program fees on amity.edu.',
    courses: [
      'B.Tech (CSE, AI, Data Science, Biotech, Aerospace, ECE)',
      'BBA, B.Com (Hons.), BA LL.B (Hons.)',
      'B.Des, BJMC (Mass Communication), B.Sc Psychology',
      'MBA, MCA, M.Tech, M.Sc, Ph.D.',
    ],
    admissionProcess:
      'Applications are evaluated based on Class 12 marks (with direct admission for high scorers in select courses), English Essay / Statement of Purpose video, and Personal Interview. JEE Main / CUET scores are also considered.',
    eligibility:
      'UG: 10+2 with 55%–60% minimum aggregate depending on program (PCM required for B.Tech).',
    feeStructure:
      'Sample/Reference Range: B.Tech ₹3.2L – ₹4.2L per year; BBA/Law ₹2.8L – ₹3.9L per year; MBA ₹6.0L – ₹7.5L per year (Non-Sponsored vs Sponsored categories).',
    scholarships:
      'On-Admission Merit Scholarships (100% waiver for 93%+ CBSE/ISC aggregate, 50% for 88%+, 25% for JEE/CUET high percentiles), plus Sports & Martyr Scholarships.',
    hostelFacilities:
      'On-campus AC and non-AC hostels in Sector 125 Noida with biometric entry, laundry, multi-outlet food courts (Subway, Café Coffee Day, messes), and medical room.',
    placementInfo:
      'Amity Corporate Resource Centre facilitates placements across IT, media, law, and management; recruiters include Accenture, Capgemini, HCL, Deloitte, Amazon, and Samsung.',
    campusFacilities:
      '60+ acre smart campus with centrally air-conditioned blocks, Central Library, moot court, broadcast studios, Olympic-size indoor swimming pool, and shooting range.',
    contactInfo: {
      email: 'admissions@amity.edu',
      phone: '+91-120-244-5252',
      address: 'Sector 125, Noida, Uttar Pradesh 201313',
    },
    faqs: [
      {
        category: 'Scholarships',
        question: 'Does Amity University offer 100% scholarship based on Class 12 marks?',
        answer:
          'Yes, Amity offers 100%, 50%, and 25% first-year tuition scholarships for top aggregate percentages in Class 12 CBSE/ISC/State boards (subject to continuation rules based on CGPA).',
      },
      {
        category: 'Fees',
        question: 'What is the difference between Non-Sponsored and Sponsored fees at Amity?',
        answer:
          'Non-Sponsored is the standard merit-cutoff fee slab, while Sponsored has a slightly relaxed eligibility cutoff with higher tuition fees.',
      },
      {
        category: 'Campus facilities',
        question: 'What media and sports facilities are on the Amity Noida campus?',
        answer:
          'Amity Noida includes TV/radio broadcast studios, moot courts, robotics labs, an indoor swimming pool, tennis/basketball courts, and a full student complex.',
      },
    ],
  },
  {
    slug: 'manipal-university',
    name: 'Manipal University (MAHE)',
    shortName: 'MAHE / MIT',
    location: 'Manipal, Udupi',
    city: 'Manipal',
    state: 'Karnataka',
    country: 'India',
    type: 'Deemed-to-be University (Institution of Eminence)',
    established: 1953,
    accreditation: 'Institution of Eminence (IoE) | NAAC A++ | NIRF Top Ranked',
    tagline: 'Vibrant University Town Known for Engineering, Medicine & Student Innovation',
    website: 'https://www.manipal.edu',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Confirm MET counselling & fee schedules at manipal.edu.',
    courses: [
      'B.Tech at MIT Manipal (CSE, AI & ML, Fintech, Data Science, ECE, Aeronautical, Mechatronics)',
      'MBBS, BDS (KMC Manipal via NEET)',
      'B.Arch, B.Des, B.Pharm, BBA, BA Media & Communication (MIC)',
      'M.Tech, MBA (TAPMI), M.Sc, Ph.D.',
    ],
    admissionProcess:
      'B.Tech, B.Pharm, and many UG/PG programs admit through MET (Manipal Entrance Test) followed by centralized online counselling. MBBS/BDS admissions are strictly via NEET UG.',
    eligibility:
      'B.Tech: 10+2 with Physics, Mathematics, English and Chemistry/CS/Bio with minimum 50% aggregate + valid MET score.',
    feeStructure:
      'Sample/Reference Range: MIT B.Tech total program tuition roughly ₹14L – ₹19L across 4 years (~₹3.5L – ₹4.9L/year); Hostel + Mess approx. ₹1.2L – ₹2.1L/year.',
    scholarships:
      'Kalam-Pai, Freeship & Scholar Scholarships (up to 100% tuition waiver for top MET rankers below rank 100/1000/5000 subject to income & merit criteria), plus AICTE TFW.',
    hostelFacilities:
      '20+ residential hostel blocks with single/double AC & non-AC rooms, attached bath options, food courts (FC1, FC2), Wi-Fi, and walking distance to academic blocks.',
    placementInfo:
      'MIT Manipal attracts top recruiters including Microsoft, Amazon, Goldman Sachs, Cisco, Qualcomm, Bosch, and Deloitte; strong startup & student project team culture (Formula Manipal, Mars Rover).',
    campusFacilities:
      'Scenic hilltop university town featuring Marena Indoor Sports Complex, KMC Teaching Hospital, Innovation Centre, Central Library, and End Point jogging park.',
    contactInfo: {
      email: 'admissions@manipal.edu',
      phone: '+91-92437-77733',
      address: 'Madhav Nagar, Manipal, Udupi District, Karnataka 576104',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'How do students get into MIT Manipal for B.Tech?',
        answer:
          'Applicants write the Manipal Entrance Test (MET), receive a rank combining MET score and 10+2 board marks (per current admission policy), and participate in online counselling.',
      },
      {
        category: 'Scholarships',
        question: 'What scholarships are available for top MET rankers?',
        answer:
          'MAHE offers Freeship and Scholar scholarships (up to 100% or 20%–80% tuition fee waivers) for top MET rank holders meeting board mark and continuation criteria.',
      },
      {
        category: 'Campus facilities',
        question: 'What is Marena at Manipal University?',
        answer:
          'Marena is Manipal’s 6-storey indoor sports and fitness complex housing squash courts, basketball, badminton, swimming pool, gym, and walking track.',
      },
    ],
  },
  {
    slug: 'anna-university',
    name: 'Anna University',
    shortName: 'Anna Univ (CEG)',
    location: 'Guindy, Chennai',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    type: 'Public State Technical University',
    established: 1978,
    accreditation: 'NAAC A++ | NIRF Top State Public University',
    tagline: 'Heritage Public Engineering University Home to CEG, ACTech, MIT & SAP Campuses',
    website: 'https://www.annauniv.edu',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Verify TNEA counselling & official fee orders at annauniv.edu.',
    courses: [
      'B.E. / B.Tech (CSE, ECE, EEE, Mechanical, Civil, IT, Aeronautical, Chemical, Biomedical)',
      'B.Arch (School of Architecture & Planning)',
      'M.E. / M.Tech, MBA, MCA, M.Sc (2-Yr & 5-Yr Integrated), Ph.D.',
    ],
    admissionProcess:
      'UG Engineering (B.E./B.Tech) admissions at University Departments (CEG, MIT, ACTech, SAP) are conducted purely through TNEA (Tamil Nadu Engineering Admissions) single-window counselling based on normalized 10+2 PCM marks (no entrance test). PG via TANCET / CEETA-PG / GATE.',
    eligibility:
      '10+2 with Physics, Chemistry, and Mathematics meeting Tamil Nadu TNEA minimum aggregate criteria.',
    feeStructure:
      'Sample/Reference Range: Highly subsidized public tuition — roughly ₹25,000 – ₹50,000 per year for Regular government-aided seats (Self-Supporting seats slightly higher ~₹60,000 – ₹80,000/yr); Hostel & mess ~₹30,000 – ₹45,000/yr.',
    scholarships:
      'Tamil Nadu Government First Graduate Scholarship, BC/MBC/SC/ST Post-Matric Scholarships, Pragati & Saksham AICTE Scholarships, and alumni endowment awards.',
    hostelFacilities:
      'Heritage and modern hostel blocks at CEG Guindy and MIT Chromepet campuses offering affordable shared rooms, subsidized messes, and Wi-Fi.',
    placementInfo:
      'CUIC (Centre for University-Industry Collaboration) coordinates placements with Zoho, TCS, Caterpillar, Ford, Qualcomm, Amazon, and Samsung at strong ROI.',
    campusFacilities:
      'Historic 189-acre Guindy campus (College of Engineering Guindy, est. 1794) featuring Vivekananda Auditorium, central library, research centres, and Anna University Sports Board.',
    contactInfo: {
      email: 'registrar@annauniv.edu',
      phone: '+91-44-2235-7004',
      address: 'Sardar Patel Rd, Guindy, Chennai, Tamil Nadu 600025',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'Is there an entrance exam for B.E. at Anna University (CEG/MIT)?',
        answer:
          'No separate entrance test is required for general TNEA B.E./B.Tech admissions; seats are allotted strictly based on normalized Class 12 Physics, Chemistry, and Mathematics cutoff marks out of 200.',
      },
      {
        category: 'Fees',
        question: 'Why is Anna University considered high ROI?',
        answer:
          'As a premier Tamil Nadu state public university, annual tuition fees are highly subsidized (approx. ₹25,000–₹80,000/year sample reference depending on regular vs self-supporting quota) while delivering strong placements.',
      },
      {
        category: 'Examinations',
        question: 'How does Anna University grade semester exams?',
        answer:
          'Anna University uses a 10-point CGPA grading system combining continuous internal assessments and centralized end-semester examinations.',
      },
    ],
  },
  {
    slug: 'rv-university',
    name: 'RV University & RVCE Campus',
    shortName: 'RVU / RVCE',
    location: 'Mysore Road, Bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Private State University / Autonomous Engineering Campus',
    established: 2021,
    accreditation: 'UGC Recognized | RSST Legacy Campus (RVCE Est. 1963)',
    tagline: 'Interdisciplinary Liberal Arts, Design, Computer Science & Engineering on Mysore Road',
    website: 'https://rvu.edu.in',
    dataDisclaimer:
      'Reference & sample institutional data for UniBuddy demo. Verify official program rules and fees on rvu.edu.in.',
    courses: [
      'B.Tech (Hons.) in Computer Science & Engineering, AI & Data Science',
      'B.Sc (Hons.) Computer Science, Data Science, Psychology, Economics',
      'B.Des (UX, Product, Communication Design)',
      'BBA (Hons.), B.Com (Hons.), BA LL.B (Hons.)',
      'M.Tech, M.Sc, MBA, Ph.D.',
    ],
    admissionProcess:
      'Admissions via RVSAT / KCET / COMEDK / CLAT (for Law) / UCEED (for Design) followed by personal interaction and merit list selection.',
    eligibility:
      '10+2 / PUC with minimum 50%–60% aggregate depending on school (PCM required for B.Tech).',
    feeStructure:
      'Sample/Reference Range: B.Tech ₹3.5L – ₹5.0L per year; BBA/B.Des/B.Sc ₹2.0L – ₹4.0L per year.',
    scholarships:
      'RV University Merit Scholarships for high 10+2 / entrance rank holders and Karnataka state scholarship facilitation.',
    hostelFacilities:
      'On-campus and partner student hostels along Mysore Road with Wi-Fi, mess dining, 24/7 security, and metro connectivity via Pattanagere Metro Station.',
    placementInfo:
      'Strong industry partnerships across Bengaluru’s tech corridor (Cisco, SAP, Amazon, Bosch, Goldman Sachs, Deloitte).',
    campusFacilities:
      '52-acre shared green Vidyaniketan campus with central library, design studios, auditoriums, sports grounds, and direct Purple Line Metro access.',
    contactInfo: {
      email: 'admissions@rvu.edu.in',
      phone: '+91-80-6819-9900',
      address: 'RV Vidyaniketan Post, 8th Mile, Mysore Road, Bengaluru, Karnataka 560059',
    },
    faqs: [
      {
        category: 'Transportation',
        question: 'Is RV University connected by Bengaluru Metro?',
        answer:
          'Yes, Pattanagere Metro Station on the Namma Metro Purple Line is located right adjacent to the RV Vidyaniketan campus on Mysore Road.',
      },
      {
        category: 'Admissions',
        question: 'What entrance tests are accepted at RV University?',
        answer:
          'RVU accepts RVSAT, KCET (where applicable), JEE Main, CLAT for Law, and UCEED/NID for Design programs.',
      },
    ],
  },
  {
    slug: 'pes-university',
    name: 'PES University',
    shortName: 'PESU',
    location: '100 Feet Ring Road, Banashankari',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Private State University',
    established: 2013,
    accreditation: 'NAAC Accredited | UGC & AICTE Approved | NIRF Ranked',
    tagline: 'Flagship Ring Road Campus Known for Engineering, CS, Research & Placements',
    website: 'https://pes.edu',
    dataDisclaimer:
      'Reference & sample academic info for UniBuddy demo. Verify PESSAT/KCET fee slabs and deadlines at pes.edu.',
    courses: [
      'B.Tech (CSE, AI & ML, ECE, EEE, Mechanical, Biotechnology)',
      'BBA, B.Com, B.Des, B.Arch',
      'BA LL.B (Hons.), BBA LL.B (Hons.)',
      'M.Tech, MBA, MCA, Ph.D.',
    ],
    admissionProcess:
      'B.Tech admits via JEE Main / PESSAT / KCET (Karnataka quota) counselling. Other UG programs use PESSAT / CLAT / UCEED and interviews.',
    eligibility:
      'B.Tech: 10+2 / PUC with Physics, Chemistry, Mathematics and minimum 60% aggregate in PCM.',
    feeStructure:
      'Sample/Reference Range: B.Tech ~₹1.1L/yr (KCET quota) to ₹4.8L–₹5.0L/yr (University/JEE/PESSAT quota).',
    scholarships:
      'Prof. MRD Merit Scholarships (up to 40%–50% tuition refund for top SGPA performers each semester) and CNR Rao Scholarships.',
    hostelFacilities:
      'Separate Boys’ Hostel inside/adjacent to Ring Road campus and Girls’ Hostel nearby with dining mess, study halls, Wi-Fi, and gym.',
    placementInfo:
      'Strong tech & product placements (Microsoft, Amazon, Atlassian, Cisco, Goldman Sachs, Morgan Stanley, Intuit).',
    campusFacilities:
      'Multi-storey Golden Jubilee Block, MRD Auditorium, Central Library, Cloud/AI innovation labs, and indoor sports complex.',
    contactInfo: {
      email: 'admissions@pes.edu',
      phone: '+91-80-2672-1983',
      address: '100 Feet Ring Road, Banashankari Stage III, Dwaraka Nagar, Bengaluru, Karnataka 560085',
    },
    faqs: [
      {
        category: 'Scholarships',
        question: 'How do Prof. MRD and CNR Rao Scholarships work at PES University?',
        answer:
          'Top academic performers (top 5%–20% by semester SGPA) receive tuition fee refunds every semester under Prof. MRD and CNR Rao merit awards.',
      },
      {
        category: 'Placements',
        question: 'Which companies hire heavily from PES University CSE?',
        answer:
          'Product tech companies like Microsoft, Atlassian, Amazon, Cisco, Palo Alto Networks, and fintech firms regularly recruit on campus.',
      },
    ],
  },
  {
    slug: 'bangalore-university',
    name: 'Bangalore University',
    shortName: 'BU (Jnana Bharathi)',
    location: 'Jnana Bharathi Campus, Mysore Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Public State University',
    established: 1964,
    accreditation: 'NAAC A++ Accredited | UGC Category I State University',
    tagline: 'Sprawling 1,100-Acre Green Public University Campus in West Bengaluru',
    website: 'https://bangaloreuniversity.karnataka.gov.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Verify official UUCMS notifications at bangaloreuniversity.karnataka.gov.in.',
    courses: [
      'B.Tech / B.E. (UVCE Legacy & Campus Departments), B.Arch',
      'B.A., B.Sc, B.Com, BBA, BCA (Integrated & Honours)',
      'M.A., M.Sc, M.Com, MBA, MCA, LL.M, M.Ed, Ph.D.',
    ],
    admissionProcess:
      'UG and PG admissions to University Departments at Jnana Bharathi follow Karnataka UUCMS centralized portal, merit lists, and Karnataka PGCET/KCET where applicable.',
    eligibility:
      'UG: Pass in 10+2 / PUC. PG: Recognized Bachelor’s degree with minimum 50% (45% reserved categories).',
    feeStructure:
      'Sample/Reference Range: Highly subsidized public tuition — roughly ₹10,000 – ₹45,000 per year for regular PG/UG campus programs.',
    scholarships:
      'Karnataka State SSP Post-Matric Scholarships, SC/ST/OBC/Minority fellowships, and National Scholarship Portal (NSP) grants.',
    hostelFacilities:
      'Subsidized Men’s and Women’s Hostels inside the Jnana Bharathi Bio-Park campus with mess facilities and library access.',
    placementInfo:
      'Central Placement Cell coordinates campus drives for postgraduate sciences, commerce, management, and IT graduates.',
    campusFacilities:
      'Massive 1,100-acre eco-park campus featuring Dr. B.R. Ambedkar Central Library, Jnana Jyothi Auditorium, Gandhi Bhavan, sports stadium, and Bio-Park.',
    contactInfo: {
      email: 'registrar@bub.ernet.in',
      phone: '+91-80-2296-1001',
      address: 'Jnana Bharathi Campus, Mysore Road, Bengaluru, Karnataka 560056',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'How do students apply for postgraduate courses at Bangalore University?',
        answer:
          'Applications for PG programs at Jnana Bharathi Campus are submitted through Karnataka’s UUCMS portal (and PGCET for MBA/MCA).',
      },
      {
        category: 'Campus facilities',
        question: 'How large is the Jnana Bharathi campus of Bangalore University?',
        answer:
          'Jnana Bharathi spans roughly 1,100 acres of green forest and academic blocks with a central library, auditoriums, hostels, and public bus access.',
      },
    ],
  },
  {
    slug: 'jain-university',
    name: 'JAIN (Deemed-to-be University)',
    shortName: 'JAIN Univ',
    location: 'Jayanagar & Global Campus, Kanakapura Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Deemed-to-be University (Private)',
    established: 1990,
    accreditation: 'NAAC A++ Accredited | UGC Category I | NIRF Ranked',
    tagline: 'Entrepreneurship, Engineering, Commerce & Sports Excellence Across Bengaluru',
    website: 'https://www.jainuniversity.ac.in',
    dataDisclaimer:
      'Reference & sample academic data for UniBuddy demo. Confirm campus-specific details on jainuniversity.ac.in.',
    courses: [
      'B.Tech (Faculty of Engineering & Technology – Global Campus: CSE, Aerospace, AI, Cyber Security)',
      'BBA, B.Com (Hons. / ACCA / CMA), BMS',
      'B.Sc, BCA, BA Journalism / Psychology',
      'MBA (CMS Business School), M.Tech, MCA, Ph.D.',
    ],
    admissionProcess:
      'Selection is conducted through the Jain Entrance Test (JET) comprising written test, group discussion/micro-presentation, and personal interview (KCET/COMEDK also considered for B.Tech).',
    eligibility:
      'UG: 10+2 / PUC pass with minimum 45%–60% depending on program (PCM for B.Tech).',
    feeStructure:
      'Sample/Reference Range: B.Tech ₹2.2L – ₹3.75L per year; BBA/B.Com ₹1.6L – ₹2.6L per year; MBA ₹4.5L – ₹6.0L per year.',
    scholarships:
      'Medha (Merit), Eklavya (Sports — famous for national/Olympic athletes), Natya (Cultural), and Defence Scholarships.',
    hostelFacilities:
      'On-campus hostels at JAIN Global Campus (Kanakapura Road) and managed residences in Jayanagar/JP Nagar with Wi-Fi, shuttle transport, and multi-cuisine dining.',
    placementInfo:
      'Active placement cell partnering with KPMG, Deloitte, PwC, TCS, Infosys, Amazon, Morgan Stanley, and startup incubators (JU-Incubator).',
    campusFacilities:
      '300-acre Global Campus on Kanakapura Road with aerospace labs, sports stadium, auditoriums, central library, and incubation centre.',
    contactInfo: {
      email: 'admissions@jainuniversity.ac.in',
      phone: '+91-80-4343-1000',
      address: 'Jakkasandra Post, Kanakapura Main Road, Ramanagara Dist., Bengaluru, Karnataka 562112',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'What is JET (Jain Entrance Test)?',
        answer:
          'JET is JAIN University’s own admission evaluation consisting of an online aptitude test followed by interview/presentation rounds.',
      },
      {
        category: 'Scholarships',
        question: 'Does JAIN University offer sports scholarships?',
        answer:
          'Yes, the Eklavya Scholarship supports national and international athletes with tuition and training support.',
      },
    ],
  },
  {
    slug: 'dayananda-sagar-university',
    name: 'Dayananda Sagar University (DSU)',
    shortName: 'DSU',
    location: 'Kudlu Gate, Hosur Road & Harohalli Campus',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Private State University',
    established: 2014,
    accreditation: 'NAAC Accredited | UGC & AICTE Approved',
    tagline: 'Innovation-Driven Engineering, Health Sciences & Management in Bengaluru',
    website: 'https://www.dsu.edu.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Confirm campus-wise program locations and fees at dsu.edu.in.',
    courses: [
      'B.Tech (CSE, AI & ML, Data Science, Aerospace, ECE, Robotics)',
      'BBA, B.Com, BCA, B.Des',
      'B.Pharm, Pharm.D, BPT, Nursing (Health Sciences)',
      'M.Tech, MBA, MCA, Ph.D.',
    ],
    admissionProcess:
      'B.Tech accepts DSAT (Dayananda Sagar Admission Test), KCET, COMEDK UGET, and JEE Main ranks followed by counselling.',
    eligibility:
      'B.Tech: 10+2 / PUC with Physics, Mathematics and Chemistry/CS/Bio with minimum 45% aggregate.',
    feeStructure:
      'Sample/Reference Range: B.Tech ~₹1.1L/yr (KCET quota) to ₹3.5L–₹4.5L/yr (DSAT/University quota).',
    scholarships:
      'DSU Merit Scholarships for top KCET/DSAT rankers and Karnataka State SSP scholarships.',
    hostelFacilities:
      'Residential hostels at DSU Devarakaggalahalli (Harohalli) Main Campus and student accommodations near Kudlu Gate with Wi-Fi, mess, and shuttle services.',
    placementInfo:
      'Dedicated Placement Cell connecting students with Bosch, Mercedes-Benz R&D, Infosys, TCS, Accenture, Amazon, and Wipro.',
    campusFacilities:
      'Innovation labs (NVIDIA AI, Bosch Rexroth, Aerospace wind tunnel), central library, amphitheatre, hospital/health facilities, and campus buses.',
    contactInfo: {
      email: 'admissions@dsu.edu.in',
      phone: '+91-80-4646-1800',
      address: 'Innovation Campus, Hosur Main Road, Kudlu Gate, Bengaluru, Karnataka 560068',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'Which entrance exams are valid for DSU B.Tech?',
        answer:
          'DSU accepts KCET, COMEDK, JEE Main, and its own DSAT entrance test.',
      },
      {
        category: 'Campus facilities',
        question: 'Where are DSU campuses located in Bengaluru?',
        answer:
          'DSU operates its Innovation Campus at Kudlu Gate (Hosur Road) and its sprawling 130-acre Main Campus at Harohalli (Kanakapura Road), alongside the DSI Kumaraswamy Layout legacy campus.',
      },
    ],
  },
  {
    slug: 'bms-college-of-engineering',
    name: 'BMS College of Engineering (BMSCE)',
    shortName: 'BMSCE',
    location: 'Bull Temple Road, Basavanagudi',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Autonomous Private Aided Engineering College (VTU)',
    established: 1946,
    accreditation: 'NAAC A++ Accredited | NBA Accredited | Autonomous under VTU',
    tagline: 'India’s First Private Sector Engineering Institution in Heritage Basavanagudi',
    website: 'https://www.bmsce.ac.in',
    dataDisclaimer:
      'Reference & sample academic data for UniBuddy demo. Verify KCET/COMEDK seat matrix and fees at bmsce.ac.in.',
    courses: [
      'B.E. (CSE, AI & ML, Data Science, ISE, ECE, EEE, Mechanical, Civil, Aerospace, Biotech)',
      'M.Tech, MBA, MCA, Ph.D.',
    ],
    admissionProcess:
      'Admissions via Karnataka CET (KCET), COMEDK UGET, or Management quota strictly per Karnataka Higher Education / KEA norms.',
    eligibility:
      '10+2 / PUC with Physics, Mathematics and Chemistry/CS/Bio with minimum 45% aggregate (40% reserved Karnataka categories).',
    feeStructure:
      'Sample/Reference Range: KCET Government-aided/unaided quota ~₹45,000 – ₹1.05L/year; COMEDK ~₹2.6L/year; Management quota higher depending on branch.',
    scholarships:
      'Karnataka SSP / NSP Post-Matric Scholarships, BMS Educational Trust merit awards, and alumni endowment freeships.',
    hostelFacilities:
      'Separate International, Boys’, and Girls’ hostels adjacent to the Bull Temple Road campus with dining mess, Wi-Fi, and 24/7 security.',
    placementInfo:
      'Consistent high placements in software, VLSI, and core engineering with Microsoft, Amazon, SAP Labs, Qualcomm, Texas Instruments, and Cisco.',
    campusFacilities:
      'Heritage Basavanagudi campus adjacent to Bugle Rock Park featuring Platinum Jubilee Block, Central Library, Auditorium, Indoor Stadium, and Innovation Centre.',
    contactInfo: {
      email: 'principal@bmsce.ac.in',
      phone: '+91-80-2662-2130',
      address: 'P.O. Box No. 1908, Bull Temple Road, Basavanagudi, Bengaluru, Karnataka 560019',
    },
    faqs: [
      {
        category: 'Admissions',
        question: 'How can students apply for B.E. at BMS College of Engineering?',
        answer:
          'Students apply through KCET (for Karnataka domicile seats) or COMEDK UGET (for all-India merit seats), or directly via the BMS Trust Management quota.',
      },
      {
        category: 'Transportation',
        question: 'Which Metro station is nearest to BMSCE Basavanagudi?',
        answer:
          'National College Metro Station and Lalbagh Metro Station on the Namma Metro Green Line are both within ~1.5 km of BMSCE.',
      },
    ],
  },
  {
    slug: 'ms-ramaiah-university',
    name: 'M.S. Ramaiah University & MSRIT Campus',
    shortName: 'RUAS / MSRIT',
    location: 'MSR Nagar, Mathikere',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Private University & Autonomous Engineering Campus',
    established: 2013,
    accreditation: 'NAAC A+ Accredited | NIRF Top Ranked Engineering & Pharmacy',
    tagline: 'Integrated Engineering, Dental, Medical, Design & Management Campus in North Bengaluru',
    website: 'https://www.msruas.ac.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Verify RUASAT/KCET/COMEDK notices at msruas.ac.in and msrit.edu.',
    courses: [
      'B.Tech / B.E. (CSE, AI & ML, ECE, Aerospace, Robotics, Mechanical, Civil)',
      'BDS, B.Pharm, Pharm.D, B.Des, BHM',
      'BBA, B.Com, BA LL.B',
      'M.Tech, MBA, MDS, M.Pharm, Ph.D.',
    ],
    admissionProcess:
      'RUAS admits via RUASAT (Ramaiah University Admission Test), KCET, COMEDK, JEE Main, and NEET (for Dental/Medical programs).',
    eligibility:
      'B.Tech: 10+2 / PUC with PCM and minimum 45% aggregate.',
    feeStructure:
      'Sample/Reference Range: B.Tech ~₹1.05L/yr (KCET) to ₹2.6L–₹4.5L/yr (COMEDK/RUASAT quota); Hostel & mess ~₹95,000–₹1.5L/yr.',
    scholarships:
      'Ramaiah Merit Scholarships for RUASAT/KCET top rankers and Karnataka State scholarships.',
    hostelFacilities:
      'Multiple residential blocks inside MSR Nagar (Aryabhatta, Gargi, Freshers blocks) with dining halls, Wi-Fi, medical care via Ramaiah Memorial Hospital, and gyms.',
    placementInfo:
      'Strong placement ecosystem across IT, Semiconductor, Healthcare, and Automotive sectors (Adobe, Amazon, Google, Mercedes-Benz, Robert Bosch, Deloitte).',
    campusFacilities:
      '85-acre Gnanagangothri campus in Mathikere housing engineering blocks, Ramaiah Teaching Hospital, Central Library, auditoriums, and sports complex.',
    contactInfo: {
      email: 'admissions@msruas.ac.in',
      phone: '+91-80-4536-6666',
      address: 'University House, Gnanagangothri Campus, New BEL Road, MSR Nagar, Bengaluru, Karnataka 560054',
    },
    faqs: [
      {
        category: 'Campus facilities',
        question: 'Does the Ramaiah campus have an attached hospital?',
        answer:
          'Yes, Ramaiah Medical College Hospital and Ramaiah Memorial Hospital are located right inside the MSR Nagar campus.',
      },
      {
        category: 'Admissions',
        question: 'What is RUASAT?',
        answer:
          'RUASAT is the Ramaiah University of Applied Sciences Admission Test for undergraduate and postgraduate merit admissions.',
      },
    ],
  },
  {
    slug: 'amrita-vishwa-vidyapeetham',
    name: 'Amrita Vishwa Vidyapeetham',
    shortName: 'Amrita Coimbatore',
    location: 'Amritanagar, Ettimadai',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    country: 'India',
    type: 'Deemed-to-be University (Institution of Eminence)',
    established: 1994,
    accreditation: 'NAAC A++ Accredited | Institution of Eminence (IoE) | NIRF Top 10 University',
    tagline: 'Scenic Western Ghats Foothills Campus Focused on Research & Value-Based Education',
    website: 'https://www.amrita.edu',
    dataDisclaimer:
      'Reference & sample academic data for UniBuddy demo. Confirm AEEE/JEE fee slabs at amrita.edu.',
    courses: [
      'B.Tech (CSE, AI & Data Science, Cybersecurity, ECE, Aerospace, Mechanical, Chemical)',
      'Integrated M.Sc, BBA, B.Com, BA Mass Communication',
      'M.Tech, MBA, MSW, MCA, Ph.D.',
    ],
    admissionProcess:
      'B.Tech admits via AEEE (Amrita Engineering Entrance Examination) and JEE Main percentiles through Centralized Seat Allotment Process (CSAP) across Fee Slabs 1–4.',
    eligibility:
      'B.Tech: 10+2 with PCM and minimum 60% aggregate (55% in each of Physics, Chemistry, Mathematics).',
    feeStructure:
      'Sample/Reference Range: B.Tech tuition spans Slab 1 (~₹1.5L/yr) to Slab 4 (~₹4.5L–₹6.0L/yr) based on AEEE/JEE rank; Hostel & mess ~₹95,000–₹1.2L/yr.',
    scholarships:
      'Up to 80%–100% tuition fee waiver for top Slab 1 AEEE/JEE rank holders subject to maintaining required CGPA.',
    hostelFacilities:
      'Mandatory residential campus for most B.Tech students with separate Bhavans (Vasishta, Agasthya, Gargi, Maitreyi, etc.), pure vegetarian dining halls, and scenic mountain views.',
    placementInfo:
      'Strong placements with Microsoft, Amazon, Cisco, Bosch, Arista Networks, Zoho, and Tata Consultancy Services.',
    campusFacilities:
      '400-acre lush campus at the foothills of the Western Ghats near Ettimadai Railway Station featuring Central Library, Cyber Security labs, Olympic swimming pool, and Amrita Auditorium.',
    contactInfo: {
      email: 'admissions@amrita.edu',
      phone: '+91-422-268-5000',
      address: 'Amritanagar, Ettimadai, Coimbatore, Tamil Nadu 641112',
    },
    faqs: [
      {
        category: 'Hostel',
        question: 'What kind of food is served in Amrita Coimbatore hostels?',
        answer:
          'Amrita campus hostels provide hygienic, nutritious pure vegetarian South and North Indian meals across multiple messes.',
      },
      {
        category: 'Transportation',
        question: 'How is Amrita Coimbatore connected by train?',
        answer:
          'Ettimadai Railway Station sits directly beside the campus, and Coimbatore Junction is ~20 km away.',
      },
    ],
  },
  {
    slug: 'iit-kharagpur',
    name: 'IIT Kharagpur',
    shortName: 'IIT KGP',
    location: 'Kharagpur',
    city: 'Kharagpur',
    state: 'West Bengal',
    country: 'India',
    type: 'Institute of National Importance (Public)',
    established: 1951,
    accreditation: 'First IIT of India | Institute of National Importance | Top NIRF Ranked',
    tagline: '2,100-Acre Heritage Campus — India’s Largest and Oldest IIT',
    website: 'https://www.iitkgp.ac.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Verify official JoSAA/IITKGP fee & academic notices at iitkgp.ac.in.',
    courses: [
      'B.Tech & Dual Degree (CSE, ECE, EE, Mechanical, Aerospace, Ocean & Naval Arch, Civil, Mining, Chemical)',
      'B.Arch, B.S. (Economics, Mathematics, Physics, Chemistry)',
      'LL.B (Rajiv Gandhi School of IP Law), MBBS (BC Roy Tech Hospital)',
      'M.Tech, MBA (VGSOM), Ph.D.',
    ],
    admissionProcess:
      'B.Tech / B.Arch / B.S. admissions strictly via JEE Advanced + JoSAA counselling (with AAT for B.Arch).',
    eligibility:
      '10+2 with PCM meeting JoSAA 75% (65% SC/ST) or top 20 percentile criterion + JEE Advanced rank.',
    feeStructure:
      'Sample/Reference Range: B.Tech tuition ~₹2.0L/year (with full/2-3rd income & category waivers); Hostel & mess ~₹35,000–₹45,000/semester.',
    scholarships:
      'MCM Scholarship, Institute Free Studentship, Inspire Fellowship, and extensive Alumni Endowed Scholarships.',
    hostelFacilities:
      'Over 20 iconic Halls of Residence (Nehru, Patel, Azad, Radhakrishnan, Lal Bahadur Shastri, Sarojini Naidu/Indira Gandhi, Mother Teresa, etc.) with cycle culture.',
    placementInfo:
      'Major Phase-1 & Phase-2 placements across Software, Quant, Core Engineering, Consulting, and R&D (Google, Microsoft, Apple, Jane Street, Goldman Sachs, Tata Steel).',
    campusFacilities:
      'Massive 2,100-acre self-contained township with Main Building, Central Library, Tagore Open Air Theatre, Nehru Museum of Science & Technology, Gymkhana, and Tata Sports Complex.',
    contactInfo: {
      email: 'registrar@adm.iitkgp.ac.in',
      phone: '+91-3222-255-221',
      address: 'IIT Kharagpur, Kharagpur, West Bengal 721302',
    },
    faqs: [
      {
        category: 'Campus facilities',
        question: 'How do students commute inside the 2,100-acre IIT Kharagpur campus?',
        answer:
          'Bicycles are the primary mode of student transport across the Halls of Residence, Nalanda Classroom Complex, and Main Building, alongside electric e-rickshaws.',
      },
      {
        category: 'Admissions',
        question: 'Does IIT Kharagpur offer a B.Arch program?',
        answer:
          'Yes, IIT Kharagpur offers a 5-year B.Arch program requiring JEE Advanced qualification plus clearing the Architecture Aptitude Test (AAT).',
      },
    ],
  },
  {
    slug: 'nitk-surathkal',
    name: 'NITK Surathkal',
    shortName: 'NITK',
    location: 'Srinivasnagar, Surathkal, Mangaluru',
    city: 'Mangaluru',
    state: 'Karnataka',
    country: 'India',
    type: 'Institute of National Importance (Public NIT)',
    established: 1960,
    accreditation: 'Institute of National Importance | Top NIRF Engineering Ranked',
    tagline: 'Premier Coastal NIT with Private Arabian Sea Beach & Lighthouse',
    website: 'https://www.nitk.ac.in',
    dataDisclaimer:
      'Reference & sample overview for UniBuddy demo. Confirm JoSAA/CSAB and NITK notices at nitk.ac.in.',
    courses: [
      'B.Tech (CSE, IT, AI, ECE, EEE, Mechanical, Chemical, Civil, Mining, Metallurgy)',
      'M.Tech, MBA, MCA, M.Sc, Ph.D.',
    ],
    admissionProcess:
      'B.Tech admissions via JEE Main rank and JoSAA / CSAB counselling (50% Karnataka Home State + 50% Other State quotas).',
    eligibility:
      '10+2 with PCM meeting JoSAA criteria + valid JEE Main rank.',
    feeStructure:
      'Sample/Reference Range: B.Tech tuition ~₹1.25L/year (with standard Central Govt category/income waivers); Hostel & mess ~₹35,000–₹45,000/semester.',
    scholarships:
      'Central income-based tuition fee waivers (100% under ₹1L, 2/3rd under ₹5L), SC/ST/PwD waivers, and NSP/alumni awards.',
    hostelFacilities:
      'Residential hostels split across Western (beachside) and Eastern zones (Mega Towers, Kailash, Sahyadri, Karavali, etc.) with cooperative messes and Wi-Fi.',
    placementInfo:
      'Strong placement track record in software, semiconductors, and core engineering (Microsoft, Google, Amazon, Qualcomm, Texas Instruments, Goldman Sachs).',
    campusFacilities:
      '295-acre coastal campus bisected by NH-66 with a private Arabian Sea beach & lighthouse, Central Library, Lecture Hall Complex, Sports Complex, and swimming pool.',
    contactInfo: {
      email: 'registrar@nitk.ac.in',
      phone: '+91-824-247-4000',
      address: 'NH 66, Srinivasnagar, Surathkal, Mangaluru, Karnataka 575025',
    },
    faqs: [
      {
        category: 'Campus facilities',
        question: 'Does NITK Surathkal really have its own beach?',
        answer:
          'Yes! NITK Surathkal is famous for its private stretch of Arabian Sea beach and lighthouse on the western side of campus, connected by an underpass/overbridge across NH-66.',
      },
      {
        category: 'Admissions',
        question: 'What is the Home State quota at NITK Surathkal?',
        answer:
          '50% of B.Tech seats are reserved for Karnataka Home State students and 50% for Other State candidates through JoSAA.',
      },
    ],
  },
];
