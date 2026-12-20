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
    title: "Ausbildung in Germany from Nigeria: complete 2026 guide",
    description:
      "The complete Ausbildung guide for Nigerians: German level, finding and applying to training places, the contract, the visa application, pay, and staying after.",
    excerpt:
      "Get paid to train as a nurse or technician in Germany. Where to find training places, how to apply, every visa step with the official links, and what happens after.",
    keywords: [
      "Ausbildung Germany Nigeria",
      "vocational training visa Germany",
      "how to apply for Ausbildung",
      "nursing Ausbildung requirements",
      "Ausbildung German B2",
      "Pflegefachkraft Ausbildung",
    ],
    published: "2026-12-20",
    updated: "2026-12-20",
    featured: true,
    intro: [
      "An Ausbildung is Germany's vocational training. In the dual system you sign a training contract with an employer, learn on the job and attend a vocational school (Berufsschule), usually for two to three and a half years. You are paid a training allowance every month and pay no tuition.",
      "Nursing (Pflegefachfrau or Pflegefachmann) is the best-known path for Nigerians, but trades, hospitality, logistics and IT jobs train this way too. The visa is a residence permit for vocational training under [section 16a of the Residence Act](https://www.gesetze-im-internet.de/aufenthg_2004/__16a.html). This guide walks you through every stage, from your first German lesson to staying as a skilled worker, with the official link for each action.",
    ],
    glance: [
      {
        label: "Who it's for",
        value: "School leavers and career changers with a German training contract",
      },
      { label: "German", value: "B1 by law; nursing and many employers ask for B2" },
      { label: "Pay", value: "A monthly training allowance from your employer" },
      { label: "Tuition", value: "None" },
      { label: "Side work allowed", value: "Up to 20 hours a week" },
      { label: "Visa fee", value: "€75" },
      { label: "After you qualify", value: "Up to 18 months to find a skilled job" },
    ],
    steps: [
      {
        title: "Choose your training occupation",
        text: "Pick the occupation first, because it decides the German level, the school certificate you need and where you'll look for places. Browse current vacancies on the [Federal Employment Agency's job search with the Ausbildung filter](https://www.arbeitsagentur.de/jobsuche/suche?angebotsart=4) to see which fields are hiring and what they ask for.",
        points: [
          "Nursing is a 3-year full-time training (up to 5 years part-time) combining classes at a nursing school with practical placements, under [section 6 of the Nursing Professions Act](https://www.gesetze-im-internet.de/pflbg/__6.html).",
          "Most other occupations follow the dual system: an employer trains you and you attend a vocational school one or two days a week.",
        ],
      },
      {
        title: "Learn German to B1, and ideally B2",
        text: "By law you need sufficient German (B1) unless your training provider has tested your German or you'll attend a preparatory language course. In practice nursing schools and most employers ask for B2, so aim for it from the start. Book classes and the exam at the [Goethe-Institut Nigeria](https://www.goethe.de/ins/ng/en/), whose certificates German missions and employers accept.",
        points: [
          "Budget several months per level. Going from zero to B2 commonly takes a year or more of steady study.",
          "Put your certificate level in every application: it is the first thing employers check.",
        ],
      },
      {
        title: "Check that your school certificate qualifies",
        text: "Your WAEC or NECO SSCE is compared with German school qualifications. Look it up in [anabin](https://anabin.kmk.org/), the database of the Central Office for Foreign Education, or ask that office for a [certificate evaluation (Zeugnisbewertung)](https://zab.kmk.org/de/zeugnisbewertung) if your employer or school wants one.",
        points: [
          "For nursing, the law asks for a school-leaving certificate equivalent to Germany's intermediate qualification, or a lower one plus a completed vocational qualification ([Nursing Professions Act, section 11](https://www.gesetze-im-internet.de/pflbg/__11.html)).",
          "Get certified copies and sworn German translations of your certificates now. You'll need them for applications and for the visa.",
        ],
      },
      {
        title: "Find training places and apply",
        text: "Apply directly to employers. These are the official places to search:",
        points: [
          "The [Federal Employment Agency's Ausbildung search](https://www.arbeitsagentur.de/jobsuche/suche?angebotsart=4): the largest list of training places in Germany.",
          "The [IHK apprenticeship exchange (Lehrstellenbörse)](https://www.ihk-lehrstellenboerse.de/) from the Chambers of Commerce, for commercial and technical occupations.",
          "[pflegeausbildung.net](https://www.pflegeausbildung.net/), the federal government's site on nursing training, to find nursing schools and training providers.",
          "[Make it in Germany's job listings](https://www.make-it-in-germany.com/en/working-in-germany/job-listings), which show employers looking for international applicants.",
          "The Federal Employment Agency's [International Placement Services (ZAV)](https://www.arbeitsagentur.de/vor-ort/zav/), which places foreign candidates with German employers.",
        ],
      },
      {
        title: "Send a German application and prepare for interviews",
        text: "A German application (Bewerbung) is a cover letter, a tabular CV (Lebenslauf) and your certificates, all in German and sent as one PDF. Interviews are usually by video. Expect questions in German about why you chose the occupation and why Germany.",
        points: [
          "Never pay an agent for a 'guaranteed' training place. Real employers don't charge you for a contract.",
        ],
      },
      {
        title: "Sign your training contract",
        text: "Once an employer offers you a place, you sign a training contract (Ausbildungsvertrag). It sets out the occupation, start date, length, working hours and your monthly training allowance. The visa is issued for this specific contract.",
        points: [
          "In nursing you sign with the training provider (usually a hospital or care home), which must pay you an appropriate allowance for the whole training ([Nursing Professions Act, section 19](https://www.gesetze-im-internet.de/pflbg/__19.html)).",
          "Other occupations are covered by a statutory minimum training allowance that rises in each year of training ([Vocational Training Act, section 17](https://www.gesetze-im-internet.de/bbig_2005/__17.html)).",
        ],
      },
      {
        title: "Get the employment agency's approval, or use the fast track",
        text: "For in-company training the Federal Employment Agency usually has to approve the training place, which the mission requests when you apply. To speed things up, your employer can apply to its local foreigners authority for the [accelerated skilled worker procedure](https://www.gesetze-im-internet.de/aufenthg_2004/__81a.html), which also covers vocational training. The authority gets the approval in advance and the embassy then gives you an appointment within weeks. The fee is €411, usually paid by the employer.",
      },
      {
        title: "Show you can support yourself",
        text: "Your living costs must be covered for the whole stay. Your training allowance counts. If it is below the amount the German mission requires, you'll need to top it up, for example with a blocked account (Sperrkonto) or a formal declaration of commitment from a sponsor in Germany. Check the current amount on the [German Embassy in Nigeria's website](https://nigeria.diplo.de/ng-en) before you apply.",
      },
      {
        title: "Apply for the national (D) visa",
        text: "Apply online through the Federal Foreign Office's [Consular Services Portal](https://digital.diplo.de/visa): create an account, choose the visa for vocational training, upload your documents and pay. If your visa type isn't offered there, follow the appointment instructions on the [German Embassy in Nigeria's website](https://nigeria.diplo.de/ng-en). The national visa fee is €75.",
        points: [
          "You'll give fingerprints and your passport at the embassy in Abuja or the Consulate General in Lagos.",
          "Book your appointment as soon as you have the contract. Waiting times can be long unless you used the accelerated procedure.",
        ],
      },
      {
        title: "Arrive, register and get your residence permit",
        text: "Register your address at the local residents' office (Bürgeramt) within two weeks of moving in ([Federal Registration Act, section 17](https://www.gesetze-im-internet.de/bmg/__17.html)). Then apply for your residence permit for vocational training at the foreigners authority (Ausländerbehörde) before your visa expires, and join statutory health insurance through your employer.",
      },
    ],
    documents: [
      "A valid passport",
      "The completed visa application from the [Consular Services Portal](https://digital.diplo.de/visa)",
      "Your signed training contract (Ausbildungsvertrag)",
      "Proof of German, such as a [Goethe-Institut](https://www.goethe.de/ins/ng/en/) certificate, unless your provider tested your German",
      "Your WAEC or NECO certificate with a sworn German translation, plus the [ZAB evaluation](https://zab.kmk.org/de/zeugnisbewertung) if asked",
      "A German CV and cover letter",
      "Proof that your living costs are covered (training allowance, plus a blocked account or sponsor if needed)",
      "Health insurance for the start of your stay",
      "The Federal Employment Agency's approval or the pre-approval from the accelerated procedure, where you have it",
    ],
    costs: [
      { item: "National (D) visa", amount: "€75" },
      {
        item: "Accelerated skilled worker procedure (optional)",
        amount: "€411",
        note: "Usually paid by the employer",
      },
      { item: "German course and exam to B1/B2", amount: "Varies by provider" },
      {
        item: "Sworn translations and certified copies",
        amount: "Varies by translator",
      },
      {
        item: "Blocked account top-up",
        amount: "Only if your training pay is below the required amount",
      },
    ],
    costNote:
      "Visa and fast-track fees from the [Residence Ordinance, sections 46](https://www.gesetze-im-internet.de/aufenthv/__46.html) [and 47](https://www.gesetze-im-internet.de/aufenthv/__47.html).",
    sections: [
      {
        heading: "Dual training or school-based training?",
        paragraphs: [
          "In dual training you are an employee in training from day one: the employer pays you and you spend most of your week at work. School-based training (for example some health and social care occupations) is mainly at a vocational school, and not all of it is paid.",
          "Nursing is a mix: theory at a state or state-recognised nursing school, and practical training that makes up the larger part, with an allowance throughout. For the visa, look for paid training, because the allowance is how most people show they can support themselves.",
        ],
      },
      {
        heading: "Looking for a training place from inside Germany",
        paragraphs: [
          "If you are under 35, have a school certificate that qualifies you, sufficient German (usually B2) and can support yourself, you can get a permit of up to 9 months to come and look for a training place ([Residence Act, section 17](https://www.gesetze-im-internet.de/aufenthg_2004/__17.html)). You can also do trial work while you look.",
          "Another route is the [Opportunity Card](/ai/articles/germany-opportunity-card-guide), which lets you search for work or training with up to 20 hours a week of side work.",
        ],
      },
      {
        heading: "Working alongside your training",
        paragraphs: [
          "Your residence permit allows up to 20 hours a week of work unrelated to your training. The permit also covers a German course that prepares you for the training itself.",
          "If your permit is withdrawn for reasons that aren't your fault, for example because the employer closes, you get up to 6 months to find another training place.",
        ],
      },
      {
        heading: "What happens after you qualify",
        paragraphs: [
          "When you pass your final exam, you are entitled to a residence permit of up to 18 months to find a job that matches your qualification ([Residence Act, section 20](https://www.gesetze-im-internet.de/aufenthg_2004/__20.html)). Many trainees are kept on by the employer that trained them.",
          "With a job, you switch to a residence permit as a skilled worker with vocational training ([section 18a](https://www.gesetze-im-internet.de/aufenthg_2004/__18a.html)). Because your qualification is German, you can get a settlement permit after just 2 years as a skilled worker ([section 18c](https://www.gesetze-im-internet.de/aufenthg_2004/__18c.html)).",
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
        question: "Where do I apply for Ausbildung places?",
        answer:
          "Directly to employers. Search the [Federal Employment Agency's Ausbildung listings](https://www.arbeitsagentur.de/jobsuche/suche?angebotsart=4), the [IHK Lehrstellenbörse](https://www.ihk-lehrstellenboerse.de/) and, for nursing, [pflegeausbildung.net](https://www.pflegeausbildung.net/).",
      },
      {
        question: "Where do I apply for the Ausbildung visa?",
        answer:
          "Online through the [Consular Services Portal](https://digital.diplo.de/visa), or by appointment with the German Embassy in Abuja or the Consulate General in Lagos as explained on the [embassy's website](https://nigeria.diplo.de/ng-en).",
      },
      {
        question: "Do I get paid during an Ausbildung?",
        answer:
          "Yes. Your employer pays a training allowance every month, and you pay no tuition. The allowance counts towards proving you can support yourself.",
      },
      {
        question: "Is there an age limit?",
        answer:
          "There is no age limit for the training visa itself. The permit to come and look for a training place is only for people under 35.",
      },
      {
        question: "Can I stay in Germany after my Ausbildung?",
        answer:
          "Yes. You can get up to 18 months to find a matching job, then a residence permit as a skilled worker, and a settlement permit after 2 years of skilled work.",
      },
    ],
    sources: [
      law("§16a", "vocational training"),
      law("§17", "looking for a training place"),
      law("§18a", "skilled workers with vocational training"),
      law("§20", "looking for work after training"),
      law("§18c", "settlement permit for skilled workers"),
      law("§81a", "accelerated skilled worker procedure"),
      VISA_FEE,
      FAST_TRACK_FEE,
      {
        name: "Nursing Professions Act §6, §11 and §19: length, entry requirements and allowance",
        publisher: LAW,
        url: "https://www.gesetze-im-internet.de/pflbg/__11.html",
      },
      {
        name: "Vocational Training Act §17: training allowance",
        publisher: LAW,
        url: "https://www.gesetze-im-internet.de/bbig_2005/__17.html",
      },
      {
        name: "Federal Registration Act §17: registering your address",
        publisher: LAW,
        url: "https://www.gesetze-im-internet.de/bmg/__17.html",
      },
      {
        name: "Visa for vocational training",
        publisher: MIIG,
        url: "https://www.make-it-in-germany.com/en/visa-residence/types/vocational-training",
      },
      {
        name: "Job search: training places (Ausbildung)",
        publisher: "Federal Employment Agency (Bundesagentur für Arbeit)",
        url: "https://www.arbeitsagentur.de/jobsuche/suche?angebotsart=4",
      },
      ANABIN,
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
        text: "Look up your university and degree in [anabin](https://anabin.kmk.org/). If the university is listed as 'H+' and your degree type is shown as equivalent, that's usually enough. Otherwise, apply to the [Central Office for Foreign Education (ZAB)](https://zab.kmk.org/en) for a Statement of Comparability. Regulated professions such as medicine also need a licence to practise: the [Recognition in Germany finder](https://www.anerkennung-in-deutschland.de/html/en/index.php) tells you which authority grants it.",
      },
      {
        title: "Get a job offer that matches your degree",
        text: "The job must be appropriate to your qualification. Apply directly to German employers, or search [Make it in Germany's job listings](https://www.make-it-in-germany.com/en/working-in-germany/job-listings) and the [Federal Employment Agency's job search](https://www.arbeitsagentur.de/jobsuche/).",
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
        text: "Your employer can apply to the local foreigners authority, on your behalf, for the [accelerated skilled worker procedure](https://www.gesetze-im-internet.de/aufenthg_2004/__81a.html). The authority handles recognition and the Federal Employment Agency's approval, then tells the embassy to expect you. The fee is [€411](https://www.gesetze-im-internet.de/aufenthv/__47.html).",
      },
      {
        title: "Apply for the national (D) visa",
        text: "Apply online through the [Consular Services Portal](https://digital.diplo.de/visa), or follow the appointment instructions on the [German Embassy in Nigeria's website](https://nigeria.diplo.de/ng-en) if your visa type isn't offered there. Bring the documents below. The visa fee is [€75](https://www.gesetze-im-internet.de/aufenthv/__46.html).",
      },
      {
        title: "Arrive and collect your Blue Card",
        text: "Register your address within two weeks of moving in ([Federal Registration Act, section 17](https://www.gesetze-im-internet.de/bmg/__17.html)) and apply for the Blue Card itself at the local foreigners authority before your entry visa expires.",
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
    costNote:
      "Fees from the [Residence Ordinance, sections 46](https://www.gesetze-im-internet.de/aufenthv/__46.html) [and 47](https://www.gesetze-im-internet.de/aufenthv/__47.html).",
    sections: [
      {
        heading: "The road to settlement",
        paragraphs: [
          "Blue Card holders can get a [settlement permit](https://www.gesetze-im-internet.de/aufenthg_2004/__18c.html) after 27 months of Blue Card employment with pension contributions and basic German (A1). With B1 German, it's 21 months.",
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
          "Check [anabin](https://anabin.kmk.org/). If your university is rated 'H+' and the degree is listed as equivalent, it usually is. If not, ask [ZAB](https://zab.kmk.org/en) for a Statement of Comparability.",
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
        text: "Unless your qualification is fully recognised in Germany, you need a university degree, or a vocational qualification of at least 2 years, that is state-recognised in the country where you got it. You also need basic German (A1) or English at B2. A competent German body must confirm your qualification, which for degrees usually means [anabin](https://anabin.kmk.org/) or a [ZAB statement](https://zab.kmk.org/en). For vocational qualifications, use the [Recognition in Germany finder](https://www.anerkennung-in-deutschland.de/html/en/index.php).",
      },
      {
        title: "Count your points",
        text: "You need at least 6 points from the table below, set out in the [Residence Act's points annex](https://www.gesetze-im-internet.de/aufenthg_2004/anlage.html). Partial recognition of your qualification in Germany gives the most.",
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
        text: "Your living costs must be covered for your stay, usually with a blocked account or a part-time job contract. The [German Embassy in Nigeria](https://nigeria.diplo.de/ng-en) states the current monthly amount.",
      },
      {
        title: "Apply for the national (D) visa",
        text: "Apply online through the [Consular Services Portal](https://digital.diplo.de/visa), or by appointment with the German mission responsible for you as explained on the [embassy's website](https://nigeria.diplo.de/ng-en). The visa fee is [€75](https://www.gesetze-im-internet.de/aufenthv/__46.html).",
      },
      {
        title: "Search, work part-time, and switch",
        text: "In Germany, you can work up to 20 hours a week on average and do trial jobs of up to 2 weeks each with potential employers. Look for jobs on [Make it in Germany](https://www.make-it-in-germany.com/en/working-in-germany/job-listings) and the [Federal Employment Agency's job search](https://www.arbeitsagentur.de/jobsuche/). When you find a qualified job, switch to a work permit such as the [EU Blue Card](/ai/articles/germany-eu-blue-card-from-nigeria).",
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
    costNote:
      "Visa fee from the [Residence Ordinance, section 46](https://www.gesetze-im-internet.de/aufenthv/__46.html).",
    sections: [
      {
        heading: "Extending the Opportunity Card",
        paragraphs: [
          "If you get a job offer for qualified work but don't yet meet the requirements for another work permit, the card can be extended as a [follow-up Opportunity Card](https://www.gesetze-im-internet.de/aufenthg_2004/__20a.html) for up to 2 years, with the Federal Employment Agency's approval.",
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
