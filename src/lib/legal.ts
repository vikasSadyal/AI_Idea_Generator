import { COMPANY } from "./company";

// The words of the standard pages. They are drafts: ask a lawyer to read them before you take payments.
// The owner's name and address come from company.ts. Empty ones are left out.
// "facts" are the four tiles beside the title and "short" the summary under it. Keep both in line with "parts".
export type Doc = { title: string; intro: string; parts: [string, string][]; date?: string; facts?: [string, string][]; short?: string[] };
const DATE = "24 December 2026", who = COMPANY.name || "AI Idea Generator";
const reach = COMPANY.email ? `Write to ${COMPANY.email}, or send a message from the Contact page.` : "Send us a message from the Contact page.";

export const ABOUT: Doc = {
  title: "About us", intro: "We help people in India check a business idea before they spend money on it.",
  facts: [["India", "the market we read"], ["132", "subjects researched"], ["0", "made-up reviews or users"], ["₹99", "for the first plan"]],
  parts: [
    ["Why we made it", "Many people build something first and look for customers later. We turned that around. If sellers keep paying to advertise a product for months, people are probably buying it. That can be checked in minutes, before you build anything."],
    ["How it works", "You type an idea. We compare it with 132 subjects we researched in Facebook ads in India, and show a score, the sellers, their prices and the risks. With our Chrome extension you can also run a fresh scan of Facebook ads, Google Search and Google Trends."],
    ["What we promise", "The numbers come from real ads, and we tell you when we have no data. A score is a sign, not a guarantee. We don't sell your ideas or show ads."],
    ["Who runs it", COMPANY.name ? `${COMPANY.name}${COMPANY.address ? `, ${COMPANY.address}` : ""}.` : "AI Idea Generator is made in India by a solo founder."],
  ],
};
export const TERMS: Doc = {
  title: "Terms", intro: `These rules apply when you use AI Idea Generator${COMPANY.name ? `, run by ${COMPANY.name}` : ""}.`, date: DATE,
  facts: [["18+", "or with a parent's permission"], ["Yours", "every idea, report and logo you make"], ["₹", "prices shown before you pay"], ["Never", "renews by itself"]],
  short: ["Use what you make here in your own business. What you type stays yours.", "Scores and AI texts help you decide. They don't promise sales or profit.", "You pay once for a plan. You can stop at any time and ask us to delete your account."],
  parts: [
    ["Who can use it", "You must be 18 or older, or have a parent's permission. One account is for one person."],
    ["What you may do", "Use your reports, texts and logos in your own business. Don't resell access, copy our research in bulk, or try to break or overload the site."],
    ["Your ideas are yours", "We don't own what you type or make here. We store it so you can use it, as the Privacy page explains."],
    ["No promises about results", "Scores and AI texts help you decide. They can be wrong or out of date, and they don't promise sales, profit or customers. Check important things yourself before you spend money. The Disclaimer is part of these terms."],
    ["Plans and payment", "Prices are shown in rupees before you pay. Plans don't renew by themselves. The Refund policy explains when you get money back."],
    ["The Chrome extension", "It opens Facebook, Google and some of your competitors' websites in your own browser when you press scan. Those companies have their own rules, and you use their pages under those rules."],
    ["When the site doesn't work", "We depend on other companies for hosting, login and AI, so the site can be slow or closed for a while. We may change or stop parts of it."],
    ["Closing an account", "You can stop at any time and ask us to delete your account. We can close accounts that break these terms."],
    ["What we are responsible for", "As far as the law allows, we aren't responsible for money you lose because of a decision you made with this site. The most we have to pay is what you paid us in the last 3 months."],
    ["Changes and law", "We can update these terms. The date at the top shows the newest version. Indian law applies."],
    ["Questions", reach],
  ],
};
export const REFUNDS: Doc = {
  title: "Refund policy", intro: "You can get your first payment back within 7 days.", date: DATE,
  facts: [["7 days", "to ask for your first payment back"], ["All of it", "for the ₹99 and ₹499 plans"], ["No reason", "needed when you ask"], ["Never", "charged again by itself"]],
  short: ["Ask within 7 days of your first payment and you get all of it back.", "If we made a mistake with your payment, you get that money back at any time.", "Money goes back to the account you paid from."],
  parts: [
    ["The ₹99 and ₹499 plans", "If it isn't useful to you, ask within 7 days of your first payment. You get all of it back, and you don't have to give a reason."],
    ["Build it for me, ₹19,449", "Before we start building, you get all of it back. After we start, you get back the part for work we haven't done yet. We agree on that part with you in writing."],
    ["Our mistakes", "If you were charged twice, or couldn't use what you paid for because of a fault on our side, you get that money back at any time."],
    ["After 7 days", "Later payments aren't refunded, except for our mistakes. Plans don't renew by themselves, so you won't be charged again without knowing."],
    ["How to ask", `${reach} Tell us the date, the amount and the payment number. The money goes back to the account you paid from. How fast it arrives depends on your bank.`],
  ],
};
export const COOKIES: Doc = {
  title: "Cookie policy", intro: "What this website keeps in your browser, and how to change your choice.", date: DATE,
  facts: [["0", "advertising cookies"], ["Your choice", "to allow counting or not"], ["1 tab", "is all the counting number lasts"], ["Any time", "you can change your mind"]],
  short: ["Some cookies keep you logged in. The site can't work without them.", "We count pages and buttons only if you allow it, and never with your name.", "No ads, and no ad or tracking cookies from other companies."],
  parts: [
    ["Needed, always on", "If you log in, cookies from our login service (their names start with sb-) keep you logged in. Your browser's storage also holds your ideas, your settings, the colour and text size you chose, a key for reading our replies, and your privacy choice. Without these the site can't work."],
    ["Counting, only if you allow it", "A random number for the open browser tab lets us count which pages and buttons are used. It is deleted when you close the tab. It isn't linked to your name, your email or what you type. If you say no, we count nothing."],
    ["Ads", "We don't show ads, and there are no ad or tracking cookies from other companies."],
    ["Google login", "If you choose to log in with Google, Google sets its own cookies on its own pages."],
    ["Paying", "When you press Pay, Razorpay opens its payment window and can set its own cookies to stop fraud."],
    ["Changing your choice", "Press Privacy choices at the bottom of this page. You can also clear this site's data in your browser, but that deletes ideas that are saved only there."],
  ],
};
export const DELIVERY: Doc = {
  title: "Delivery policy", intro: "Everything here is digital. We don't send anything by post.", date: DATE,
  facts: [["Online", "everything we make is digital"], ["₹0", "delivery cost"], ["In writing", "what we build and when, for the ₹19,449 plan"], ["Refund", "if we can't give what you paid for"]],
  short: ["Nothing comes by post. You use it all on this website.", "A paid plan starts after your payment is checked.", "If something doesn't arrive, tell us. We fix it or give the money back."],
  parts: [
    ["Reports and tools", "You use them on this website. A paid plan starts after we have checked your payment, and you see it on your account."],
    ["Build it for me", "We agree with you in writing on what we build and when you get it, before we start. You receive it online."],
    ["If something doesn't arrive", `${reach} If we can't give you what you paid for, you get your money back.`],
  ],
};
export const DISCLAIMER: Doc = {
  title: "Disclaimer", intro: "Our score is a sign, not a promise. Please read this before you spend money.", date: DATE,
  facts: [["A sign", "is what the score is, not a promise"], ["No AI", "decides the score"], ["Dated", "all our research shows its date"], ["Check", "every AI text before you use it"]],
  short: ["A strong score can still fail for you, and a weak one can still work.", "Talk to an expert before a big money, legal or tax decision.", "Our research has a date. The market can change after it."],
  parts: [
    ["Not professional advice", "Nothing here is financial, legal or tax advice. Talk to an expert before a big decision."],
    ["What the score means", "It shows how many sellers keep paying for ads, and for how long. It doesn't show their sales or profit. A strong score can still fail for you, and a weak one can still work."],
    ["Dates and gaps", "Our research has a date, and the market can change after it. We see only ads that Facebook shows to the public, and we can miss sellers."],
    ["AI texts", "AI can make mistakes. Read and check every text before you use it. Check that a name or logo isn't already taken."],
    ["Other companies", "Facebook, Google, ChatGPT, Claude, Gemini, Perplexity and other names belong to their owners. We aren't connected with them, and they don't support or approve this site."],
    ["Calculators and templates", "They use the numbers you type. They help you plan, and they don't replace an accountant or a lawyer."],
  ],
};
export const CONTACT: Doc = {
  title: "Contact", intro: "Ask a question, report a problem or suggest something.",
  facts: [["Any page", "you can write from"], ["No account", "needed to send a message"], ["Same page", "is where our reply shows"], ["Never", "send a password, card number or OTP"]],
  parts: ([
    ["Send a message", "Use the button below. You don't need an account. Our reply shows on the same page, in the same browser."],
    ["Email", COMPANY.email], ["Phone", COMPANY.phone], ["Address", COMPANY.address && `${who}, ${COMPANY.address}`],
    ["Complaints", COMPANY.officer && `${COMPANY.officer}${COMPANY.email ? `, ${COMPANY.email}` : ""}`],
    ["About a payment", "Tell us the date, the amount and the payment number. Never send a password, card number or OTP."],
  ] as [string, string][]).filter(p => p[1]),
};
