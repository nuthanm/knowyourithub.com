export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  /** Shown after the list. */
  after?: string;
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  updated: string;
  intro: string;
  sections: GuideSection[];
};

const UPDATED = "2026-12-22";

export const GUIDES: Guide[] = [
  {
    slug: "product-vs-service-vs-hybrid",
    title: "Product, service or hybrid company: what actually changes for you",
    description:
      "How product-based, service-based and hybrid companies differ in daily work, growth, pay structure and risk, and which questions matter before you apply.",
    updated: UPDATED,
    intro:
      "The label describes how a company earns money. That one fact shapes who sets your deadlines, how long you stay with the same code and what your manager is measured on. It does not tell you whether a company is good.",
    sections: [
      {
        heading: "The difference in one question",
        paragraphs: [
          "Ask who pays for the work your team does. In a product company, many customers pay for the same thing, so the team improves one product over years. In a service company, a specific client pays for a specific piece of work, so the team delivers what that client's contract describes. In a hybrid company both happen, usually in different departments.",
          "Everything else people say about the two types follows from that. A product team can delay a release to fix a design problem because no single client is waiting for it. A service team often cannot, because the date is in the contract. On the other hand, a service team can show finished work to a real client within months, while a product team may spend a year on something that gets cancelled.",
        ],
      },
      {
        heading: "What a normal week looks like",
        list: [
          "Product: planning around a roadmap, changing code that has existed for years, looking at usage numbers, and being responsible when something breaks in production.",
          "Service: calls with the client, estimates, status updates, work in the client's tools and rules, and a new project when the current one ends.",
          "Hybrid: whichever of these your team does. Two people with the same job title in the same office can have completely different weeks.",
        ],
      },
      {
        heading: "How you grow in each",
        paragraphs: [
          "Product work tends to build depth. You see the results of your own decisions a year later, including the bad ones, and that teaches design in a way a short project cannot. The risk is becoming an expert in one internal system that nobody outside the company uses.",
          "Service work tends to build range. You see several industries, codebases and ways of working, and you learn to explain technical choices to people who are paying for them. The risk is that each project uses only a thin slice of your skills, or that you are assigned to a technology you did not choose.",
          "Neither risk is certain. In both cases the team matters more than the label, which is why the label should be your first filter and not your final answer.",
        ],
      },
      {
        heading: "Pay, stability and bench time",
        paragraphs: [
          "Product companies more often include shares or stock options in an offer. Treat those separately from salary: find out when they vest and whether they can be sold at all. Service companies more often use fixed grades with yearly revisions, which is predictable but can be slow.",
          "Stability works differently too. A service company can move you to another client when a project ends, and the gap between projects is called the bench. Ask how long people usually stay on it and what happens then. A product company has no bench, but if the product is closed, the whole team may be affected at once.",
        ],
      },
      {
        heading: "Which one should you pick?",
        list: [
          "You want to go deep into one system and own it: lean towards product.",
          "You are still finding out which industry or technology you like: a service company lets you sample more of them.",
          "You like working directly with clients: service and consulting teams offer this from the start.",
          "You are looking at a hybrid company: ignore the company label and ask about the team.",
        ],
        after:
          "If two offers are otherwise equal, choose the one where you can name your manager, your team and the first thing you will work on. Clear answers to those tell you more than any label.",
      },
    ],
  },
  {
    slug: "how-to-check-company-type",
    title: "How to check a company's type yourself in 15 minutes",
    description:
      "A step-by-step way to work out whether a company is product-based, service-based or hybrid using its own website, careers page and annual report.",
    updated: UPDATED,
    intro:
      "Company names and job adverts are poor clues. Many service firms describe themselves as product engineering companies, and many product firms have large consulting teams. These five checks use pages the company publishes itself.",
    sections: [
      {
        heading: "1. Read the main menu, not the slogan",
        paragraphs: [
          "Open the company's website and look at the top menu. A product company usually leads with named products, pricing, documentation or a sign-up button. A service company usually leads with services, industries and case studies. If you see both a products menu with real product names and a services menu with practices such as cloud migration or application support, you may be looking at a hybrid.",
          "Be careful with the word solutions. It is used for both, and on its own it tells you nothing.",
        ],
      },
      {
        heading: "2. Try to buy something",
        paragraphs: [
          "Pretend you are a customer. If you can see a price, start a trial, or ask for a demo of a named product, there is a product. If the only path is to contact sales to discuss your needs, the company probably sells people's time and skill. Large business software often hides its prices, so look for product documentation or release notes as a second sign.",
        ],
      },
      {
        heading: "3. Look at who the customers are",
        paragraphs: [
          "Case studies are useful because of how they are written. We built a claims system for this insurer describes a project. This insurer uses our claims platform describes a product. The first sentence is service work even if the result was software.",
        ],
      },
      {
        heading: "4. Compare the job openings",
        list: [
          "Many roles for product managers, designers and site reliability engineers point to a product organisation.",
          "Roles titled by technology and years of experience, with a client location mentioned, point to project staffing.",
          "Delivery manager, engagement manager and pre-sales roles point to services.",
          "A mix of both, split by business unit, points to a hybrid.",
        ],
      },
      {
        heading: "5. If the company is listed, read how it reports revenue",
        paragraphs: [
          "Listed companies explain where their income comes from in the annual report. Search the document for segment or revenue by. Words such as subscription, licence and platform revenue mean products. Words such as time and material, fixed price, utilisation and headcount mean services. This is the strongest evidence available, because it is audited and not marketing.",
        ],
      },
      {
        heading: "When the signs disagree",
        paragraphs: [
          "Give the most weight to how the company earns money, then to its job openings, and the least to what it says about itself. If it is still unclear, treat it as a hybrid and put the question to the recruiter: does this team work on the company's own product or on client projects?",
          "You can compare your answer with the label in our directory. If you disagree with ours and have an official page that supports you, send it through the Submit request page.",
        ],
      },
    ],
  },
  {
    slug: "how-we-label-companies",
    title: "How we decide a company's label, and where labels fall short",
    description:
      "What the product, service and hybrid labels mean in this directory, how we treat banks, manufacturers and other non-software companies, and the limits of a single label.",
    updated: UPDATED,
    intro:
      "Every profile here carries one of three labels. This page explains what we mean by them, so you can judge when a label is useful and when to look further.",
    sections: [
      {
        heading: "What each label means here",
        list: [
          "Product-based: the company mainly sells things it makes or runs itself, such as software, devices, consumer goods or an online platform.",
          "Service-based: the company mainly sells work or a service done for customers, such as technology projects, consulting, support, finance or logistics.",
          "Hybrid: products and services are both a real part of the business, and neither describes it fairly alone.",
        ],
      },
      {
        heading: "Where the information comes from",
        paragraphs: [
          "We read the company's own pages: what it says it sells, its careers pages, and its products or services pages. A person makes the decision. We do not use anonymous reviews or forum posts, and we leave a fact out when we cannot find an official source for it. Profiles show the date they were last verified, because companies change.",
        ],
      },
      {
        heading: "Companies outside software",
        paragraphs: [
          "The directory also covers manufacturers, retailers, banks and healthcare companies, because they hire many technology people. For these companies the label describes the business, not the IT department. A food maker is product-based because it sells food, but its technology team supports factories, stores and internal systems.",
          "If you are applying for a technology role at one of these companies, ask whether the team builds software in-house or manages outside vendors. That difference will affect your work more than our label does.",
        ],
      },
      {
        heading: "What a label cannot tell you",
        list: [
          "Whether a particular team is well run.",
          "How much you will be paid.",
          "Which technology you will use.",
          "Whether the company is hiring now.",
        ],
        after:
          "We do not rank companies, and no company is better because of its label.",
      },
      {
        heading: "Corrections",
        paragraphs: [
          "Labels can be wrong or out of date, especially after a merger or a sale. If you spot one, use Submit request and include a link to an official page. We check it before changing the profile.",
        ],
      },
    ],
  },
  {
    slug: "first-job-product-or-service",
    title: "Choosing your first IT job: product or service company?",
    description:
      "A practical guide for freshers comparing a first offer from a product company and a service company, including training, bonds, project allocation and how to avoid getting stuck.",
    updated: UPDATED,
    intro:
      "Freshers are often told that a product company is always better. It is not that simple. What matters in your first two years is how much real work you do, who reviews it and whether you can explain it afterwards.",
    sections: [
      {
        heading: "What each usually offers a fresher",
        paragraphs: [
          "Large service companies hire in big batches and usually begin with structured training. You learn alongside many other new joiners, then get allocated to a project. The good side is a gentle start and a wide choice of later projects. The weak side is that allocation follows business demand, so you may not get the technology you trained in.",
          "Product companies hire fewer freshers and often put them straight into a team. You touch real code sooner and get closer review. The weak side is less formal training, a harder interview, and fewer places to move if the team does not suit you.",
        ],
      },
      {
        heading: "Read the offer before comparing salaries",
        list: [
          "Fixed pay and total package are different numbers. Compare the fixed monthly amount first.",
          "Check for a service agreement or bond: how long it lasts, what you would owe and from which date it counts.",
          "Look for the notice period. A long one can make your next move harder.",
          "Check whether the joining date is confirmed or depends on business needs.",
          "Ask about the work location and shifts, and whether you can be moved.",
        ],
      },
      {
        heading: "Signs of a good first role",
        paragraphs: [
          "A good first role has someone who will review your work every week, a task that reaches real users within a few months, and people one or two years ahead of you who are willing to talk. You can find out about all three by asking for a short call with someone on the team. A company that agrees to this is telling you something useful, and so is one that refuses.",
        ],
      },
      {
        heading: "If you start in a service company",
        list: [
          "Ask for development or automation work early, and put the request in writing politely.",
          "If you are placed on support work, automate one repeated task. It is the best interview story support work can give you.",
          "Keep your own notes on problems you solved, without copying any client code or data.",
          "Review your position every six months: what can you do now that you could not do before?",
        ],
      },
      {
        heading: "If you start in a product company",
        list: [
          "Learn how the product makes money, not just how the code works.",
          "Read old design documents and ask why other options were rejected.",
          "Keep your general skills fresh, so you are not limited to one internal framework.",
        ],
      },
      {
        heading: "Your first job is not your last chance",
        paragraphs: [
          "People move between the two types throughout their careers. If you have only one offer and the terms are fair, taking it and learning seriously is usually better than waiting a year for a particular kind of company.",
        ],
      },
    ],
  },
  {
    slug: "interview-questions-to-ask-employer",
    title: "Questions to ask in an interview to find out what the work is really like",
    description:
      "Specific questions for recruiters and hiring managers that reveal whether you will work on a product or a client project, with what good and vague answers sound like.",
    updated: UPDATED,
    intro:
      "Most interviews end with: do you have any questions for us? This is the best moment to find out which kind of work you would really do. Pick three or four of these. You do not need them all.",
    sections: [
      {
        heading: "Questions for the recruiter",
        list: [
          "Is this role for the company's own product or for a client project?",
          "Has the team or project already been decided, or will I be allocated after joining?",
          "Is there a bond, a probation period or a notice period I should know about?",
          "Which office would I work from, and how many days a week?",
        ],
        after:
          "Recruiters may not know the technical details, but they do know whether a role is tied to a named team. If the answer is that allocation happens later, ask what decides it.",
      },
      {
        heading: "Questions for the hiring manager",
        list: [
          "What would you like me to have finished after three months?",
          "What did the last person who joined this team work on first?",
          "Who decides what the team builds next?",
          "How does a change get from a developer's machine to users?",
          "What is the most annoying part of the current system?",
        ],
        after:
          "The last question often gets the most honest answer. Every system has an annoying part, and a manager who can describe it knows the work well.",
      },
      {
        heading: "Extra questions for a service company",
        list: [
          "How long do people usually stay on one project?",
          "What happens between projects?",
          "Can I say which technology or industry I prefer, and how often is that possible?",
          "Would I work directly with the client?",
        ],
      },
      {
        heading: "Extra questions for a product company",
        list: [
          "Who are the main users, and how does the team hear from them?",
          "Is there an on-call rota, and how often is someone called at night?",
          "What was released in the last three months?",
          "If shares are part of the offer, how do they vest and can they be sold?",
        ],
      },
      {
        heading: "How to read the answers",
        paragraphs: [
          "Good answers contain names, dates and examples: we moved the payments page to the new design in October, and the next step is refunds. Vague answers contain only adjectives: exciting, dynamic, cutting-edge. One vague answer means little. If every answer is vague, assume the team has not been decided yet.",
          "Write down what you are told and compare it with your offer letter. If something important is missing from the letter, such as the location or role, ask for it by email before you accept.",
        ],
      },
    ],
  },
  {
    slug: "moving-from-service-to-product",
    title: "Moving from a service company to a product company",
    description:
      "How to present client project experience to a product company, which gaps to close first and how to plan the move without resigning too early.",
    updated: UPDATED,
    intro:
      "The move is common and does not require starting again. The hard part is usually not skill. It is describing project work in a way that a product team recognises.",
    sections: [
      {
        heading: "What product teams look for",
        paragraphs: [
          "Product interviewers want to know whether you can own something. That means understanding why it was built, making a sensible choice between options, and dealing with the results after release. Client projects contain all of this, but service résumés often hide it behind lists of technologies and team sizes.",
        ],
      },
      {
        heading: "Rewrite your project descriptions",
        paragraphs: [
          "Replace the responsibility with a problem, your decision and the result. Compare these two lines about the same work:",
        ],
        list: [
          "Before: Responsible for development and support of the order module using Java and SQL.",
          "After: Order search was timing out for large customers. I found the slow query, compared an index with a cache, chose the index because the data changed often, and the timeouts stopped.",
        ],
        after:
          "Only use results you can explain and defend. Do not name a client or share figures if your contract does not allow it. A retail client is enough.",
      },
      {
        heading: "Close the most common gaps",
        list: [
          "Data structures and problem solving: many product companies still test these, so practise regularly for a few weeks and not only the night before.",
          "System design: take one system you have worked on and explain how you would handle ten times the traffic.",
          "Testing and deployment: if another team handled these on your project, build and release something small on your own.",
          "Product thinking: choose an app you use, and explain one thing you would change and how you would check that it worked.",
        ],
      },
      {
        heading: "Hybrid companies can be a good step",
        paragraphs: [
          "Companies that have both a platform and a delivery business may value client experience more than a pure product company does. Before you accept, confirm in writing which side of the business the role is in. Your next move depends on the work you do there, not on the company's reputation.",
        ],
      },
      {
        heading: "Plan the timing",
        list: [
          "Check your notice period and any bond before you start interviewing.",
          "Ask for a move to a development-heavy project now. Even if the job search takes longer than you hoped, the experience helps.",
          "Start with a few companies you would like but do not depend on, and use those interviews to learn.",
          "Do not resign before you have a written offer.",
        ],
      },
      {
        heading: "Check that you want the change",
        paragraphs: [
          "If you like variety, client contact and starting new things, a better service company or a consulting role may suit you more than a product team. Moving away from a bad project is a good reason to change jobs, but it is not by itself a reason to change company type.",
        ],
      },
    ],
  },
];

export function getGuide(slug: string) {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function getReadingMinutes(guide: Guide) {
  const text = [
    guide.intro,
    ...guide.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? []), s.after ?? ""]),
  ].join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

export function formatGuideDate(value: string) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
