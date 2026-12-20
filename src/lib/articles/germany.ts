import type { Article, Source } from "./types";

const LAW = "Federal Ministry of Justice (gesetze-im-internet.de)";
const MIIG = "Make it in Germany (German Federal Government)";

const law = (section: string, name: string): Source => ({
  name: `Residence Act ${section}: ${name}`,
  publisher: LAW,
  url: `https://www.gesetze-im-internet.de/aufenthg_2004/${section === "Annex" ? "anlage" : `__${section.replace("§", "")}`}.html`,
});

const VISA_FEE: Source = {
  name: "Residence Ordinance §46: visa fees",
  publisher: LAW,
  url: "https://www.gesetze-im-internet.de/aufenthv/__46.html",
};
const FAST_TRACK_FEE: Source = {
  name: "Residence Ordinance §47: fee for the accelerated procedure",
  publisher: LAW,
  url: "https://www.gesetze-im-internet.de/aufenthv/__47.html",
};
const ANABIN: Source = {
  name: "anabin: recognition of foreign education",
  publisher: "Central Office for Foreign Education (KMK)",
  url: "https://anabin.kmk.org/",
};
const RECOGNITION: Source = {
  name: "Recognition in Germany",
  publisher: "Federal Institute for Vocational Education and Training (BIBB)",
  url: "https://www.anerkennung-in-deutschland.de/html/en/index.php",
};
const CONSULAR_PORTAL: Source = {
  name: "Consular Services Portal (visa applications)",
  publisher: "Federal Foreign Office",
  url: "https://digital.diplo.de/visa",
};

export const GERMANY_ARTICLES: Article[] = [
  {
    slug: "germany-ausbildung-visa-from-nigeria",
    route: "de-ausbildung",
    country: "DE",
    countryName: "Germany",
    title: "Ausbildung in Germany from Nigeria: the visa process",
    description:
      "Paid vocational training (Ausbildung) in Germany from Nigeria: German level, training contract, the visa steps, working alongside, and staying after.",
    excerpt:
      "Get paid to train as a nurse or technician in Germany. The German you need, the contract, every visa step, and what happens after you qualify.",
    keywords: [
      "Ausbildung Germany Nigeria",
      "vocational training visa Germany",
      "nursing Ausbildung requirements",
      "Ausbildung German B2",
      "Pflegefachkraft Ausbildung",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: true,
    intro: [
      "An Ausbildung is Germany's dual vocational training: you work for an employer and attend vocational school, usually for two to three and a half years. You are paid a training salary the whole time and pay no tuition.",
      "Nursing (Pflegefachkraft) is the best-known path for Nigerians, but many trades and service jobs train this way. The visa is a residence permit for vocational training under section 16a of the Residence Act, and the hardest part for most people is the German language.",
    ],
    glance: [
      {
        label: "Who it's for",
        value: "School leavers and career changers with a German training contract",
      },
      { label: "German", value: "Usually B1 to B2; nursing schools generally ask for B2" },
      { label: "Pay", value: "A training salary from your employer, every month" },
      { label: "Side work allowed", value: "Up to 20 hours a week" },
      { label: "After you qualify", value: "Up to 18 months to find a skilled job" },
    ],
    steps: [
      {
        title: "Learn German to the level your training needs",
        text: "If the training provider hasn't tested your German and you're not joining a preparatory language course, you must prove sufficient German (B1). In practice nursing and many other programmes ask for B2, so plan for it from the start. A Goethe-Institut or telc certificate is the usual proof.",
      },
      {
        title: "Check your school-leaving certificate",
        text: "Training providers look at your secondary school certificate (WAEC or NECO SSCE). Use anabin or the recognition portal to see how it compares with German school qualifications, and keep certified copies and translations ready.",
      },
      {
        title: "Find a training place and sign a contract",
        text: "Apply to employers offering Ausbildung places in your field. The visa is issued for a specific training contract (Ausbildungsvertrag). Never pay an agent for a 'guaranteed' training place.",
        points: [
          "If you are under 35, have a qualifying school certificate, sufficient German and can support yourself, you may instead get a permit of up to 9 months to look for a training place in Germany (section 17).",
        ],
      },
      {
        title: "Wait for the employment agency's approval",
        text: "For in-company training, the Federal Employment Agency usually has to approve the training place. Your employer can speed things up with the accelerated skilled worker procedure, which also covers vocational training (fee: €411).",
      },
      {
        title: "Show you can support yourself",
        text: "Your living costs must be covered. Your training salary counts. If it is lower than the amount the German mission requires, you'll need to top it up, for example with a blocked account. The mission states the current amount.",
      },
      {
        title: "Apply for the national (D) visa",
        text: "Apply to the German mission responsible for you in Nigeria, or online through the Federal Foreign Office's Consular Services Portal if your visa type is offered there. The national visa fee is €75.",
      },
      {
        title: "Arrive, register and get your residence permit",
        text: "After you arrive, register your address and apply for your residence permit for vocational training at the local foreigners authority (Ausländerbehörde) before your visa expires.",
      },
    ],
    documents: [
      "A valid passport",
      "Your signed training contract (Ausbildungsvertrag)",
      "Proof of German (Goethe or telc certificate), unless your provider tested it",
      "Your school-leaving certificate, with certified translation",
      "Proof that your living costs are covered (training salary, plus a blocked account if needed)",
      "Health insurance",
      "The Federal Employment Agency's approval or the pre-approval from the accelerated procedure, where required",
    ],
    costs: [
      { item: "National (D) visa", amount: "€75" },
      {
        item: "Accelerated skilled worker procedure (optional, paid by the employer)",
        amount: "€411",
      },
      { item: "German course and exam to B1/B2", amount: "Varies by provider" },
      {
        item: "Blocked account top-up",
        amount: "Only if your training pay is below the required amount",
      },
    ],
    costNote: "Fees from the Residence Ordinance (sections 46 and 47).",
    sections: [
      {
        heading: "Working alongside your training",
        paragraphs: [
          "Your residence permit allows up to 20 hours a week of work unrelated to your training. The permit also covers a German course that prepares you for the training itself.",
          "If your permit is withdrawn for reasons that aren't your fault, you get up to 6 months to find another training place.",
        ],
      },
      {
        heading: "What happens after you qualify",
        paragraphs: [
          "When you complete a qualified Ausbildung in Germany, you are entitled to a residence permit of up to 18 months to find a job that matches your qualification. Once you work as a skilled worker, a German qualification shortens the road to a settlement permit to 2 years.",
        ],
      },
    ],
    faqs: [
      {
        question: "What level of German do I need for an Ausbildung?",
        answer:
          "By law, sufficient German (B1) unless your training provider tested your German or you'll attend a preparatory course. Nursing and many other programmes ask for B2 in practice.",
      },
      {
        question: "Do I get paid during an Ausbildung?",
        answer:
          "Yes. Your employer pays a training salary every month, and you pay no tuition. The salary counts towards proving you can support yourself.",
      },
      {
        question: "Is there an age limit?",
        answer:
          "There is no age limit for the training visa itself. The permit to come and look for a training place is only for people under 35.",
      },
      {
        question: "Can I stay in Germany after my Ausbildung?",
        answer:
          "Yes. You can get up to 18 months to find a matching job, and then a residence permit as a skilled worker, which can lead to settlement.",
      },
    ],
    sources: [
      law("§16a", "vocational training"),
      law("§17", "looking for a training place"),
      law("§20", "looking for work after training"),
      law("§18c", "settlement permit for skilled workers"),
      law("§81a", "accelerated skilled worker procedure"),
      VISA_FEE,
      FAST_TRACK_FEE,
      {
        name: "Visa for vocational training",
        publisher: MIIG,
        url: "https://www.make-it-in-germany.com/en/visa-residence/types/vocational-training",
      },
      ANABIN,
      RECOGNITION,
      CONSULAR_PORTAL,
    ],
    related: [
      "germany-opportunity-card-guide",
      "germany-eu-blue-card-from-nigeria",
      "uk-student-visa-from-nigeria",
    ],
  },
  {
    slug: "germany-eu-blue-card-from-nigeria",
    route: "de-blue-card",
    country: "DE",
    countryName: "Germany",
    title: "EU Blue Card Germany from Nigeria: steps and salary",
    description:
      "Get the EU Blue Card for Germany from Nigeria: degree recognition, the 2026 salary thresholds, the visa steps, fees, and settlement in 21 or 27 months.",
    excerpt:
      "For graduates with a German job offer. Degree recognition, the 2026 salary thresholds, every visa step, and the fast road to settlement.",
    keywords: [
      "EU Blue Card Germany Nigeria",
      "Blue Card salary 2026",
      "anabin degree recognition",
      "Germany work visa Nigeria",
      "Blue Card settlement permit",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: true,
    intro: [
      "The EU Blue Card is Germany's residence permit for university graduates with a job offer that matches their degree and pays above a set salary. It doesn't need a labour-market test for most jobs and leads to a settlement permit in as little as 21 months.",
      "The two things to get right are your degree's recognition and the salary on your contract.",
    ],
    glance: [
      { label: "Who it's for", value: "Graduates with a qualifying job offer in Germany" },
      {
        label: "Salary (2026)",
        value: "€50,700 a year, or €45,934.20 in shortage jobs and for recent graduates",
      },
      { label: "Degree", value: "Recognised, or comparable to a German degree" },
      { label: "Visa fee", value: "€75" },
      { label: "Settlement", value: "After 27 months, or 21 months with B1 German" },
    ],
    steps: [
      {
        title: "Check your degree's recognition",
        text: "Look up your university and degree in anabin. If the university is listed as 'H+' and your degree type is shown as equivalent, that's usually enough. Otherwise, apply to the Central Office for Foreign Education (ZAB) for a Statement of Comparability. Regulated professions such as medicine also need a licence to practise.",
      },
      {
        title: "Get a job offer that matches your degree",
        text: "The job must be appropriate to your qualification. Apply directly to German employers or through their careers pages.",
      },
      {
        title: "Make sure the salary meets the threshold",
        text: "The gross annual salary must be at least 50% of the pension insurance contribution ceiling, which is €50,700 for 2026. A lower threshold of 45.3% (€45,934.20 for 2026) applies to shortage occupations and to graduates who finished their degree no more than 3 years ago; these need the Federal Employment Agency's approval.",
        points: [
          "Shortage occupations include IT, engineering, the natural sciences, mathematics, medicine and nursing professionals, and teaching.",
          "IT specialists without a degree may qualify with at least 3 years of relevant experience in the last 7 years.",
        ],
      },
      {
        title: "Consider the accelerated procedure",
        text: "Your employer can apply to the local foreigners authority, on your behalf, for the accelerated skilled worker procedure. The authority handles recognition and the Federal Employment Agency's approval, then tells the embassy to expect you. The fee is €411.",
      },
      {
        title: "Apply for the national (D) visa",
        text: "Apply to the German mission responsible for you in Nigeria, or online through the Consular Services Portal if your visa type is offered there. Bring the documents below. The visa fee is €75.",
      },
      {
        title: "Arrive and collect your Blue Card",
        text: "Register your address and apply for the Blue Card itself at the local foreigners authority before your entry visa expires.",
      },
    ],
    documents: [
      "A valid passport",
      "Your signed employment contract or binding job offer, showing the salary",
      "Your degree certificate and transcript, with anabin printout or ZAB Statement of Comparability",
      "A licence to practise if your profession is regulated in Germany",
      "Your CV",
      "Health insurance",
      "The pre-approval from the foreigners authority if your employer used the accelerated procedure",
    ],
    costs: [
      { item: "National (D) visa", amount: "€75" },
      {
        item: "Accelerated skilled worker procedure (optional)",
        amount: "€411",
        note: "Usually paid by the employer",
      },
      {
        item: "ZAB Statement of Comparability",
        amount: "Set by ZAB",
        note: "Only if anabin doesn't cover your degree",
      },
    ],
    costNote: "Fees from the Residence Ordinance (sections 46 and 47).",
    sections: [
      {
        heading: "The road to settlement",
        paragraphs: [
          "Blue Card holders can get a settlement permit after 27 months of Blue Card employment with pension contributions and basic German (A1). With B1 German, it's 21 months.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the EU Blue Card salary in Germany for 2026?",
        answer:
          "€50,700 gross a year in general, and €45,934.20 for shortage occupations and for people who graduated within the last 3 years.",
      },
      {
        question: "Do I need to speak German for a Blue Card?",
        answer:
          "Not for the Blue Card itself, unless your job requires it. German does speed up settlement: 21 months with B1 instead of 27 months with A1.",
      },
      {
        question: "Is my Nigerian degree recognised in Germany?",
        answer:
          "Check anabin. If your university is rated 'H+' and the degree is listed as equivalent, it usually is. If not, ask ZAB for a Statement of Comparability.",
      },
      {
        question: "Can my family join me?",
        answer:
          "Yes, Blue Card holders can bring their spouse and children. They apply for family reunification visas.",
      },
    ],
    sources: [
      law("§18g", "EU Blue Card"),
      law("§18c", "settlement permit for skilled workers"),
      law("§81a", "accelerated skilled worker procedure"),
      VISA_FEE,
      FAST_TRACK_FEE,
      {
        name: "EU Blue Card",
        publisher: MIIG,
        url: "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card",
      },
      ANABIN,
      RECOGNITION,
      CONSULAR_PORTAL,
    ],
    related: [
      "germany-opportunity-card-guide",
      "germany-ausbildung-visa-from-nigeria",
      "uk-skilled-worker-visa-from-nigeria",
    ],
  },
  {
    slug: "germany-opportunity-card-guide",
    route: "de-opportunity-card",
    country: "DE",
    countryName: "Germany",
    title: "Germany Opportunity Card (Chancenkarte): how to apply",
    description:
      "Germany's Opportunity Card (Chancenkarte) from Nigeria: who qualifies, the 6-point system, language rules, working 20 hours a week, and the steps.",
    excerpt:
      "Move to Germany to look for work for up to a year. The points table, language rules, what you can do while searching, and how to apply.",
    keywords: [
      "Germany Opportunity Card",
      "Chancenkarte requirements",
      "Chancenkarte points",
      "Germany job seeker visa Nigeria",
      "Opportunity Card Nigeria",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: false,
    intro: [
      "The Opportunity Card (Chancenkarte) is a residence permit to look for work in Germany for up to one year. You don't need a job offer to apply. While you search, you can work part-time and try out jobs.",
      "You qualify either as a fully recognised skilled worker, or by meeting the basic requirements and scoring at least 6 points.",
    ],
    glance: [
      { label: "Who it's for", value: "Qualified people who want to job-hunt in Germany" },
      { label: "Valid for", value: "Up to 1 year" },
      { label: "Points needed", value: "6 (unless your qualification is fully recognised)" },
      { label: "Language", value: "German A1 or English B2" },
      { label: "Work allowed", value: "Up to 20 hours a week, plus 2-week trial jobs" },
    ],
    steps: [
      {
        title: "Check the basic requirements",
        text: "Unless your qualification is fully recognised in Germany, you need a university degree, or a vocational qualification of at least 2 years, that is state-recognised in the country where you got it. You also need basic German (A1) or English at B2. A competent German body must confirm your qualification, which for degrees usually means anabin or a ZAB statement.",
      },
      {
        title: "Count your points",
        text: "You need at least 6 points from the table below. Partial recognition of your qualification in Germany gives the most.",
        points: [
          "Partial recognition of your qualification in Germany: 4 points",
          "German B2: 3 points (B1: 2 points; A2: 1 point)",
          "English C1: 1 point",
          "5 years of relevant work experience in the last 7 years: 3 points (2 years in the last 5: 2 points)",
          "Qualification in a shortage occupation group: 1 point",
          "Age 35 or under: 2 points (over 35 and up to 40: 1 point)",
          "At least 6 months' legal stay in Germany in the last 5 years: 1 point",
          "Spouse or partner also qualifies and applies with you: 1 point",
        ],
      },
      {
        title: "Show you can support yourself",
        text: "Your living costs must be covered for your stay, usually with a blocked account or a part-time job contract. The German mission states the current monthly amount.",
      },
      {
        title: "Apply for the national (D) visa",
        text: "Apply to the German mission responsible for you in Nigeria, or online through the Consular Services Portal if the Opportunity Card is offered there. The visa fee is €75.",
      },
      {
        title: "Search, work part-time, and switch",
        text: "In Germany, you can work up to 20 hours a week on average and do trial jobs of up to 2 weeks each with potential employers. When you find a qualified job, switch to a work permit such as the EU Blue Card.",
      },
    ],
    documents: [
      "A valid passport",
      "Your degree or vocational certificate, with anabin printout, ZAB statement or recognition notice",
      "Proof of German (A1+) or English (B2+)",
      "Evidence for each point you claim (work references, language certificates)",
      "Proof that your living costs are covered (blocked account or job contract)",
      "Health insurance",
    ],
    costs: [
      { item: "National (D) visa", amount: "€75" },
      { item: "Blocked account", amount: "The monthly amount set by the German mission" },
      { item: "Recognition or ZAB statement", amount: "Set by the issuing body" },
    ],
    costNote: "Visa fee from the Residence Ordinance (section 46).",
    sections: [
      {
        heading: "Extending the Opportunity Card",
        paragraphs: [
          "If you get a job offer for qualified work but don't yet meet the requirements for another work permit, the card can be extended as a follow-up Opportunity Card for up to 2 years, with the Federal Employment Agency's approval.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many points do I need for the Chancenkarte?",
        answer:
          "At least 6, unless your qualification is fully recognised in Germany, in which case you don't need points.",
      },
      {
        question: "Can I work with an Opportunity Card?",
        answer:
          "Yes, up to 20 hours a week on average, plus trial jobs of up to 2 weeks each with potential employers.",
      },
      {
        question: "Do I need to speak German?",
        answer:
          "You need at least basic German (A1) or English at B2. Better German earns extra points.",
      },
      {
        question: "How long does the Opportunity Card last?",
        answer:
          "Up to 1 year. It can be extended for up to 2 years if you find qualified work and meet the conditions.",
      },
    ],
    sources: [
      law("§20a", "Opportunity Card"),
      law("§20b", "points for the Opportunity Card"),
      law("Annex", "points table"),
      VISA_FEE,
      {
        name: "Opportunity Card",
        publisher: MIIG,
        url: "https://www.make-it-in-germany.com/en/visa-residence/types/job-search-opportunity-card",
      },
      ANABIN,
      RECOGNITION,
      CONSULAR_PORTAL,
    ],
    related: ["germany-eu-blue-card-from-nigeria", "germany-ausbildung-visa-from-nigeria"],
  },
];
