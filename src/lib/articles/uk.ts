import type { Article, Source } from "./types";

const GOV = "GOV.UK";

const SW_SOURCES: Source[] = [
  {
    name: "Skilled Worker visa: overview",
    publisher: GOV,
    url: "https://www.gov.uk/skilled-worker-visa",
  },
  {
    name: "Skilled Worker visa: your job",
    publisher: GOV,
    url: "https://www.gov.uk/skilled-worker-visa/your-job",
  },
  {
    name: "Skilled Worker visa: knowledge of English",
    publisher: GOV,
    url: "https://www.gov.uk/skilled-worker-visa/knowledge-of-english",
  },
  {
    name: "Skilled Worker visa: how much it costs",
    publisher: GOV,
    url: "https://www.gov.uk/skilled-worker-visa/how-much-it-costs",
  },
  {
    name: "Skilled Worker visa: documents you'll need",
    publisher: GOV,
    url: "https://www.gov.uk/skilled-worker-visa/documents-you-must-provide",
  },
  {
    name: "Skilled Worker visa: apply from outside the UK",
    publisher: GOV,
    url: "https://www.gov.uk/skilled-worker-visa/apply-from-outside-the-uk",
  },
  {
    name: "Register of licensed sponsors: workers",
    publisher: "Home Office",
    url: "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers",
  },
  {
    name: "Immigration health surcharge: how much you pay",
    publisher: GOV,
    url: "https://www.gov.uk/healthcare-immigration-application/how-much-pay",
  },
  {
    name: "Countries where you need a TB test",
    publisher: GOV,
    url: "https://www.gov.uk/tb-test-visa/countries-where-you-need-a-tb-test-to-enter-the-uk",
  },
  {
    name: "TB test clinics in Nigeria",
    publisher: "UK Visas and Immigration",
    url: "https://www.gov.uk/government/publications/tuberculosis-test-for-a-uk-visa-clinics-in-nigeria",
  },
];

export const UK_ARTICLES: Article[] = [
  {
    slug: "uk-skilled-worker-visa-from-nigeria",
    route: "gb-skilled-worker",
    country: "GB",
    countryName: "United Kingdom",
    title: "UK Skilled Worker visa from Nigeria: the full process",
    description:
      "How to get a UK Skilled Worker visa from Nigeria, step by step: a licensed sponsor, the £41,700 salary rule, B2 English, TB test, fees and documents.",
    excerpt:
      "Every step from finding a licensed sponsor to your decision letter: the salary rules, B2 English, the TB test and what it all costs.",
    keywords: [
      "UK Skilled Worker visa Nigeria",
      "certificate of sponsorship",
      "UK work visa requirements",
      "Skilled Worker visa salary 2026",
      "UK visa TB test Nigeria",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: true,
    intro: [
      "The Skilled Worker visa lets you live and work in the UK for an approved employer. It is the main work route for Nigerians and, after five years, it can lead to settlement (indefinite leave to remain).",
      "You cannot apply on your own: a UK employer with a Home Office sponsor licence has to offer you an eligible job and give you a certificate of sponsorship. Everything else in this guide follows from that.",
    ],
    glance: [
      { label: "Who it's for", value: "Workers with a job offer from a licensed UK sponsor" },
      {
        label: "Minimum salary",
        value: "£41,700 a year or the job's going rate, whichever is higher",
      },
      { label: "English", value: "CEFR B2 for new applicants" },
      { label: "Decision", value: "Usually within 3 weeks of your appointment" },
      { label: "Leads to settlement", value: "Yes, after 5 years" },
    ],
    steps: [
      {
        title: "Check that your job is eligible",
        text: "Every job has a 4-digit occupation code. Your employer can give you yours. The code must be listed as 'higher skilled' in the [table of eligible occupations](https://www.gov.uk/government/publications/skilled-worker-visa-eligible-occupations). 'Medium skilled' jobs only qualify if they are on the [immigration salary list](https://www.gov.uk/government/publications/skilled-worker-visa-immigration-salary-list) or the temporary shortage list.",
      },
      {
        title: "Find an employer with a sponsor licence",
        text: "Only employers on the Home Office [register of licensed sponsors (workers)](https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers) can hire you on this visa. Search the register by company name before you apply or pay anyone. A genuine employer never charges you for a job or a certificate of sponsorship.",
      },
      {
        title: "Make sure the salary meets the threshold",
        text: "You'll usually need to be paid at least £41,700 a year, or the [going rate for your occupation code](https://www.gov.uk/government/publications/skilled-worker-visa-going-rates-for-eligible-occupations) if that is higher. [Some applicants can be paid less](https://www.gov.uk/skilled-worker-visa/when-you-can-be-paid-less), but not below £33,400 a year (for example, new entrants under 26). Healthcare and education jobs follow national pay scales instead.",
      },
      {
        title: "Prove your English at B2",
        text: "New applicants must show [English at CEFR level B2](https://www.gov.uk/skilled-worker-visa/knowledge-of-english). You can use a degree taught in English (confirmed through an Ecctis assessment), a UK degree or school qualification, or a pass in an [approved Secure English Language Test (SELT)](https://www.gov.uk/guidance/prove-your-english-language-abilities-with-a-secure-english-language-test-selt).",
      },
      {
        title: "Get your certificate of sponsorship",
        text: "When your employer assigns your certificate of sponsorship, you get a reference number. It contains your job title, occupation code, salary, start date and the employer's licence number. You can apply up to 3 months before the start date shown on it.",
      },
      {
        title: "Do your TB test at an approved clinic",
        text: "Nigeria is on the [list of countries where a tuberculosis test is required](https://www.gov.uk/tb-test-visa/countries-where-you-need-a-tb-test-to-enter-the-uk) for stays of 6 months or more. Book a chest x-ray at a [UKVI-approved clinic in Nigeria](https://www.gov.uk/government/publications/tuberculosis-test-for-a-uk-visa-clinics-in-nigeria). The certificate is valid for 6 months from the x-ray date.",
      },
      {
        title: "Gather the rest of your documents",
        text: "Prepare your passport, proof of English, bank statements if needed, and a [criminal record certificate](https://www.gov.uk/government/publications/criminal-records-checks-for-overseas-applicants) if your job requires one (see the [full documents list](https://www.gov.uk/skilled-worker-visa/documents-you-must-provide)). Documents not in English need a certified translation.",
      },
      {
        title: "Apply online and pay the fees",
        text: "Complete the [online application on GOV.UK](https://www.gov.uk/skilled-worker-visa/apply-from-outside-the-uk) and pay the application fee and the [immigration health surcharge](https://www.gov.uk/healthcare-immigration-application/how-much-pay) for each year of your visa. You can save the form and come back to it.",
      },
      {
        title: "Prove your identity",
        text: "You'll either scan your passport with the ['UK Immigration: ID Check' app](https://www.gov.uk/guidance/using-the-uk-immigration-id-check-app) or attend a visa application centre for fingerprints and a photo. You'll be told which when you apply.",
      },
      {
        title: "Get your decision and travel",
        text: "You'll usually get a decision within 3 weeks of proving your identity. You'll get an email explaining the decision and what to do next. Your visa can last up to 5 years before you need to extend it.",
      },
    ],
    documents: [
      "Your certificate of sponsorship reference number",
      "A valid passport",
      "Proof of English at B2 (Ecctis reference, SELT result or qualifying degree)",
      "Your job title, annual salary and occupation code",
      "Your employer's name and sponsor licence number",
      "Bank statements showing £1,270 held for 28 days in a row, unless your employer certifies maintenance",
      "Your TB test certificate",
      "A criminal record certificate if you'll work in education, healthcare, therapy or social services",
      "Proof of relationship for a partner or children applying with you",
    ],
    costs: [
      {
        item: "Application fee, up to 3 years",
        amount: "£819",
        note: "£628 if the job is on the immigration salary list",
      },
      {
        item: "Application fee, more than 3 years",
        amount: "£1,618",
        note: "£1,235 if the job is on the immigration salary list",
      },
      {
        item: "Immigration health surcharge",
        amount: "£1,035 per year",
        note: "Paid upfront for the whole visa",
      },
      {
        item: "Money to support yourself",
        amount: "£1,270",
        note: "Held for 28 days, unless your employer certifies maintenance",
      },
      {
        item: "TB test",
        amount: "Set by the clinic",
        note: "Paid directly to the approved clinic",
      },
    ],
    costNote:
      "Fees from GOV.UK at the time of writing, for applications from outside the UK. Each family member pays the same fees.",
    sections: [
      {
        heading: "If you work in healthcare",
        paragraphs: [
          "Doctors, nurses and many health and adult social care workers may qualify for the [Health and Care Worker visa](https://www.gov.uk/health-care-worker-visa) instead. It has lower fees and no immigration health surcharge. The sponsor, job code and English rules are similar.",
        ],
      },
      {
        heading: "Common reasons applications go wrong",
        paragraphs: ["Most refusals come from things you can check before you pay:"],
        points: [
          "The employer is not on the register of licensed sponsors, or the 'job' came from an agent who charged a fee.",
          "The salary is below the going rate for the occupation code, even if it is above £41,700.",
          "The money in the account dipped below £1,270 during the 28 days.",
          "The English evidence does not reach B2, or an Ecctis check was not done for a Nigerian degree.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I apply for a UK Skilled Worker visa without a job offer?",
        answer:
          "No. You need a job offer from a UK employer with a Home Office sponsor licence and a certificate of sponsorship before you can apply.",
      },
      {
        question: "What is the minimum salary for a Skilled Worker visa in 2026?",
        answer:
          "Usually £41,700 a year or the going rate for your occupation, whichever is higher. Some applicants, such as new entrants, can be paid less, but not below £33,400 a year.",
      },
      {
        question: "Do Nigerians need a TB test for a UK work visa?",
        answer:
          "Yes. Nigeria is on the UK's list of countries where applicants coming for 6 months or more need a TB test from an approved clinic.",
      },
      {
        question: "Is a Nigerian degree enough to prove my English?",
        answer:
          "It can be, if it was taught in English and Ecctis confirms it is equivalent to a UK bachelor's degree or higher. Otherwise you need an approved English test at B2.",
      },
      {
        question: "How long does a decision take?",
        answer:
          "Usually within 3 weeks after you have applied online, proved your identity and provided your documents.",
      },
    ],
    sources: SW_SOURCES,
    related: [
      "uk-student-visa-from-nigeria",
      "uk-graduate-visa-guide",
      "germany-eu-blue-card-from-nigeria",
    ],
  },
  {
    slug: "uk-student-visa-from-nigeria",
    route: "gb-student",
    country: "GB",
    countryName: "United Kingdom",
    title: "UK Student visa from Nigeria: requirements and steps",
    description:
      "Apply for a UK Student visa from Nigeria: CAS, the money you must show (£1,570 or £1,203 a month), TB test, English, fees and when to apply.",
    excerpt:
      "From your CAS to your arrival: the money you must show, the 28-day rule, the TB test, fees and the dependant rules.",
    keywords: [
      "UK Student visa Nigeria",
      "CAS letter",
      "UK student visa proof of funds",
      "UK student visa 28 day rule",
      "study in UK from Nigeria",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: false,
    intro: [
      "The Student visa lets you study in the UK on a course with a licensed student sponsor, usually a university. A degree-level course lets you stay for up to 5 years.",
      "Everything starts with an unconditional offer and a Confirmation of Acceptance for Studies (CAS) from your university. After that, the visa mostly comes down to showing the right money, for the right length of time.",
    ],
    glance: [
      { label: "Who it's for", value: "Students with an offer from a licensed student sponsor" },
      { label: "Key document", value: "Confirmation of Acceptance for Studies (CAS)" },
      {
        label: "Living costs to show",
        value: "£1,570/month in London, £1,203/month elsewhere (up to 9 months)",
      },
      { label: "Apply", value: "Up to 6 months before your course starts" },
      { label: "Decision", value: "Usually within 3 weeks" },
    ],
    steps: [
      {
        title: "Choose a licensed student sponsor",
        text: "Your university or college must be on the Home Office [register of licensed student sponsors](https://www.gov.uk/government/publications/register-of-licensed-sponsors-students). Check it before you pay any deposit.",
      },
      {
        title: "Accept an unconditional offer and get your CAS",
        text: "Once you meet the offer conditions and pay any required deposit, the university issues a CAS. It shows your course, its dates and fees, and how your English was assessed.",
      },
      {
        title: "Put the money in place for 28 days",
        text: "You need your first year's course fees (as shown on the CAS) plus [living costs](https://www.gov.uk/student-visa/money): £1,570 a month for courses in London, or £1,203 a month elsewhere, for up to 9 months. The money must stay in the account for 28 days in a row, and that period must end within 31 days of your application.",
        points: [
          "If you have a student loan or official financial sponsorship, you need evidence from the loan or sponsorship company.",
          "If you've received sponsorship for fees and living costs in the last 12 months, you need your sponsor's written consent.",
        ],
      },
      {
        title: "Do your TB test",
        text: "Applicants from Nigeria coming for more than 6 months need a TB test certificate from a [UKVI-approved clinic in Nigeria](https://www.gov.uk/government/publications/tuberculosis-test-for-a-uk-visa-clinics-in-nigeria). It is valid for 6 months.",
      },
      {
        title: "Apply online and pay",
        text: "[Apply on GOV.UK](https://www.gov.uk/student-visa/apply-from-outside-the-uk) no earlier than 6 months before your course starts. Pay the £558 application fee and the [immigration health surcharge](https://www.gov.uk/healthcare-immigration-application/how-much-pay) (£776 per year of your visa).",
      },
      {
        title: "Prove your identity",
        text: "Use the ['UK Immigration: ID Check' app](https://www.gov.uk/guidance/using-the-uk-immigration-id-check-app) or attend a visa application centre for fingerprints and a photo, as instructed.",
      },
      {
        title: "Get your decision and travel",
        text: "Decisions usually arrive within 3 weeks. For courses longer than 6 months you can arrive up to 1 month before the course starts, but never before the start date on your visa.",
      },
    ],
    documents: [
      "A valid passport",
      "Your CAS reference number",
      "Proof of money for course fees and living costs (held 28 days)",
      "Your TB test certificate",
      "Proof of English if your university asks for a test result",
      "Parental consent and a birth certificate if you're under 18",
      "Your financial sponsor's written consent if you've been sponsored in the last 12 months",
    ],
    costs: [
      { item: "Application fee (outside the UK)", amount: "£558" },
      {
        item: "Immigration health surcharge",
        amount: "£776 per year",
        note: "Paid upfront for the whole visa",
      },
      { item: "Living costs to show, London", amount: "£1,570 per month", note: "Up to 9 months" },
      {
        item: "Living costs to show, outside London",
        amount: "£1,203 per month",
        note: "Up to 9 months",
      },
      { item: "First year's course fees", amount: "As shown on your CAS" },
    ],
    costNote: "Figures from GOV.UK at the time of writing.",
    sections: [
      {
        heading: "Can I bring my family?",
        paragraphs: [
          "Only in [limited cases](https://www.gov.uk/student-visa/family-members). For courses starting on or after 1 January 2024, you can bring a partner or children only if you're on a PhD, another doctorate or a research-based higher degree, or you're a government-sponsored student on a course longer than 6 months. Taught master's students can no longer bring dependants.",
        ],
      },
      {
        heading: "After your degree",
        paragraphs: [
          "When you finish, you may be able to switch to the [Graduate visa](/ai/articles/uk-graduate-visa-guide) from inside the UK, which lets you work without a sponsor. From then, many people move on to a [Skilled Worker visa](/ai/articles/uk-skilled-worker-visa-from-nigeria).",
        ],
      },
    ],
    faqs: [
      {
        question: "How much money do I need for a UK Student visa?",
        answer:
          "Your first year's course fees plus £1,570 a month (London) or £1,203 a month (elsewhere) for up to 9 months, held for at least 28 days in a row.",
      },
      {
        question: "What is the 28-day rule?",
        answer:
          "The required money must be in your account for 28 consecutive days, and the last day of that period must be within 31 days of the date you apply.",
      },
      {
        question: "How early can I apply?",
        answer: "From outside the UK, up to 6 months before your course starts.",
      },
      {
        question: "Can I work on a UK Student visa?",
        answer:
          "Usually yes, with limits that depend on your course level and whether it's term time. Your visa decision tells you exactly what you can do.",
      },
    ],
    sources: [
      { name: "Student visa: overview", publisher: GOV, url: "https://www.gov.uk/student-visa" },
      {
        name: "Student visa: money you need",
        publisher: GOV,
        url: "https://www.gov.uk/student-visa/money",
      },
      {
        name: "Student visa: documents you'll need",
        publisher: GOV,
        url: "https://www.gov.uk/student-visa/documents-you-must-provide",
      },
      {
        name: "Student visa: your partner and children",
        publisher: GOV,
        url: "https://www.gov.uk/student-visa/family-members",
      },
      {
        name: "Register of licensed sponsors: students",
        publisher: "Home Office",
        url: "https://www.gov.uk/government/publications/register-of-licensed-sponsors-students",
      },
      {
        name: "Immigration health surcharge: how much you pay",
        publisher: GOV,
        url: "https://www.gov.uk/healthcare-immigration-application/how-much-pay",
      },
      {
        name: "Countries where you need a TB test",
        publisher: GOV,
        url: "https://www.gov.uk/tb-test-visa/countries-where-you-need-a-tb-test-to-enter-the-uk",
      },
    ],
    related: [
      "uk-graduate-visa-guide",
      "uk-skilled-worker-visa-from-nigeria",
      "germany-ausbildung-visa-from-nigeria",
    ],
  },
  {
    slug: "uk-graduate-visa-guide",
    route: "gb-graduate",
    country: "GB",
    countryName: "United Kingdom",
    title: "UK Graduate visa: who qualifies and how to apply",
    description:
      "The UK Graduate visa after your degree: eligibility, the £937 fee, why applying by 31 December 2026 gets you 2 years, and how to switch to Skilled Worker.",
    excerpt:
      "Stay and work in the UK after your degree, with no sponsor. Apply by 31 December 2026 for 2 years; from 2027 it's 18 months.",
    keywords: [
      "UK Graduate visa",
      "post-study work visa UK",
      "Graduate visa 18 months 2027",
      "Graduate visa fee",
      "switch Graduate to Skilled Worker",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: false,
    alert: {
      title: "The Graduate visa gets shorter on 1 January 2027",
      text: "Apply on or before 31 December 2026 and you get 2 years. Apply on or after 1 January 2027 and you get 18 months. PhD graduates still get 3 years.",
    },
    intro: [
      "The Graduate visa lets you stay in the UK after completing an eligible course on a Student visa. You can work in most jobs, look for work or be self-employed, and you don't need an employer to sponsor you.",
      "It can't be extended, so most people use it to find a job that qualifies for a Skilled Worker visa.",
    ],
    glance: [
      {
        label: "Who it's for",
        value: "Students who completed an eligible UK course on a Student visa",
      },
      { label: "Where to apply", value: "From inside the UK only" },
      {
        label: "Length",
        value:
          "2 years if you apply by 31 Dec 2026; 18 months from 1 Jan 2027; 3 years after a PhD",
      },
      { label: "Fee", value: "£937 plus the health surcharge" },
      { label: "Decision", value: "Usually within 8 weeks" },
    ],
    steps: [
      {
        title: "Finish your course on a Student visa",
        text: "You must have studied a UK bachelor's degree, postgraduate degree or other eligible course for the minimum time, on a [Student](/ai/articles/uk-student-visa-from-nigeria) (or Tier 4) visa.",
      },
      {
        title: "Wait for your university to report your completion",
        text: "Your university must tell the Home Office you've successfully completed the course. You don't have to wait for graduation or your certificate. Ask your university if you're not sure they've reported it.",
      },
      {
        title: "Apply online before your Student visa expires",
        text: "You must be in the UK and [apply online](https://www.gov.uk/graduate-visa/apply) before your current visa ends. Pay the £937 fee and the [immigration health surcharge](https://www.gov.uk/healthcare-immigration-application/how-much-pay) for the length of the visa.",
      },
      {
        title: "Prove your identity",
        text: "You'll be told if you can use the [ID Check app](https://www.gov.uk/guidance/using-the-uk-immigration-id-check-app) or need an appointment. You can stay in the UK while you wait for a decision.",
      },
      {
        title: "Plan your next visa",
        text: "The Graduate visa can't be extended. Use the time to find a job with a [licensed sponsor](https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers) so you can switch to a [Skilled Worker visa](/ai/articles/uk-skilled-worker-visa-from-nigeria) before it ends.",
      },
    ],
    documents: ["Your passport", "Your CAS reference number from the course you completed"],
    costs: [
      { item: "Application fee", amount: "£937" },
      { item: "Health surcharge, 18 months", amount: "£1,552.50" },
      { item: "Health surcharge, 2 years", amount: "£2,070" },
      { item: "Health surcharge, 3 years (PhD)", amount: "£3,105" },
    ],
    costNote: "Figures from GOV.UK at the time of writing.",
    sections: [
      {
        heading: "What you can and can't do",
        paragraphs: [
          "You can work in most jobs, look for work, be self-employed, do voluntary work and travel in and out of the UK. You can't claim most benefits or work as a professional sportsperson.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long is the UK Graduate visa?",
        answer:
          "2 years if you apply on or before 31 December 2026, 18 months if you apply on or after 1 January 2027, and 3 years after a PhD or other doctorate.",
      },
      {
        question: "Can I apply for the Graduate visa from Nigeria?",
        answer: "No. You must be in the UK on your Student visa when you apply.",
      },
      {
        question: "Do I need a job offer?",
        answer: "No. The Graduate visa needs no sponsor or job offer.",
      },
      {
        question: "Can I extend the Graduate visa?",
        answer:
          "No, but you can switch to another visa, such as the Skilled Worker visa, from inside the UK.",
      },
    ],
    sources: [
      { name: "Graduate visa: overview", publisher: GOV, url: "https://www.gov.uk/graduate-visa" },
      {
        name: "Graduate visa: how much it costs",
        publisher: GOV,
        url: "https://www.gov.uk/graduate-visa/how-much-it-costs",
      },
      { name: "Student visa: overview", publisher: GOV, url: "https://www.gov.uk/student-visa" },
    ],
    related: ["uk-student-visa-from-nigeria", "uk-skilled-worker-visa-from-nigeria"],
  },
];
