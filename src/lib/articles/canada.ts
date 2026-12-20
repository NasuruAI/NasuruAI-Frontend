import type { Article, Source } from "./types";

const IRCC = "Immigration, Refugees and Citizenship Canada";
const ESDC = "Employment and Social Development Canada";
const BASE = "https://www.canada.ca/en/immigration-refugees-citizenship/services";
const EE = `${BASE}/immigrate-canada/express-entry`;

const src = (name: string, path: string, publisher = IRCC): Source => ({
  name,
  publisher,
  url: path.startsWith("http") ? path : `${BASE}${path}`,
});

const FEES = src("Fee list", "https://ircc.canada.ca/english/information/fees/fees.asp");
const EE_OVERVIEW = src("Express Entry", `${EE}.html`);
const EE_APPLY = src(
  "Express Entry: apply for permanent residence",
  `${EE}/apply-permanent-residence.html`,
);
const LANGUAGE = src("Express Entry: language test results", `${EE}/documents/language-test.html`);
const ECA = src(
  "Express Entry: Educational Credential Assessment",
  `${EE}/documents/education-assessed.html`,
);
const FUNDS = src("Express Entry: proof of funds", `${EE}/documents/proof-funds.html`);
const POLICE = src(
  "Express Entry: police certificates",
  `${EE}/documents/police-certificates.html`,
);
const CRS = src("Comprehensive Ranking System criteria", `${EE}/check-score/crs-criteria.html`);
const CATEGORIES = src(
  "Express Entry: category-based selection",
  `${EE}/rounds-invitations/category-based-selection.html`,
);
const ROUNDS = src("Express Entry: rounds of invitations", `${EE}/rounds-invitations.html`);

const CRS_CTA = {
  title: "Estimate your Express Entry score",
  text: "Our free CRS calculator estimates your score from your age, education, language and work, and shows which factors would raise it most.",
  label: "Estimate your CRS score",
  href: "/ai/tools/crs",
};

/** Fees shared by every economic permanent residence application. */
const PR_COSTS = [
  {
    item: "Permanent residence application, principal applicant",
    amount: "CAD 1,590",
    note: "Includes the CAD 600 right of permanent residence fee",
  },
  {
    item: "Spouse or partner",
    amount: "CAD 1,590",
    note: "Includes the right of permanent residence fee",
  },
  { item: "Each dependent child", amount: "CAD 270" },
  {
    item: "Biometrics",
    amount: "CAD 85 per person",
    note: "CAD 170 maximum for a family applying together",
  },
];

const PUBLISHED = "2026-12-20";

export const CANADA_ARTICLES: Article[] = [
  {
    slug: "canada-express-entry-from-nigeria",
    route: "ca-express-entry",
    country: "CA",
    countryName: "Canada",
    title: "Canada Express Entry from Nigeria: step-by-step guide",
    description:
      "How Canada's Express Entry works from Nigeria: language tests, ECA, proof of funds, the CRS score out of 1,270, invitations, and the 60 days to apply.",
    excerpt:
      "The main road to Canadian permanent residence. Tests, ECA, proof of funds, your CRS score, invitation rounds, and the 60 days after you're invited.",
    keywords: [
      "Canada Express Entry Nigeria",
      "Express Entry requirements",
      "CRS score",
      "Express Entry proof of funds",
      "invitation to apply Canada",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: true,
    intro: [
      "Express Entry is the online system Canada uses to manage applications for permanent residence under three programs: the Federal Skilled Worker Program, the Canadian Experience Class and the Federal Skilled Trades Program. Most provinces also pick nominees from it.",
      "You don't apply directly. You create a profile, get a Comprehensive Ranking System (CRS) score, and wait in a pool. Canada invites the highest-ranked candidates in regular rounds. Only then do you submit a full application.",
    ],
    glance: [
      {
        label: "Programs",
        value: "Federal Skilled Worker, Canadian Experience Class, Federal Skilled Trades",
      },
      { label: "Score", value: "CRS, out of 1,270" },
      { label: "After an invitation", value: "60 days to submit your application" },
      {
        label: "Government fees",
        value: "CAD 1,590 per adult, CAD 270 per child, plus biometrics",
      },
      { label: "Result", value: "Permanent residence" },
    ],
    steps: [
      {
        title: "Check which program you qualify for",
        text: "From Nigeria, most people apply as [federal skilled workers](/ai/articles/canada-federal-skilled-worker-program) (at least 1 year of skilled work in the last 10 years). Skilled trades workers can use the [Federal Skilled Trades Program](/ai/articles/canada-federal-skilled-trades-program). The [Canadian Experience Class](/ai/articles/canada-experience-class-guide) is for people who already have work experience in Canada. IRCC's [eligibility page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility.html) lets you check.",
      },
      {
        title: "Take an approved language test",
        text: "For English, take IELTS General Training, CELPIP-General or PTE Core. For French, take TEF Canada or TCF Canada. See IRCC's [list of approved language tests](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html). Results must be less than 2 years old when you create your profile and when you apply.",
      },
      {
        title: "Get your Educational Credential Assessment",
        text: "If you studied outside Canada, have your degree or diploma assessed by a [designated organization](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/education-assessed.html), such as World Education Services (WES), the International Credential Assessment Service of Canada, IQAS, the University of Toronto's Comparative Education Service or BCIT's ICES. The ECA must be less than 5 years old.",
      },
      {
        title: "Put your proof of funds in place",
        text: "Federal skilled worker and skilled trades candidates must show [settlement funds for their family size](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html), for example CAD 15,263 for one person. You don't need it under the Canadian Experience Class, or if you're authorized to work in Canada and have a valid job offer.",
      },
      {
        title: "Create your Express Entry profile",
        text: "[Create your profile online](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/create-profile.html) through your [IRCC secure account](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html). If you're eligible for a program, you join the pool with a CRS score out of 1,270, built from your age, education, language, work experience and other factors.",
      },
      {
        title: "Wait for a round of invitations",
        text: "Canada holds general rounds, program-specific rounds and [category-based rounds](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html), with each round's cut-off published on the [rounds of invitations page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html). The current categories include French-language proficiency, healthcare and social services, STEM, trades, education and transport occupations. A [provincial nomination](/ai/articles/canada-provincial-nominee-program) adds 600 points.",
      },
      {
        title: "Apply within 60 days of your invitation",
        text: "Your invitation to apply is valid for 60 days only. [Submit your application](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/apply-permanent-residence.html), upload your documents, including [police certificates](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/police-certificates.html) and proof of funds, and [pay the fees](https://ircc.canada.ca/english/information/fees/fees.asp).",
      },
      {
        title: "Medical exam, biometrics and decision",
        text: "Every family member needs an [immigration medical exam](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/medical-police/medical-exams/requirements-permanent-residents.html) from a [panel physician](https://secure.cic.gc.ca/pp-md/pp-list.aspx) (there are approved doctors in Nigeria), even those not coming with you. [Give your fingerprints and photo](https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics/how-to-give-biometrics.html) when asked, then wait for a decision. If you're approved, you'll be told how to confirm your permanent residence.",
      },
    ],
    documents: [
      "A valid passport for every family member",
      "Language test results, less than 2 years old",
      "Your ECA report, less than 5 years old",
      "Reference letters proving your work experience",
      "Proof of funds (bank statements), unless you're exempt",
      "Police certificates for every country you lived in for 6 months or more in the last 10 years (everyone 18 or older)",
      "Immigration medical exam results",
      "A provincial nomination certificate or job offer, if you have one",
    ],
    costs: [
      ...PR_COSTS,
      { item: "Proof of funds, 1 person", amount: "CAD 15,263" },
      { item: "Proof of funds, family of 4", amount: "CAD 28,362" },
    ],
    costNote:
      "Fees from IRCC's fee list (updated December 2026). Proof-of-funds amounts updated July 7, 2025; these are savings you keep, not fees.",
    sections: [
      {
        heading: "How the CRS score works",
        paragraphs: [
          "Your [score](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html) combines core factors (age, education, official languages and, since November 3, 2026, a labour market integration factor that counts Canadian work experience or a high-wage job offer), your spouse's factors, skill transferability, and additional points.",
        ],
        points: [
          "A provincial or territorial nomination: 600 points",
          "Strong French (NCLC 7 or higher) with English at CLB 5 or higher: 50 points",
          "Post-secondary study in Canada: 15 or 30 points",
          "A brother or sister in Canada: 15 points",
        ],
      },
      {
        heading: "Beware of 'guaranteed' Express Entry offers",
        paragraphs: [
          "Express Entry profiles are free to create, and nobody can guarantee you an invitation. Never pay an agent for a job offer or a provincial nomination.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much money do I need for Express Entry from Nigeria?",
        answer:
          "As a federal skilled worker, you need proof of funds (CAD 15,263 for one person, more for a family) plus government fees of CAD 1,590 per adult and CAD 270 per child, biometrics, tests and your ECA.",
      },
      {
        question: "What CRS score do I need?",
        answer:
          "There's no fixed pass mark. Each round has its own cut-off, published on IRCC's [rounds of invitations page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations.html), and it varies by round type. Estimate yours with [our CRS calculator](/ai/tools/crs) or [IRCC's tool](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score.html).",
      },
      {
        question: "Which English test is accepted for Express Entry?",
        answer:
          "IELTS General Training, CELPIP-General or PTE Core. IELTS Academic and IELTS One Skill Retake aren't accepted.",
      },
      {
        question: "How long do I have after an invitation to apply?",
        answer:
          "60 days. If you miss it, the invitation expires and you have to wait for another one.",
      },
    ],
    sources: [EE_OVERVIEW, EE_APPLY, LANGUAGE, ECA, FUNDS, POLICE, CRS, CATEGORIES, ROUNDS, FEES],
    related: [
      "canada-federal-skilled-worker-program",
      "canada-provincial-nominee-program",
      "canada-experience-class-guide",
    ],
    cta: CRS_CTA,
  },
  {
    slug: "canada-federal-skilled-worker-program",
    route: "ca-fsw",
    country: "CA",
    countryName: "Canada",
    title: "Federal Skilled Worker Program: Canada requirements",
    description:
      "Canada's Federal Skilled Worker Program from Nigeria: 1 year of skilled work, CLB 7, an ECA, the 67-point grid, proof of funds, and how to apply.",
    excerpt:
      "The Express Entry program most Nigerians use. The work, language and education rules, the 67-point grid, and proof of funds.",
    keywords: [
      "Federal Skilled Worker Program",
      "FSW 67 points",
      "Canada skilled worker Nigeria",
      "CLB 7 requirement",
      "FSWP eligibility",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "The Federal Skilled Worker Program (FSW) is for skilled workers with experience abroad who want to become permanent residents of Canada. You don't need a job offer or any Canadian experience, which is why it's the main Express Entry program for people applying from Nigeria.",
      "To enter the pool you must meet the minimum requirements and score at least 67 out of 100 on the program's selection grid. Your CRS score then decides whether you're invited.",
    ],
    glance: [
      {
        label: "Work experience",
        value: "1 year continuous (1,560 hours) in TEER 0, 1, 2 or 3, in the last 10 years",
      },
      { label: "Language", value: "CLB 7 in all four abilities" },
      { label: "Education", value: "A completed credential plus an ECA" },
      { label: "Selection grid", value: "67 out of 100 to qualify" },
      { label: "Proof of funds", value: "Required (CAD 15,263 for one person)" },
    ],
    steps: [
      {
        title: "Confirm your work experience",
        text: "You need at least 1 year of continuous paid work, or 1,560 hours in total (30 hours a week), in one occupation in TEER category 0, 1, 2 or 3, within the last 10 years. See the [program's full requirements](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html).",
      },
      {
        title: "Reach CLB 7 in your first official language",
        text: "Score at least CLB 7 in speaking, listening, reading and writing on an [approved test](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html) (IELTS General Training, CELPIP-General, PTE Core, TEF Canada or TCF Canada).",
      },
      {
        title: "Get your education assessed",
        text: "Foreign education needs a completed credential and an [Educational Credential Assessment from a designated organization](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/education-assessed.html).",
      },
      {
        title: "Score at least 67 on the selection grid",
        text: "The grid scores six factors out of 100:",
        points: [
          "First official language: up to 24 (second language: up to 4)",
          "Education: up to 25",
          "Skilled work experience: up to 15 (1 year = 9, 6 or more years = 15)",
          "Age: up to 12 (18 to 35 = 12, falling to 0 at 47)",
          "Arranged employment in Canada: 10",
          "Adaptability: up to 10",
        ],
      },
      {
        title: "Show proof of funds",
        text: "Show [settlement funds for your family size](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html), unless you're authorized to work in Canada and have a valid job offer. You must also plan to live outside Quebec.",
      },
      {
        title: "Create your Express Entry profile and wait for an invitation",
        text: "If you meet the requirements, [create your profile](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/create-profile.html) to enter the [Express Entry](/ai/articles/canada-express-entry-from-nigeria) pool. If you're invited, you have 60 days to [submit your full application](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/apply-permanent-residence.html).",
      },
    ],
    documents: [
      "Passport",
      "Language test results (less than 2 years old)",
      "ECA report (less than 5 years old)",
      "Employer reference letters showing duties, hours and pay",
      "Bank statements for proof of funds",
      "Police certificates and medical exam (after you're invited)",
    ],
    costs: [...PR_COSTS, { item: "Proof of funds, 1 person", amount: "CAD 15,263" }],
    costNote: "Fees from IRCC's fee list (updated December 2026).",
    sections: [],
    faqs: [
      {
        question: "Do I need a job offer for the Federal Skilled Worker Program?",
        answer:
          "No. A job offer earns points on the selection grid but isn't required. Without one, you must show proof of funds.",
      },
      {
        question: "What is the 67-point rule?",
        answer:
          "It's the pass mark on the program's selection grid, which scores language, education, experience, age, arranged employment and adaptability out of 100.",
      },
      {
        question: "Does my work experience have to be recent?",
        answer:
          "Yes. You need at least 1 year (1,560 hours) of skilled work within the last 10 years.",
      },
    ],
    sources: [
      src("Federal Skilled Worker Program", `${EE}/who-can-apply/federal-skilled-workers.html`),
      LANGUAGE,
      ECA,
      FUNDS,
      EE_APPLY,
      FEES,
    ],
    related: [
      "canada-express-entry-from-nigeria",
      "canada-provincial-nominee-program",
      "canada-federal-skilled-trades-program",
    ],
    cta: CRS_CTA,
  },
  {
    slug: "canada-experience-class-guide",
    route: "ca-cec",
    country: "CA",
    countryName: "Canada",
    title: "Canadian Experience Class: requirements and steps",
    description:
      "The Canadian Experience Class: 1 year of skilled work in Canada, CLB 7 or 5, no education rule and no proof of funds. Who qualifies and how to apply.",
    excerpt:
      "For people already working in Canada. One year of skilled Canadian experience, the language levels, and why there's no proof of funds.",
    keywords: [
      "Canadian Experience Class",
      "CEC requirements",
      "Express Entry CEC",
      "PGWP to permanent residence",
      "Canada work experience PR",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "The Canadian Experience Class (CEC) is the Express Entry program for skilled workers who already have experience in Canada. It's the usual next step for international graduates working on a Post-Graduation Work Permit.",
      "It has no education requirement and no proof of funds, so the work experience is what counts.",
    ],
    glance: [
      {
        label: "Work experience",
        value: "1 year (1,560 hours) of skilled work in Canada, in the last 3 years",
      },
      { label: "Language", value: "CLB 7 for TEER 0 or 1 jobs; CLB 5 for TEER 2 or 3" },
      { label: "Education", value: "No requirement" },
      { label: "Proof of funds", value: "Not required" },
      { label: "Where you'll live", value: "Anywhere outside Quebec" },
    ],
    steps: [
      {
        title: "Build 1 year of skilled Canadian experience",
        text: "Work at least 1 year, or 1,560 hours in total (30 hours a week), in Canada in TEER category 0, 1, 2 or 3, in the 3 years before you apply. The work must be paid and done while you were authorized to work under temporary resident status. See the [program's full requirements](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/canadian-experience-class.html).",
      },
      {
        title: "Take an approved language test",
        text: "You need CLB 7 in all four abilities if your job is TEER 0 or 1, or CLB 5 if it's TEER 2 or 3, on an [approved test](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html).",
      },
      {
        title: "Create your Express Entry profile",
        text: "[Create your profile](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/create-profile.html) and join the pool. Canada holds rounds for the Canadian Experience Class specifically as well as general rounds.",
      },
      {
        title: "Apply within 60 days of an invitation",
        text: "[Submit your application](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/apply-permanent-residence.html) with [police certificates](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/police-certificates.html), your medical exam and work references, and [pay the fees](https://ircc.canada.ca/english/information/fees/fees.asp).",
      },
    ],
    documents: [
      "Passport and your current work permit",
      "Language test results (less than 2 years old)",
      "Employer reference letters for your Canadian work",
      "Police certificates and medical exam (after you're invited)",
    ],
    costs: PR_COSTS,
    costNote: "Fees from IRCC's fee list (updated December 2026).",
    sections: [
      {
        heading: "The study-to-residence path",
        paragraphs: [
          "Many people reach the Canadian Experience Class by [studying in Canada](/ai/articles/canada-study-permit-from-nigeria), getting a [Post-Graduation Work Permit](/ai/articles/canada-pgwp-guide), and working a year in a skilled job. Canadian study also adds CRS points.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do I need proof of funds for the Canadian Experience Class?",
        answer: "No. Proof of funds isn't required for the Canadian Experience Class.",
      },
      {
        question: "Is there an education requirement?",
        answer: "No, although education still adds points to your CRS score.",
      },
      {
        question: "Does work outside Canada count?",
        answer:
          "No. The qualifying year must be in Canada, while you were authorized to work under temporary resident status.",
      },
    ],
    sources: [
      src("Canadian Experience Class", `${EE}/who-can-apply/canadian-experience-class.html`),
      LANGUAGE,
      FUNDS,
      EE_APPLY,
      FEES,
    ],
    related: [
      "canada-pgwp-guide",
      "canada-study-permit-from-nigeria",
      "canada-express-entry-from-nigeria",
    ],
    cta: CRS_CTA,
  },
  {
    slug: "canada-federal-skilled-trades-program",
    route: "ca-fst",
    country: "CA",
    countryName: "Canada",
    title: "Federal Skilled Trades Program: Canada guide",
    description:
      "Canada's Federal Skilled Trades Program: 2 years of trade experience, a job offer or certificate of qualification, CLB 5 and 4, and the steps to apply.",
    excerpt:
      "For electricians, welders, plumbers, chefs and other trades. Experience, the job offer or certificate rule, and the language levels.",
    keywords: [
      "Federal Skilled Trades Program",
      "Canada skilled trades visa",
      "certificate of qualification Canada",
      "FSTP requirements",
      "trades Express Entry",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "The Federal Skilled Trades Program (FST) is the Express Entry program for qualified tradespeople, such as people in electrical, industrial, construction, maintenance, equipment operation, agriculture supervision, and cooking and baking trades.",
      "It has lower language requirements than the skilled worker program, but you need a Canadian job offer or a Canadian certificate of qualification.",
    ],
    glance: [
      {
        label: "Work experience",
        value: "2 years (3,120 hours) in a skilled trade, in the last 5 years",
      },
      {
        label: "Job offer or certificate",
        value: "A 1-year full-time job offer, or a Canadian certificate of qualification",
      },
      { label: "Language", value: "CLB 5 speaking and listening; CLB 4 reading and writing" },
      { label: "Education", value: "No requirement" },
    ],
    steps: [
      {
        title: "Check that your trade is eligible",
        text: "Your trade must be in one of the [eligible National Occupational Classification groups](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-trades.html), which cover technical, construction, maintenance, equipment, natural resources, processing and manufacturing supervisor trades, plus chefs, cooks and butchers.",
      },
      {
        title: "Confirm 2 years of experience",
        text: "You need at least 2 years of full-time work (or 3,120 hours) in your trade within the 5 years before you apply. Student work doesn't count.",
      },
      {
        title: "Get a job offer or a certificate of qualification",
        text: "You need either a valid full-time job offer for at least 1 year (search the government's [Job Bank](https://www.jobbank.gc.ca/)), or a certificate of qualification in your trade from a Canadian provincial, territorial or federal authority.",
      },
      {
        title: "Pass a language test",
        text: "Score at least CLB 5 for speaking and listening and CLB 4 for reading and writing on an [approved test](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html).",
      },
      {
        title: "Enter Express Entry and apply when invited",
        text: "[Create your profile](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/create-profile.html). Canada holds [trade-focused category rounds](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html). Once invited, you have 60 days to [apply](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/apply-permanent-residence.html).",
      },
    ],
    documents: [
      "Passport",
      "Language test results",
      "Reference letters proving your trade experience",
      "Your job offer or certificate of qualification",
      "Proof of funds, unless you're exempt",
      "Police certificates and medical exam (after you're invited)",
    ],
    costs: [
      ...PR_COSTS,
      {
        item: "Proof of funds, 1 person",
        amount: "CAD 15,263",
        note: "Not needed if authorized to work in Canada with a valid job offer",
      },
    ],
    costNote: "Fees from IRCC's fee list (updated December 2026).",
    sections: [],
    faqs: [
      {
        question: "Can I apply for the Federal Skilled Trades Program without a job offer?",
        answer:
          "Only if you have a certificate of qualification in your trade from a Canadian provincial, territorial or federal authority.",
      },
      {
        question: "What English level do I need?",
        answer: "CLB 5 for speaking and listening and CLB 4 for reading and writing.",
      },
      {
        question: "How much trade experience do I need?",
        answer:
          "At least 2 years of full-time work (or 3,120 hours) in your skilled trade within the 5 years before you apply.",
      },
    ],
    sources: [
      src("Federal Skilled Trades Program", `${EE}/who-can-apply/federal-skilled-trades.html`),
      LANGUAGE,
      FUNDS,
      CATEGORIES,
      FEES,
    ],
    related: [
      "canada-express-entry-from-nigeria",
      "canada-federal-skilled-worker-program",
      "canada-work-permit-lmia",
    ],
    cta: CRS_CTA,
  },
  {
    slug: "canada-provincial-nominee-program",
    route: "ca-pnp",
    country: "CA",
    countryName: "Canada",
    title: "Canada Provincial Nominee Program (PNP) explained",
    description:
      "How Canada's Provincial Nominee Program works: Express Entry and non-Express Entry streams, the 600 CRS points a nomination adds, and the steps.",
    excerpt:
      "Provinces choose their own immigrants. How nominations work, the 600-point boost in Express Entry, and the two ways to apply.",
    keywords: [
      "Provincial Nominee Program",
      "PNP Canada Nigeria",
      "provincial nomination 600 points",
      "Express Entry PNP",
      "Canada PNP streams",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "Through the Provincial Nominee Program (PNP), provinces and territories nominate people who have the skills, education and work experience they need and who want to live there. Each province sets its own streams, requirements and number of nominations.",
      "A nomination is one of the strongest moves in Canadian immigration: in Express Entry, it adds 600 points to your CRS score.",
    ],
    glance: [
      { label: "Who runs it", value: "Each province and territory (except Quebec and Nunavut)" },
      { label: "Express Entry boost", value: "600 CRS points" },
      { label: "Two routes", value: "Express Entry-linked streams and non-Express Entry streams" },
      { label: "Result", value: "Permanent residence, to live in the nominating province" },
    ],
    steps: [
      {
        title: "Choose a province and check its streams",
        text: "Each province publishes its own streams, often for specific occupations, graduates, or people with a job offer there. IRCC's [Provincial Nominee Program page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/provincial-nominees.html) links to every province's official immigration site.",
      },
      {
        title: "Apply to the province",
        text: "Apply through the province's own process. Some streams require an [Express Entry profile](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/create-profile.html) first; others don't.",
      },
      {
        title: "Express Entry route: accept the nomination in your profile",
        text: "If you're nominated through an Express Entry-linked stream, accept it in your profile and you get [600 extra points](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html), which places you near the top of the pool.",
      },
      {
        title: "Non-Express Entry route: apply to IRCC directly",
        text: "If you qualify for the province's stream but not for a federal Express Entry program, you apply for permanent residence directly with your nomination certificate, through your [IRCC secure account](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html).",
      },
      {
        title: "Medical exam, police certificates and decision",
        text: "As with every permanent residence application, you'll need a [medical exam](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/medical-police/medical-exams/requirements-permanent-residents.html) from a [panel physician](https://secure.cic.gc.ca/pp-md/pp-list.aspx), police certificates and [biometrics](https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics/how-to-give-biometrics.html).",
      },
    ],
    documents: [
      "Your provincial nomination certificate",
      "Passport",
      "Language test results and ECA, as the stream requires",
      "Proof of work experience and any job offer",
      "Police certificates and medical exam",
    ],
    costs: [...PR_COSTS, { item: "Provincial application fee", amount: "Set by each province" }],
    costNote: "Federal fees from IRCC's fee list (updated December 2026).",
    sections: [
      {
        heading: "What about Quebec?",
        paragraphs: [
          "Quebec doesn't use the PNP. It selects skilled workers through [its own program](/ai/articles/quebec-skilled-worker-program-pstq) and issues a Quebec Selection Certificate before you apply for federal permanent residence.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many points does a provincial nomination give in Express Entry?",
        answer: "600 additional CRS points.",
      },
      {
        question: "Do all provinces have a PNP?",
        answer: "No. Quebec and Nunavut don't have Provincial Nominee Programs.",
      },
      {
        question: "Can I apply for a PNP without Express Entry?",
        answer:
          "Yes. Non-Express Entry streams let you apply for permanent residence directly after the province nominates you.",
      },
    ],
    sources: [
      src("Provincial Nominee Program", "/immigrate-canada/provincial-nominees.html"),
      CRS,
      EE_OVERVIEW,
      FEES,
    ],
    related: [
      "canada-express-entry-from-nigeria",
      "quebec-skilled-worker-program-pstq",
      "canada-atlantic-immigration-program",
    ],
    cta: CRS_CTA,
  },
  {
    slug: "canada-study-permit-from-nigeria",
    route: "ca-study-permit",
    country: "CA",
    countryName: "Canada",
    title: "Canada study permit from Nigeria: the full process",
    description:
      "Apply for a Canadian study permit from Nigeria: letter of acceptance, provincial attestation letter, CAD 23,448 living costs, biometrics and fees.",
    excerpt:
      "From your letter of acceptance to your permit. The provincial attestation letter, the money you must show, and working while you study.",
    keywords: [
      "Canada study permit Nigeria",
      "provincial attestation letter",
      "Canada student visa proof of funds",
      "DLI letter of acceptance",
      "study in Canada from Nigeria",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "A study permit lets you study at a designated learning institution (DLI) in Canada. You must apply for it, online, before you travel.",
      "Most students also need a provincial or territorial attestation letter (PAL/TAL), which is how Canada applies its cap on study permits.",
    ],
    glance: [
      {
        label: "Key documents",
        value: "Letter of acceptance from a DLI, plus a PAL/TAL in most cases",
      },
      {
        label: "Living costs to show",
        value: "CAD 23,448 a year for one person (outside Quebec), plus tuition and travel",
      },
      { label: "Fee", value: "CAD 150, plus CAD 85 biometrics" },
      {
        label: "Work while studying",
        value: "Up to 24 hours a week in term; unlimited in scheduled breaks",
      },
    ],
    steps: [
      {
        title: "Get a letter of acceptance from a DLI",
        text: "Apply to a school on the [designated learning institutions list](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html). Your school must validate your letter of acceptance.",
      },
      {
        title: "Get your provincial attestation letter",
        text: "The province or territory where you'll study issues the [PAL/TAL](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/provincial-attestation-letter.html) through your school, usually after you accept the offer and pay some or all of your tuition. Master's and doctoral students at public DLIs starting from January 1, 2026 are exempt. In Quebec, you need a Quebec Acceptance Certificate (CAQ) instead.",
      },
      {
        title: "Prepare your proof of funds",
        text: "Show you can pay your first year's tuition, travel to and from Canada, and [living costs](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents/financial-support.html) without working. For applications from September 1, 2026, living costs for one person outside Quebec are CAD 23,448 a year, and more for each family member.",
      },
      {
        title: "Apply online",
        text: "Study permit applications must be made [online](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/apply.html), from outside or inside Canada, through your [IRCC secure account](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html). Pay the CAD 150 fee and the biometrics fee when you submit.",
      },
      {
        title: "Give biometrics and do a medical exam if asked",
        text: "If you're 14 to 79, you'll usually need to [give fingerprints and a photo](https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics/how-to-give-biometrics.html) within 30 days of the instruction letter. Staying more than 6 months can trigger a medical exam with a [panel physician](https://secure.cic.gc.ca/pp-md/pp-list.aspx).",
      },
      {
        title: "Travel and keep your permit valid",
        text: "Once approved, follow IRCC's instructions for travelling to Canada. While studying, stay enrolled and make progress in your program; authorized leaves are limited to 150 days.",
      },
    ],
    documents: [
      "A valid passport and 2 recent passport photos",
      "Letter of acceptance from a DLI",
      "Provincial or territorial attestation letter (or Quebec CAQ), unless exempt",
      "Proof of funds for tuition, living costs and travel",
      "A letter of explanation (recommended)",
      "Medical exam results, if required",
    ],
    costs: [
      { item: "Study permit", amount: "CAD 150" },
      {
        item: "Biometrics",
        amount: "CAD 85",
        note: "CAD 170 maximum for a family applying together",
      },
      {
        item: "Living costs to show, 1 person",
        amount: "CAD 23,448 a year",
        note: "Outside Quebec, applications from September 1, 2026",
      },
      { item: "Living costs to show, 2 people", amount: "CAD 29,192 a year" },
      { item: "First year's tuition and travel", amount: "As charged" },
    ],
    costNote: "Figures from IRCC at the time of writing.",
    sections: [
      {
        heading: "Can my spouse come with me?",
        paragraphs: [
          "Since January 21, 2025, a spouse or partner can get an [open work permit](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/help-your-spouse-common-law-partner-work-canada.html) only if you study a master's program of 16 months or longer, a doctorate, certain professional degrees (such as medicine, law, nursing, education or engineering), or another eligible program. Other spouses may qualify for a different type of permit.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much money do I need for a Canadian study permit?",
        answer:
          "Your first year's tuition, travel costs, and CAD 23,448 a year in living costs for one person outside Quebec (for applications from September 1, 2026).",
      },
      {
        question: "What is a provincial attestation letter?",
        answer:
          "A letter from the province or territory where you'll study, issued through your school, confirming you have a place under the study permit cap. Most applicants need one.",
      },
      {
        question: "Can I work while studying in Canada?",
        answer:
          "Usually yes: up to 24 hours a week off campus during regular terms, and unlimited hours during scheduled breaks, if you meet the [conditions](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/work-off-campus.html).",
      },
    ],
    sources: [
      src("Study permit", "/study-canada/study-permit.html"),
      src("Study permit: who can apply", "/study-canada/study-permit/eligibility.html"),
      src("Study permit: get the right documents", "/study-canada/study-permit/get-documents.html"),
      src(
        "Provincial attestation letter",
        "/study-canada/study-permit/get-documents/provincial-attestation-letter.html",
      ),
      src(
        "Proof of financial support",
        "/study-canada/study-permit/get-documents/financial-support.html",
      ),
      src("Study permit: how to apply", "/study-canada/study-permit/apply.html"),
      src("Work off campus", "/study-canada/work/work-off-campus.html"),
      src(
        "Help your spouse work in Canada",
        "/study-canada/work/help-your-spouse-common-law-partner-work-canada.html",
      ),
      FEES,
    ],
    related: ["canada-pgwp-guide", "canada-experience-class-guide", "uk-student-visa-from-nigeria"],
  },
  {
    slug: "canada-pgwp-guide",
    route: "ca-pgwp",
    country: "CA",
    countryName: "Canada",
    title: "Post-Graduation Work Permit (PGWP): Canada guide",
    description:
      "Canada's Post-Graduation Work Permit: who qualifies, the 180 days to apply, CLB 7 or 5 language rules, field of study, how long it lasts, and the fee.",
    excerpt:
      "Work in Canada after you graduate. Eligibility, the 180-day deadline, the new language and field-of-study rules, and how long you get.",
    keywords: [
      "Post-Graduation Work Permit",
      "PGWP eligibility",
      "PGWP language requirement",
      "PGWP field of study",
      "work in Canada after graduation",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "The Post-Graduation Work Permit (PGWP) is an open work permit for graduates of eligible Canadian programs. It lets you work for almost any employer and build the Canadian experience that leads to permanent residence.",
      "Since November 1, 2024, most applicants must also meet a language requirement, and graduates of non-degree programs a field-of-study requirement.",
    ],
    glance: [
      { label: "Who it's for", value: "Graduates of PGWP-eligible programs of at least 8 months" },
      { label: "Apply", value: "Within 180 days of confirmation that you completed your program" },
      { label: "Language", value: "CLB 7 for university graduates; CLB 5 for college graduates" },
      { label: "Length", value: "Up to 3 years, depending on your program" },
      { label: "Fee", value: "CAD 255" },
    ],
    steps: [
      {
        title: "Finish an eligible program",
        text: "Complete a program of at least 8 months at a PGWP-eligible [designated learning institution](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html), studying full-time in each semester (part-time is allowed in your final semester).",
      },
      {
        title: "Meet the language requirement",
        text: "Bachelor's, master's and doctoral graduates, and other university programs, need CLB 7 (or NCLC 7) in all four abilities. College and other non-university graduates need CLB 5. The [eligibility page](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/eligibility.html) lists the accepted tests.",
      },
      {
        title: "Check the field-of-study rule",
        text: "Bachelor's, master's and doctoral graduates have no field-of-study requirement. For other programs, if you applied for your study permit on or after November 1, 2024, your program must lead to an [occupation in long-term shortage](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/eligibility.html).",
      },
      {
        title: "Apply within 180 days",
        text: "[Apply online](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/apply.html) within 180 days of getting confirmation that you completed your program. Your study permit must have been valid at some point in those 180 days.",
      },
    ],
    documents: [
      "Passport",
      "Your final transcript and a letter confirming you completed your program",
      "Language test results",
      "Your study permit",
    ],
    costs: [
      { item: "Post-Graduation Work Permit", amount: "CAD 255" },
      { item: "Biometrics, if required", amount: "CAD 85" },
    ],
    costNote: "Figures from IRCC at the time of writing.",
    sections: [
      {
        heading: "How long your PGWP lasts",
        paragraphs: [
          "[Programs of 2 years or more](https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/about.html) get a 3-year PGWP. Programs of 8 months to 2 years usually get a permit the same length as the program, except master's programs, which can get 3 years. It can't outlast your passport.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long do I have to apply for a PGWP?",
        answer: "180 days from confirmation that you completed your program.",
      },
      {
        question: "Do I need a language test for the PGWP?",
        answer:
          "Yes, for applications submitted from November 1, 2024: CLB 7 for university graduates and CLB 5 for college graduates.",
      },
      {
        question: "Can online study count?",
        answer:
          "Programs with more than 50% distance learning generally don't qualify, with some exceptions.",
      },
    ],
    sources: [
      src("Post-Graduation Work Permit", "/study-canada/work/after-graduation.html"),
      src("PGWP: about the permit", "/study-canada/work/after-graduation/about.html"),
      src("PGWP: who can apply", "/study-canada/work/after-graduation/eligibility.html"),
    ],
    related: [
      "canada-experience-class-guide",
      "canada-study-permit-from-nigeria",
      "canada-express-entry-from-nigeria",
    ],
  },
  {
    slug: "canada-work-permit-lmia",
    route: "ca-work-permit",
    country: "CA",
    countryName: "Canada",
    title: "Canada work permit with a job offer: LMIA explained",
    description:
      "Get a Canadian employer-specific work permit from Nigeria: the job offer, the LMIA and its CAD 1,000 fee, LMIA-exempt jobs, fees and the steps.",
    excerpt:
      "Working for a Canadian employer. What an LMIA is, who pays for it, LMIA-exempt jobs, and how to apply for the permit.",
    keywords: [
      "Canada work permit Nigeria",
      "LMIA",
      "employer-specific work permit",
      "LMIA exempt",
      "Canada job offer visa",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "An employer-specific work permit lets you work in Canada for one named employer. Most jobs need a Labour Market Impact Assessment (LMIA), which shows that no Canadian or permanent resident is available for the job.",
      "The employer applies for the LMIA. You then apply for the permit with their LMIA letter, or with an LMIA-exempt offer.",
    ],
    glance: [
      { label: "Who it's for", value: "Workers with a Canadian job offer" },
      {
        label: "LMIA",
        value: "Needed for most jobs; the employer applies and pays CAD 1,000 per position",
      },
      { label: "Work permit fee", value: "CAD 155" },
      { label: "Leads to", value: "Canadian experience for the Canadian Experience Class" },
    ],
    steps: [
      {
        title: "Get a genuine job offer",
        text: "Search for jobs on the government's [Job Bank](https://www.jobbank.gc.ca/). The employer must not be on the [list of non-compliant employers](https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/employers-non-compliant.html). Be wary of anyone who asks you to pay for a job or an LMIA.",
      },
      {
        title: "Your employer checks if an LMIA is needed",
        text: "Most jobs need one; IRCC explains [how to find out if an LMIA is needed](https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/hire-temporary-foreign/find-need-labour-market-impact-assessment.html). If the job is LMIA-exempt, the employer includes the LMIA exemption code in the job offer.",
      },
      {
        title: "Your employer applies for the LMIA",
        text: "The employer applies through [ESDC's Temporary Foreign Worker Program](https://www.canada.ca/en/employment-social-development/services/foreign-workers.html) and pays CAD 1,000 per position. The fee isn't refunded if the LMIA is negative or withdrawn. If it's positive, they send you the LMIA letter and Annex A.",
      },
      {
        title: "Apply for your work permit",
        text: "[Apply online](https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/employer-specific.html) with your job offer and LMIA (or exemption code), and pay the CAD 155 fee and [biometrics](https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics/how-to-give-biometrics.html). You may also need a medical exam and police certificate.",
      },
      {
        title: "Work for that employer",
        text: "Your permit names your employer, job and location. Changing employer usually means a new permit.",
      },
    ],
    documents: [
      "Passport",
      "Your job offer letter or contract",
      "The LMIA letter and Annex A, or the LMIA exemption code",
      "Proof of your qualifications and experience",
      "Medical exam and police certificate, if required",
    ],
    costs: [
      { item: "Work permit", amount: "CAD 155" },
      { item: "Biometrics", amount: "CAD 85" },
      { item: "LMIA processing fee (employer)", amount: "CAD 1,000 per position" },
      { item: "Employer compliance fee (employer, where it applies)", amount: "CAD 230" },
    ],
    costNote: "Figures from IRCC's fee list and ESDC at the time of writing.",
    sections: [
      {
        heading: "Low-wage jobs",
        paragraphs: [
          "From November 6, 2026, low-wage LMIAs can support jobs of up to 2 years. LMIAs for low-wage positions aren't processed in metropolitan areas with unemployment of 6% or higher, except in priority sectors and occupations.",
        ],
      },
    ],
    faqs: [
      {
        question: "Who pays for the LMIA?",
        answer: "The employer applies for it and pays the CAD 1,000 processing fee per position.",
      },
      {
        question: "Do all Canadian jobs need an LMIA?",
        answer:
          "Most do. Some jobs are LMIA-exempt, and workers who already have an open work permit don't need one.",
      },
      {
        question: "Can I change employers on this permit?",
        answer:
          "Not freely. An employer-specific permit is tied to one employer, so a new job usually needs a new permit.",
      },
    ],
    sources: [
      src("Employer-specific work permit", "/work-canada/employer-specific.html"),
      src(
        "Find out if you need an LMIA",
        "/work-canada/hire-temporary-foreign/find-need-labour-market-impact-assessment.html",
      ),
      src(
        "Hire a temporary foreign worker",
        "https://www.canada.ca/en/employment-social-development/services/foreign-workers.html",
        ESDC,
      ),
      src(
        "LMIA requirements: high-wage positions",
        "https://www.canada.ca/en/employment-social-development/services/foreign-workers/median-wage/high/requirements.html",
        ESDC,
      ),
      FEES,
    ],
    related: [
      "canada-experience-class-guide",
      "canada-federal-skilled-trades-program",
      "canada-atlantic-immigration-program",
    ],
  },
  {
    slug: "canada-atlantic-immigration-program",
    route: "ca-aip",
    country: "CA",
    countryName: "Canada",
    title: "Atlantic Immigration Program: requirements and steps",
    description:
      "Canada's Atlantic Immigration Program: a designated employer job offer, CLB 5 or 4, work experience, CAD 3,815 settlement funds, and endorsement.",
    excerpt:
      "Permanent residence through a job in Nova Scotia, New Brunswick, PEI or Newfoundland and Labrador. Requirements and endorsement steps.",
    keywords: [
      "Atlantic Immigration Program",
      "AIP requirements",
      "designated employer Canada",
      "Nova Scotia immigration",
      "New Brunswick job offer PR",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "The Atlantic Immigration Program (AIP) is a route to permanent residence for skilled workers and international graduates who want to live in Canada's four Atlantic provinces: New Brunswick, Nova Scotia, Prince Edward Island, and Newfoundland and Labrador.",
      "It's employer-driven: you need a job offer from an employer the province has designated, and the province endorses you before you apply. It's currently open.",
    ],
    glance: [
      {
        label: "Provinces",
        value: "New Brunswick, Nova Scotia, Prince Edward Island, Newfoundland and Labrador",
      },
      { label: "Job offer", value: "From a designated employer; full-time" },
      { label: "Language", value: "CLB 5 for TEER 0 to 3 jobs; CLB 4 for TEER 4" },
      { label: "Settlement funds", value: "CAD 3,815 for one person" },
      { label: "Status", value: "Open" },
    ],
    steps: [
      {
        title: "Get a job offer from a designated employer",
        text: "The job must be full-time (at least 30 hours a week). For TEER 0 to 3, it must last at least 1 year from when you become a permanent resident; for TEER 4, it must be permanent with no set end date.",
      },
      {
        title: "Check your work experience",
        text: "You need at least 1,560 hours of related work over the past 5 years, across at least 1 year, as set out in the [eligibility rules](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/atlantic-immigration/how-to-immigrate/eligibility.html). Recent graduates of a recognized Atlantic post-secondary institution are exempt.",
      },
      {
        title: "Meet the education and language levels",
        text: "TEER 0 or 1 jobs need a one-year Canadian post-secondary credential or foreign equivalent; TEER 2 to 4 need a high school diploma or equivalent. Foreign credentials need an [ECA](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/education-assessed.html). Language: CLB 5 for TEER 0 to 3, CLB 4 for TEER 4.",
      },
      {
        title: "Get a settlement plan",
        text: "Contact a settlement service provider organization for a needs assessment and settlement plan, then send it to your employer. [IRCC's step-by-step page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/atlantic-immigration/how-to-immigrate.html) explains how.",
      },
      {
        title: "Your employer applies for provincial endorsement",
        text: "The employer applies to the province. If approved, you get an endorsement certificate, and a work permit support letter if you need to start work early.",
      },
      {
        title: "Apply for permanent residence",
        text: "Submit your application to IRCC through your [secure account](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html) with the endorsement certificate, proof of funds and the usual documents, and [pay the fees](https://ircc.canada.ca/english/information/fees/fees.asp).",
      },
    ],
    documents: [
      "Provincial endorsement certificate",
      "Job offer from a designated employer",
      "Language test results (less than 2 years old)",
      "ECA (less than 5 years old) for foreign education",
      "Proof of settlement funds, unless you already work in Canada",
      "Settlement plan, police certificates and medical exam",
    ],
    costs: [
      ...PR_COSTS,
      { item: "Settlement funds, 1 person", amount: "CAD 3,815" },
      { item: "Settlement funds, family of 4", amount: "CAD 7,090" },
    ],
    costNote: "Fees from IRCC's fee list; settlement funds updated July 29, 2025.",
    sections: [],
    faqs: [
      {
        question: "Do I need a job offer for the Atlantic Immigration Program?",
        answer: "Yes, from an employer designated by one of the four Atlantic provinces.",
      },
      {
        question: "How much money do I need?",
        answer:
          "CAD 3,815 for one person, more for a family, unless you're already working in Canada with a valid work permit.",
      },
      {
        question: "Is the Atlantic Immigration Program open?",
        answer:
          "Yes, it's open at the time of writing. Check the status on [IRCC's program page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/atlantic-immigration.html).",
      },
    ],
    sources: [
      src("Atlantic Immigration Program", "/immigrate-canada/atlantic-immigration.html"),
      src(
        "Atlantic Immigration Program: how to immigrate",
        "/immigrate-canada/atlantic-immigration/how-to-immigrate.html",
      ),
      src(
        "Atlantic Immigration Program: who can apply",
        "/immigrate-canada/atlantic-immigration/how-to-immigrate/eligibility.html",
      ),
      FEES,
    ],
    related: [
      "canada-rural-francophone-pilots",
      "canada-provincial-nominee-program",
      "canada-work-permit-lmia",
    ],
  },
  {
    slug: "canada-rural-francophone-pilots",
    route: "ca-community-pilots",
    country: "CA",
    countryName: "Canada",
    title: "Canada's rural and Francophone community pilots",
    description:
      "Canada's Rural Community Immigration Pilot (closing 1 January 2027), the new rural program, and the Francophone pilot: requirements and steps.",
    excerpt:
      "Permanent residence through a job in a participating community. What changes on 1 January 2027, the requirements, and the steps.",
    keywords: [
      "Rural Community Immigration Pilot",
      "Francophone Community Immigration Pilot",
      "Rural Community Immigration Program 2027",
      "Canada rural immigration",
      "community recommendation Canada",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    alert: {
      title: "The rural pilot closes on 1 January 2027",
      text: "The [Rural Community Immigration Pilot](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/rural-franco-pilots/rural-immigration.html) closes on 1 January 2027; applications received before then are still processed. A permanent [Rural Community Immigration Program](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/rural-franco-pilots/rural-immigration-program.html) opens the same day. The Francophone Community Immigration Pilot remains open.",
    },
    intro: [
      "These community-driven routes help smaller communities attract workers. You need a job offer from a designated employer in a participating community and, for the rural route, a recommendation from the community itself.",
      "Participating rural communities include Pictou County (Nova Scotia), North Bay, Sudbury, Timmins, Sault Ste. Marie and Thunder Bay (Ontario), Steinbach, Altona/Rhineland and Brandon (Manitoba), Moose Jaw (Saskatchewan), Claresholm (Alberta), and West Kootenay, North Okanagan Shuswap and Peace Liard (British Columbia). Francophone communities include the Acadian Peninsula, Sudbury, Timmins, Superior East, St. Pierre Jolys and Kelowna.",
    ],
    glance: [
      { label: "Rural pilot", value: "Open until 1 January 2027" },
      { label: "Rural program", value: "Opens 1 January 2027" },
      { label: "Francophone pilot", value: "Open; NCLC 5 French required" },
      {
        label: "Work experience",
        value: "1 year (1,560 hours) of related work in the last 3 years",
      },
    ],
    steps: [
      {
        title: "Find a job with a designated employer in a participating community",
        text: "The job offer must come from an employer the community has designated. IRCC's [community pilots page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/rural-franco-pilots.html) links to each community's list.",
      },
      {
        title: "Check the requirements",
        text: "You need at least 1 year (1,560 hours) of related work experience in the past 3 years, a Canadian educational credential or foreign equivalent (with an [ECA](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/education-assessed.html) for foreign education), an [approved language test](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html), and enough money to support your family.",
        points: [
          "Rural: CLB 6 for TEER 0 or 1, CLB 5 for TEER 2 or 3, CLB 4 for TEER 4 or 5",
          "Francophone: NCLC 5 in all four abilities",
        ],
      },
      {
        title: "Rural route: get a community recommendation",
        text: "Apply to the community for a recommendation certificate. The [Francophone pilot](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/rural-franco-pilots/franco-immigration.html) doesn't need a community recommendation.",
      },
      {
        title: "Apply for permanent residence",
        text: "Submit your application to IRCC through your [secure account](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html) with your recommendation certificate (rural) and job offer.",
      },
    ],
    documents: [
      "Community recommendation certificate (rural route)",
      "Job offer from a designated employer",
      "Language test results",
      "Educational credential (and ECA for foreign education)",
      "Proof of funds, police certificates and medical exam",
    ],
    costs: PR_COSTS,
    costNote: "Fees from IRCC's fee list (updated December 2026).",
    sections: [],
    faqs: [
      {
        question: "Is the Rural Community Immigration Pilot still open?",
        answer:
          "It closes on 1 January 2027. Applications received before then continue to be processed, and a permanent Rural Community Immigration Program opens on 1 January 2027.",
      },
      {
        question: "What French level does the Francophone pilot need?",
        answer: "NCLC 5 in all four abilities.",
      },
      {
        question: "Do I need a community recommendation?",
        answer:
          "For the rural route, yes. The Francophone Community Immigration Pilot doesn't require one.",
      },
    ],
    sources: [
      src("Rural and Francophone community pilots", "/immigrate-canada/rural-franco-pilots.html"),
      src(
        "Rural Community Immigration Pilot",
        "/immigrate-canada/rural-franco-pilots/rural-immigration.html",
      ),
      src(
        "Rural Community Immigration Program",
        "/immigrate-canada/rural-franco-pilots/rural-immigration-program.html",
      ),
      src(
        "Francophone Community Immigration Pilot",
        "/immigrate-canada/rural-franco-pilots/franco-immigration.html",
      ),
      FEES,
    ],
    related: ["canada-atlantic-immigration-program", "canada-provincial-nominee-program"],
  },
  {
    slug: "canada-spousal-sponsorship",
    route: "ca-spousal-sponsorship",
    country: "CA",
    countryName: "Canada",
    title: "Canada spousal sponsorship: who can apply and how",
    description:
      "Sponsor your spouse or partner for Canadian permanent residence: who can sponsor, the 3-year undertaking, the CAD 1,260 fees, and how to apply.",
    excerpt:
      "Join a spouse or partner who's a Canadian citizen or permanent resident. Who can sponsor, the undertaking, fees and the application.",
    keywords: [
      "Canada spousal sponsorship",
      "sponsor spouse Canada Nigeria",
      "spousal sponsorship fee",
      "Canada family sponsorship",
      "common-law partner sponsorship",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "Canadian citizens and permanent residents can sponsor a spouse, common-law partner, conjugal partner or dependent child to become a permanent resident. The program is open.",
      "Both the sponsorship and the permanent residence application are submitted together online.",
    ],
    glance: [
      {
        label: "Who can sponsor",
        value: "Canadian citizens and permanent residents, 18 or older, living in Canada",
      },
      { label: "Undertaking", value: "3 years of financial support for a spouse or partner" },
      {
        label: "Fees",
        value: "CAD 1,260 (sponsorship, processing and right of permanent residence)",
      },
      { label: "Status", value: "Open" },
    ],
    steps: [
      {
        title: "Check the sponsor is eligible",
        text: "The [sponsor must be](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship/spouse-partner-children/eligibility.html) 18 or older, a Canadian citizen, permanent resident or person registered under the Indian Act, and live in Canada. A citizen living abroad must show they plan to live in Canada when you become a permanent resident. A permanent resident living outside Canada can't sponsor.",
      },
      {
        title: "Understand the undertaking",
        text: "The sponsor [promises to support you](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship/spouse-partner-children/undertaking.html) financially for 3 years from the day you become a permanent resident. It can't be cancelled once you're a permanent resident.",
      },
      {
        title: "Gather proof of your relationship",
        text: "Collect the evidence the application asks for, such as your marriage certificate, or proof that you've lived together if you're common-law partners.",
      },
      {
        title: "Apply online",
        text: "The person being sponsored [submits both applications together](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/family-sponsorship/spouse-partner-children/apply.html) through the Permanent Residence Portal, and [pays the fees](https://ircc.canada.ca/english/information/fees/fees.asp). Quebec residents also need a Quebec undertaking.",
      },
      {
        title: "Biometrics, medical exam and decision",
        text: "[Give biometrics](https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics/how-to-give-biometrics.html) and do a medical exam with a [panel physician](https://secure.cic.gc.ca/pp-md/pp-list.aspx) when asked. Family members can apply for an open work permit when they arrive in Canada.",
      },
    ],
    documents: [
      "Passports and identity documents",
      "Marriage certificate or proof of your common-law relationship",
      "Evidence that the relationship is genuine",
      "Proof of the sponsor's citizenship or permanent residence",
      "Police certificates and medical exam",
    ],
    costs: [
      {
        item: "Sponsor a spouse or partner",
        amount: "CAD 1,260",
        note: "Sponsorship, processing and right of permanent residence fees",
      },
      { item: "Biometrics", amount: "CAD 85" },
    ],
    costNote: "Figures from IRCC's fee list (updated December 2026).",
    sections: [],
    faqs: [
      {
        question: "How much does spousal sponsorship cost in Canada?",
        answer:
          "CAD 1,260 in government fees, plus CAD 85 for biometrics, medical exam costs and police certificates.",
      },
      {
        question: "Can a permanent resident living abroad sponsor me?",
        answer:
          "No. Permanent residents must live in Canada to sponsor. Canadian citizens abroad can, if they plan to return.",
      },
      {
        question: "How long is the sponsor responsible for me?",
        answer: "3 years from the day you become a permanent resident.",
      },
    ],
    sources: [
      src(
        "Sponsor your spouse, partner or children",
        "/immigrate-canada/family-sponsorship/spouse-partner-children.html",
      ),
      src(
        "Spousal sponsorship: who can sponsor",
        "/immigrate-canada/family-sponsorship/spouse-partner-children/eligibility.html",
      ),
      src(
        "Spousal sponsorship: how to apply",
        "/immigrate-canada/family-sponsorship/spouse-partner-children/apply.html",
      ),
      src(
        "Sponsorship undertaking",
        "/immigrate-canada/family-sponsorship/spouse-partner-children/undertaking.html",
      ),
      FEES,
    ],
    related: ["canada-express-entry-from-nigeria", "canada-study-permit-from-nigeria"],
  },
  {
    slug: "quebec-skilled-worker-program-pstq",
    route: "ca-quebec-skilled-worker",
    country: "CA",
    countryName: "Canada",
    title: "Quebec Skilled Worker Program (PSTQ): how it works",
    description:
      "Immigrate to Quebec as a skilled worker: the PSTQ, an Arrima expression of interest, French requirements, the Quebec Selection Certificate and federal PR.",
    excerpt:
      "Quebec picks its own skilled workers. Arrima, the French levels by job type, the Quebec Selection Certificate, and the federal step.",
    keywords: [
      "Quebec Skilled Worker Program",
      "PSTQ",
      "Arrima expression of interest",
      "Quebec Selection Certificate CSQ",
      "immigrate to Quebec",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    intro: [
      "Quebec selects its own economic immigrants. Skilled workers apply through the Skilled Worker Selection Program (PSTQ) and, once selected with a Quebec Selection Certificate (CSQ), apply to the federal government for permanent residence.",
      "French is central: the required level depends on the skill level of your job.",
    ],
    glance: [
      { label: "First step", value: "A free expression of interest on Arrima" },
      { label: "French (FEER 0 to 2)", value: "Oral level 7 and written level 5 (Quebec scale)" },
      { label: "French (FEER 3 to 5)", value: "Spoken level 5" },
      {
        label: "Selection",
        value: "Quebec Selection Certificate, then federal permanent residence",
      },
    ],
    steps: [
      {
        title: "Submit an expression of interest on Arrima",
        text: "You can [express interest](https://www.quebec.ca/en/immigration/permanent/skilled-workers) at any time, free of charge. You have 90 days to complete and submit it, and it stays valid for 12 months.",
      },
      {
        title: "Meet the French requirement",
        text: "For jobs in FEER 0, 1 or 2, you need oral French at level 7 or higher and written French at level 5 or higher on the [Quebec scale](https://www.quebec.ca/en/immigration/permanent/skilled-workers). For FEER 3, 4 or 5, you need spoken French at level 5. An accompanying spouse needs spoken level 4.",
      },
      {
        title: "Wait for an invitation",
        text: "Quebec invites candidates from Arrima. You must be invited before you can apply for permanent selection.",
      },
      {
        title: "Apply for permanent selection and get your CSQ",
        text: "If Quebec approves your application, you receive a Quebec Selection Certificate.",
      },
      {
        title: "Apply for federal permanent residence",
        text: "With your CSQ, [apply to IRCC](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/quebec-skilled-workers.html) for permanent residence, with [medical exams](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/medical-police/medical-exams/requirements-permanent-residents.html), police certificates and [biometrics](https://www.canada.ca/en/immigration-refugees-citizenship/campaigns/biometrics/how-to-give-biometrics.html).",
      },
    ],
    documents: [
      "Passport",
      "French test results",
      "Diplomas and proof of work experience",
      "Your Quebec Selection Certificate (for the federal step)",
      "Police certificates and medical exam",
    ],
    costs: [
      { item: "Arrima expression of interest", amount: "Free" },
      { item: "Quebec selection application", amount: "Set by the Quebec government" },
      ...PR_COSTS,
    ],
    costNote: "Federal fees from IRCC's fee list (updated December 2026).",
    sections: [],
    faqs: [
      {
        question: "Do I need French to immigrate to Quebec?",
        answer:
          "Yes. Skilled jobs (FEER 0 to 2) need oral level 7 and written level 5 on the Quebec scale; other jobs need spoken level 5.",
      },
      {
        question: "Can I use Express Entry to move to Quebec?",
        answer:
          "No. Quebec runs its own selection, and [Express Entry](/ai/articles/canada-express-entry-from-nigeria) programs require you to plan to live outside Quebec.",
      },
      {
        question: "Does an Arrima profile cost anything?",
        answer: "No. Expressing interest on Arrima is free.",
      },
    ],
    sources: [
      src(
        "Skilled workers: permanent immigration",
        "https://www.quebec.ca/en/immigration/permanent/skilled-workers",
        "Gouvernement du Québec",
      ),
      src("Quebec-selected skilled workers", "/immigrate-canada/quebec-skilled-workers.html"),
      FEES,
    ],
    related: ["canada-provincial-nominee-program", "canada-express-entry-from-nigeria"],
  },
  {
    slug: "canada-start-up-visa-and-caregiver-pilots",
    route: "ca-paused-routes",
    country: "CA",
    countryName: "Canada",
    title: "Canada Start-up Visa and caregiver pilots: 2026 status",
    description:
      "Canada's Start-up Visa is paused and the caregiver pilots are closed. What that means for Nigerians, what's still open, and how to avoid scams.",
    excerpt:
      "Two routes many people ask about are paused or closed. The current status, straight from IRCC, and what to do instead.",
    keywords: [
      "Canada Start-up Visa paused",
      "Canada caregiver pilot closed",
      "Home Care Worker Immigration Pilot",
      "Canada caregiver visa Nigeria",
      "Canada immigration scams",
    ],
    published: PUBLISHED,
    updated: PUBLISHED,
    featured: false,
    alert: {
      title: "Neither route is taking new applicants",
      text: "IRCC lists the [Start-up Visa](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa.html) as paused and the [Home Care Worker Immigration Pilots](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/caregivers/home-care-worker-immigration-pilots.html) as closed. Anyone selling you a place on either is misleading you.",
    },
    intro: [
      "The Start-up Visa (for entrepreneurs backed by a designated Canadian investor or incubator) and the caregiver pilots (for home child care and home support workers) were popular routes. Both are currently unavailable to new applicants.",
      "This guide explains their status so you don't spend money on them, and points to the routes that are open.",
    ],
    glance: [
      {
        label: "Start-up Visa",
        value:
          "Paused; only applicants with a valid 2025 commitment certificate who applied by 30 June 2026",
      },
      { label: "Home Care Worker Immigration Pilots", value: "Closed" },
      { label: "Older caregiver pilots", value: "Closed" },
    ],
    steps: [
      {
        title: "Check the official status before you pay anyone",
        text: "IRCC shows each program's status on its page. The [Start-up Visa page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/start-visa.html) says 'Paused' and the [caregiver pilots page](https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/caregivers.html) says 'Closed'.",
      },
      {
        title: "Start-up Visa: only existing commitments",
        text: "Applications needed a valid 2025 commitment certificate and had to be submitted by 30 June 2026. The program is closed to all other applications, designated organizations are paused, and the related work permit extension is closed to new applicants.",
      },
      {
        title: "Caregivers: look at open routes",
        text: "The Home Care Worker Immigration Pilots are closed, as are the earlier Home Child Care Provider and Home Support Worker pilots (last day 17 June 2024) and the Live-in Caregiver Program for new applicants. Caregivers may still qualify through [Express Entry](/ai/articles/canada-express-entry-from-nigeria), a [provincial program](/ai/articles/canada-provincial-nominee-program) or an [employer-specific work permit](/ai/articles/canada-work-permit-lmia).",
      },
      {
        title: "Choose an open route instead",
        text: "[Express Entry](/ai/articles/canada-express-entry-from-nigeria), the [Provincial Nominee Program](/ai/articles/canada-provincial-nominee-program), the [Atlantic Immigration Program](/ai/articles/canada-atlantic-immigration-program) and [employer-specific work permits](/ai/articles/canada-work-permit-lmia) are open. Compare them in our [other Canada guides](/ai/articles).",
      },
    ],
    documents: [
      "Nothing to prepare for these routes while they're paused or closed",
      "For open routes, see the Express Entry, PNP and work permit guides",
    ],
    costs: [{ item: "Application fees", amount: "None while the routes are unavailable" }],
    sections: [],
    faqs: [
      {
        question: "Is the Canada Start-up Visa open in 2026?",
        answer:
          "No. It's paused. Only people with a valid 2025 commitment certificate who applied by 30 June 2026 are being processed.",
      },
      {
        question: "Can I apply for a Canadian caregiver visa?",
        answer:
          "The Home Care Worker Immigration Pilots are closed. Caregivers may qualify through Express Entry, a provincial nominee program or an employer-specific work permit.",
      },
      {
        question: "Where can I check whether a Canadian program is open?",
        answer:
          "On the program's own page on canada.ca. IRCC shows a status there, such as Open, Paused or Closed.",
      },
    ],
    sources: [
      src("Start-up Visa", "/immigrate-canada/start-visa.html"),
      src("Caregivers", "/immigrate-canada/caregivers.html"),
      src(
        "Home Care Worker Immigration Pilots",
        "/immigrate-canada/caregivers/home-care-worker-immigration-pilots.html",
      ),
    ],
    related: [
      "canada-express-entry-from-nigeria",
      "canada-provincial-nominee-program",
      "canada-work-permit-lmia",
    ],
  },
];
