import type { Article, Source } from "./types";

const PROCLAMATION: Source = {
  name: "Proclamation 10998: Restricting and Limiting the Entry of Foreign Nationals",
  publisher: "Federal Register (US National Archives)",
  url: "https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states",
};

export const US_ARTICLES: Article[] = [
  {
    slug: "us-f1-student-visa-nigeria",
    route: "us-f1",
    country: "US",
    countryName: "United States",
    title: "US F-1 student visa for Nigerians: the rules in 2026",
    description:
      "F-1 student visas for Nigerians are suspended from 1 January 2026 under Proclamation 10998. Who is exempt, the normal F-1 steps, and alternatives.",
    excerpt:
      "F-1 visas for Nigerian nationals are suspended since 1 January 2026. What the proclamation says, who is exempt, and the normal F-1 process.",
    keywords: [
      "F-1 visa Nigeria 2026",
      "US student visa ban Nigeria",
      "Proclamation 10998 Nigeria",
      "study in USA from Nigeria",
      "I-20 SEVIS fee",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: false,
    alert: {
      title: "F-1 visas are suspended for Nigerian nationals",
      text: "Since 12:01 a.m. EST on 1 January 2026, [Presidential Proclamation 10998](https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states) has suspended the entry of Nigerian nationals on F, M and J visas (and B visas and immigrant visas). Don't pay a US school or agent on the promise of an F-1 visa until this changes.",
    },
    intro: [
      "Nigeria is one of 15 countries under partial entry restrictions in Proclamation 10998, signed on 16 December 2025. For Nigerian nationals, it suspends entry as immigrants and on B-1/B-2 visitor, F and M student, and J exchange visas. Consular officers are also told to reduce the validity of other nonimmigrant visas issued to Nigerians.",
      "This guide explains who is still exempt and how the F-1 process normally works, so you're ready if the rules change. If you want to study abroad now, the [UK Student visa](/ai/articles/uk-student-visa-from-nigeria), [Canada's study permit](/ai/articles/canada-study-permit-from-nigeria) and [Germany's Ausbildung route](/ai/articles/germany-ausbildung-visa-from-nigeria) remain open to Nigerians.",
    ],
    glance: [
      { label: "Status for Nigerians", value: "Suspended since 1 January 2026" },
      { label: "Legal basis", value: "Presidential Proclamation 10998" },
      {
        label: "Main exceptions",
        value: "Dual nationals travelling on a non-restricted passport; US permanent residents",
      },
      { label: "Key document (normally)", value: "Form I-20 from a SEVP-certified school" },
    ],
    steps: [
      {
        title: "Check whether an exception applies to you",
        text: "The suspension doesn't apply to US lawful permanent residents, or to dual nationals travelling on a passport from a country that isn't restricted. There are also narrow exceptions, such as athletes travelling for major sporting events, listed in the [text of the proclamation](https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states). If none applies, an F-1 visa can't currently be issued to you as a Nigerian national.",
      },
      {
        title: "Normally: get admitted by a SEVP-certified school",
        text: "Only schools certified by the Student and Exchange Visitor Program can enrol F-1 students. You can check any school on the official [Study in the States school search](https://studyinthestates.dhs.gov/school-search).",
      },
      {
        title: "Normally: receive your Form I-20",
        text: "Once admitted, and after showing you can pay for your studies, the school issues a Form I-20 and registers you in SEVIS.",
      },
      {
        title: "Normally: pay the I-901 SEVIS fee",
        text: "Pay the I-901 SEVIS fee only on the official [fmjfee.com](https://www.fmjfee.com/) site run by the Department of Homeland Security, and keep the receipt.",
      },
      {
        title: "Normally: complete the DS-160 and book an interview",
        text: "Fill in the online [DS-160 form](https://ceac.state.gov/genniv/), pay the visa application fee, and book an interview at the US Embassy in Abuja or the Consulate General in Lagos through the [US Mission Nigeria visa pages](https://ng.usembassy.gov/visas/). Bring your passport, I-20, SEVIS fee receipt and financial evidence.",
      },
    ],
    documents: [
      "A valid passport",
      "Form I-20 from a SEVP-certified school",
      "I-901 SEVIS fee receipt",
      "DS-160 confirmation page",
      "Proof you can pay tuition and living costs",
      "Academic transcripts and test scores the school relied on",
    ],
    costs: [
      {
        item: "I-901 SEVIS fee",
        amount: "As shown on fmjfee.com",
        note: "Pay only on [fmjfee.com](https://www.fmjfee.com/)",
      },
      { item: "Visa application fee", amount: "As set by the US Department of State" },
    ],
    costNote:
      "We don't quote US fees here because they're set and updated by US agencies; check the [State Department's student visa page](https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html) and the official pages linked below.",
    sections: [
      {
        heading: "Alternatives while the suspension lasts",
        paragraphs: [
          "If your plan is a degree abroad, the [UK Student visa](/ai/articles/uk-student-visa-from-nigeria) is open to Nigerians, and the [UK Graduate visa](/ai/articles/uk-graduate-visa-guide) lets you work after you finish. A [Canadian study permit](/ai/articles/canada-study-permit-from-nigeria) can lead to a [post-graduation work permit](/ai/articles/canada-pgwp-guide). In Germany, a paid [Ausbildung](/ai/articles/germany-ausbildung-visa-from-nigeria) (vocational training) can lead to work and settlement.",
        ],
      },
      {
        heading: "Watch out for scams",
        paragraphs: [
          "Anyone promising a 'guaranteed' US student visa for Nigerians right now is misleading you. The suspension is set by presidential proclamation, and no agent or school can get around it.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can Nigerians get a US student visa in 2026?",
        answer:
          "Not on a Nigerian passport, unless an exception applies. Proclamation 10998 suspended F, M and J visas for Nigerian nationals from 1 January 2026.",
      },
      {
        question: "Who is exempt from the suspension?",
        answer:
          "US lawful permanent residents, dual nationals travelling on a passport from a non-restricted country, and a few narrow categories such as athletes travelling for major sporting events.",
      },
      {
        question: "Does the suspension affect H-1B work visas?",
        answer:
          "H-1B isn't among the suspended categories, but consular officers are told to reduce the validity of other nonimmigrant visas issued to Nigerians.",
      },
      {
        question: "Where can I check if a US school is genuine?",
        answer:
          "Use the [Study in the States school search](https://studyinthestates.dhs.gov/school-search) from the Department of Homeland Security, which lists SEVP-certified schools.",
      },
    ],
    sources: [
      PROCLAMATION,
      {
        name: "Student visa",
        publisher: "US Department of State",
        url: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html",
      },
      {
        name: "School search (SEVP-certified schools)",
        publisher: "Study in the States (US Department of Homeland Security)",
        url: "https://studyinthestates.dhs.gov/school-search",
      },
      {
        name: "Form I-901 SEVIS fee",
        publisher: "US Department of Homeland Security",
        url: "https://www.fmjfee.com/",
      },
      { name: "Visas", publisher: "US Mission Nigeria", url: "https://ng.usembassy.gov/visas/" },
    ],
    related: [
      "uk-student-visa-from-nigeria",
      "germany-ausbildung-visa-from-nigeria",
      "us-h1b-visa-guide",
    ],
  },
  {
    slug: "us-h1b-visa-guide",
    route: "us-h1b",
    country: "US",
    countryName: "United States",
    title: "H-1B visa from Nigeria: registration, lottery and fees",
    description:
      "How the US H-1B works for Nigerians: the degree rule, employer registration, the wage-weighted selection, the $100,000 payment's court status, and steps.",
    excerpt:
      "An employer-led process: the degree rule, March registration, the wage-weighted selection, and where the $100,000 payment stands in court.",
    keywords: [
      "H-1B visa Nigeria",
      "H-1B registration 2027",
      "H-1B $100,000 fee",
      "H-1B weighted selection",
      "US work visa Nigeria",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: false,
    intro: [
      "The H-1B lets US employers hire graduates for specialty occupations: jobs that need at least a bachelor's degree in a specific field. You can't apply on your own. Your employer registers you, files the petition and pays most of the costs.",
      "Demand far exceeds the annual cap, so most applicants go through a selection each March. Under a 2025 rule, that selection is now weighted towards higher wage levels.",
    ],
    glance: [
      { label: "Who it's for", value: "Graduates with a US employer willing to sponsor them" },
      { label: "Degree", value: "Bachelor's or higher in a related specialty, or equivalent" },
      { label: "Annual cap", value: "65,000, plus 20,000 for US master's graduates" },
      { label: "Selection", value: "Weighted by the offered wage level" },
      { label: "Length of stay", value: "Up to 3 years, extendable to 6" },
    ],
    steps: [
      {
        title: "Get an offer for a specialty occupation",
        text: "The job must normally require a bachelor's or higher degree in a directly related field. You need a matching US degree, an equivalent foreign degree, a state licence, or equivalent experience.",
      },
      {
        title: "Your employer registers you in March",
        text: "For cap-subject jobs, the employer submits an [electronic registration](https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process) during USCIS's March registration period and pays a non-refundable $215 fee per person. Universities and non-profit research organisations are exempt from the cap and skip this step.",
      },
      {
        title: "Selection, weighted by wage",
        text: "If there are more registrations than places, USCIS runs a weighted selection based on the highest wage level the offered salary meets or exceeds. Higher-paid offers have a better chance. Selection notices go out by 31 March.",
      },
      {
        title: "Labor Condition Application",
        text: "Your employer must get a Labor Condition Application (Form ETA-9035/9035E) certified by the Department of Labor, filed through its [FLAG system](https://flag.dol.gov/), before filing the petition.",
      },
      {
        title: "The employer files Form I-129",
        text: "From 1 April, a selected employer can file the H-1B petition on [Form I-129](https://www.uscis.gov/i-129), for a start date of 1 October or later, no more than 6 months ahead.",
      },
      {
        title: "Visa interview in Nigeria",
        text: "Once USCIS approves the petition, you fill in the [DS-160 form](https://ceac.state.gov/genniv/) and book your H-1B interview at the US Embassy in Abuja or the Consulate General in Lagos through the [US Mission Nigeria visa pages](https://ng.usembassy.gov/visas/). Note that [Proclamation 10998](https://www.federalregister.gov/documents/2025/12/19/2025-23570/restricting-and-limiting-the-entry-of-foreign-nationals-to-protect-the-security-of-the-united-states) tells consular officers to reduce the validity of nonimmigrant visas issued to Nigerians.",
      },
    ],
    documents: [
      "A valid passport",
      "Your degree certificates and transcripts (with a credential evaluation for a foreign degree)",
      "The approved I-797 notice for your employer's petition",
      "A copy of the certified Labor Condition Application and the petition",
      "Your employment letter and CV",
    ],
    costs: [
      {
        item: "Registration fee",
        amount: "$215",
        note: "Per person, paid by the employer, non-refundable",
      },
      {
        item: "$100,000 payment for new petitions",
        amount: "Not being collected at the time of writing",
        note: "A federal court vacated the guidance; DHS says it will collect if the order is lifted",
      },
      { item: "Petition and visa fees", amount: "As set by USCIS and the Department of State" },
    ],
    costNote: "Figures from USCIS at the time of writing.",
    sections: [
      {
        heading: "Where the $100,000 payment stands",
        paragraphs: [
          "A proclamation of 19 September 2025 introduced a $100,000 payment on certain new H-1B petitions for workers outside the US. In June 2026, a federal court in Massachusetts vacated the guidance implementing it, and in July 2026 the appeals court refused to pause that order. USCIS says it is complying with the court while DHS considers next steps, and that DHS still plans to collect the payment if the order is lifted.",
        ],
      },
      {
        heading: "How long you can stay",
        paragraphs: [
          "H-1B workers are generally admitted for up to 3 years, extendable to a total of 6 years. Extensions beyond 6 years are possible in certain cases.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I apply for an H-1B myself?",
        answer:
          "No. A US employer must [register you](https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process), file the petition and sponsor you.",
      },
      {
        question: "Is the H-1B still a lottery?",
        answer:
          "It's a weighted selection: when registrations exceed the cap, USCIS gives higher-wage offers a better chance of being selected.",
      },
      {
        question: "Does the $100,000 H-1B fee apply now?",
        answer:
          "At the time of writing, a federal court has vacated the guidance and USCIS is complying. DHS says it will collect the payment if the order is lifted.",
      },
      {
        question: "Are Nigerians banned from H-1B visas?",
        answer:
          "No. Proclamation 10998 suspends B, F, M and J visas and immigrant visas for Nigerians, not H-1B. But consular officers are told to reduce the validity of other nonimmigrant visas.",
      },
    ],
    sources: [
      {
        name: "H-1B specialty occupations",
        publisher: "US Citizenship and Immigration Services",
        url: "https://www.uscis.gov/working-in-the-united-states/h-1b-specialty-occupations",
      },
      {
        name: "H-1B electronic registration process",
        publisher: "US Citizenship and Immigration Services",
        url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/h-1b-electronic-registration-process",
      },
      {
        name: "Form I-129",
        publisher: "US Citizenship and Immigration Services",
        url: "https://www.uscis.gov/i-129",
      },
      PROCLAMATION,
      { name: "Visas", publisher: "US Mission Nigeria", url: "https://ng.usembassy.gov/visas/" },
    ],
    related: [
      "uk-skilled-worker-visa-from-nigeria",
      "germany-eu-blue-card-from-nigeria",
      "us-f1-student-visa-nigeria",
    ],
  },
];
