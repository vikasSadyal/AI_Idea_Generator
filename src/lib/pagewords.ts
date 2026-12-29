import type { CardItem } from "@/components/PageParts";

// More words for the public pages. Numbers here come from src/data/research.json (Facebook ads in India, 23 December 2026)
// or are plain sums. Never add a number that nobody counted.

export const ABOUT_DO: CardItem[] = [
  ["search", "We read real ads", "We look at ads that sellers in India are paying for right now, and note how long each one has run."],
  ["people", "We count sellers", "Fifty copies of one ad are still one seller. So we group the ads by who pays for them."],
  ["bars", "We score with fixed rules", "The same rules count the ads on Facebook and Google for every idea. AI never decides the number."],
  ["chat", "We say what we don't know", "If we have no data on your subject, the page says so. It doesn't fill the gap with a guess."],
];
export const ABOUT_DONT: CardItem[] = [
  ["lock", "Sell your ideas", "What you type is yours. Other users can't see it, and we don't sell it to anyone."],
  ["megaphone", "Show ads", "There are no ads on this website and no tracking from ad companies."],
  ["trend", "Promise earnings", "A score is a sign that sellers keep paying to advertise. Only paid orders prove the rest."],
  ["heart", "Invent reviews", "We are new. You will see customer stories here when real customers have written them."],
];

export const CONTACT_TOPICS: CardItem[] = [
  ["wallet", "A payment", "Tell us the date, the amount and the payment number. You find all three on the Billing page.", "/refund-policy"],
  ["shield", "A score that looks wrong", "Send us the idea as you typed it and what you expected to see. First look at how we count.", "/method"],
  ["layers", "The Chrome extension", "Most problems go away when you reload the extension and then the page. The steps are here.", "/extension"],
  ["lock", "Your account or data", "You can delete your ideas yourself in Settings. To delete the whole account, write to us.", "/privacy"],
];
export const CONTACT_SEND = ["What you were trying to do", "What happened, in the words you saw on the screen", "Which page it was on", "If you used a phone or a computer"];

// The questions on the FAQ page that aren't on the home page.
export const MORE_FAQ: { group: string; list: [string, string][] }[] = [
  { group: "Paying", list: [
    ["How do I pay?", "On the Billing page, with UPI, a card or net banking. Razorpay takes the payment, so we never see your card or bank details."],
    ["Does a plan renew by itself?", "No. You pay once for 30 days. When it ends, you decide if you want 30 more."],
    ["Can I get my money back?", "Yes. Ask within 7 days of your first payment and you get all of it back. You don't have to give a reason."],
  ] },
  { group: "The score", list: [
    ["What is a good score?", "50 or more. Of the 132 subjects we checked, 35 got there. A low score is normal, and changing the customer or the offer often helps."],
    ["Can a low score still work?", "Yes. Some businesses never advertise on Facebook, so we can't see them. Treat a low score as a reason to test with very little money."],
    ["How old is the research?", "Our saved research is from 23 December 2026. A scan with the Chrome extension reads the ads that are running today."],
  ] },
  { group: "The scan", list: [
    ["Why do extra tabs open?", "The extension reads Facebook ads, Google Search and Google Trends in your own Chrome. The tabs stay in the background and close by themselves after a few minutes. Google Trends sometimes needs a small window in the corner to draw its chart."],
    ["What if a site asks if I'm human?", "The scan waits. Do that step yourself and it goes on, or close the window to skip that site."],
    ["Can I scan many keywords?", "Yes. In your workspace, open Idea generator and paste your list, one keyword on each line. The best ones become ideas."],
  ] },
  { group: "Your ideas", list: [
    ["Can others see my idea?", "Other users can't. The person who runs this site can open your ideas to help you, and each time is written down."],
    ["Can I use the texts and logos?", "Yes, in your own business. Read AI texts before you use them, and check that a name or logo isn't already taken."],
    ["Can I share a report?", "Yes. Save it as a PDF and send it to a partner or an investor."],
  ] },
];

export const EXT_READS: CardItem[] = [
  ["megaphone", "Facebook ads", "Who is advertising, how long each ad has run, the prices in the text, and where the ad sends people."],
  ["search", "Google Search", "The first results, who pays for ads there, the questions people ask, and related searches."],
  ["trend", "Google Trends", "If searches went up or down in a year in India, and which searches are rising."],
  ["rupee", "Competitors' prices", "It opens up to 6 of the top websites on Google for your idea and reads their plans and prices, if the page shows them."],
];
export const EXT_ASK: [string, string][] = [
  ["Does it work on a phone?", "No. Chrome on a phone can't run extensions. Use the quick check there, which compares your idea with ads we have already read."],
  ["Does it read my own Facebook?", "It only opens the public Ad Library page for your keyword. It doesn't open your profile, messages or friends."],
  ["Why does Chrome say it can read all websites?", "Your competitors can be on any website, so it needs that permission to read their prices. It only does this during a scan you start, and only on the websites Google shows for your idea. It doesn't look at the other pages you visit."],
  ["Why does it take a few minutes?", "It searches up to 10 keywords for your idea, and it waits between pages on purpose, so the sites aren't overloaded. Please keep the waiting times as they are."],
  ["The icon only opens the website. Is that right?", "Yes. You start every scan from your workspace here, so your ideas and results stay in one place."],
];

export const SCORE_BANDS: [string, string, string][] = [
  ["50 to 100", "Worth a test", "Several sellers have paid for ads for months. Try to get five paid orders."],
  ["25 to 49", "Not clear yet", "Some signs are there, but one part is weak. Look at which part, and change the offer or the customer."],
  ["0 to 24", "Weak", "We saw few sellers, or none that lasted. Spend very little until somebody pays you."],
];
// The curve in lib/engine.ts gives these points for the board exam example.
export const METHOD_ASK: [string, string][] = [
  ["Why 60 days?", "An ad costs money every day. After 60 days a seller has had time to see if it brings customers. It isn't proof, but it is a better sign than a new ad."],
  ["Why not count likes or followers?", "They are easy to buy, and people who like something don't always pay for it. Money spent on ads is harder to fake."],
  ["Can a big company push the score up?", "Only a little. However many ads it runs, it counts as one seller."],
  ["Does paying us change the score?", "No. The rules are the same for every idea and every plan."],
];

export const FAIL_SIGNS: CardItem[] = [
  ["chat", "People say \"nice idea\"", "Ask them to pay today, even a small amount. The answer to that is the real one."],
  ["people", "You can't name three customers", "If you can't write down three people by name, the customer isn't clear enough yet."],
  ["rupee", "You are afraid to say the price", "Say it early. If the price ends the talk, you have learned something for free."],
  ["clock", "The first sale keeps moving", "Set a date for the first paid order, and do that order by hand if you must."],
];
export const FAIL_TOOLS: CardItem[] = [
  ["bars", "Break-even calculator", "See how many sales cover your costs, with ads included.", "/calculators/break-even"],
  ["people", "Interview script", "Fifteen minutes of questions that don't lead people to say yes.", "/templates/interview-script"],
  ["wallet", "Test with ₹2,000", "A small ad, three samples, and a rule you set before you start.", "/guides/test-with-2000-rupees"],
  ["scale", "Competitor analysis", "Compare three sellers the way a customer would.", "/templates/competitor-analysis"],
];

export const TOOL_ORDER: [string, string][] = [
  ["Know the customer", "Fill in the customer profile, then use the interview script with five real people."],
  ["Know the numbers", "Work out break-even and startup cost before you spend anything."],
  ["Know the market", "Compare three sellers, then size the part of the market you can reach."],
  ["Write it down", "Put it all in the two-page business plan. Make the pitch deck only if you need money or a partner."],
];
export const TOOLS_ASK: [string, string][] = [
  ["Do I need an account?", "No. Every calculator and template here works without one."],
  ["Is what I type sent anywhere?", "No. The sums are done in your browser, and template texts are saved in this browser only."],
  ["Can I open a template in Word?", "Yes. Fill in what you know and press Download for Word. Empty parts keep their hint."],
  ["Are the prices in rupees?", "Yes, and big numbers are written the Indian way, in lakhs and crores."],
];

// For each calculator: when to use it, and three mistakes people make with it.
export const CALC_WORDS: Record<string, { when: string; mistakes: [string, string][] }> = {
  "startup-cost": { when: "Use it before you leave a job, borrow money or sign a rent agreement.", mistakes: [["Forgetting yourself", "Your own food, rent and travel go on while the business earns nothing."], ["Buying the best tools first", "Rent, borrow or do it by hand until five people have paid."], ["Leaving out small fees", "Licences, a domain name, packing and payment fees add up quickly."]] },
  "break-even": { when: "Use it when you choose a price, and again each time a cost changes.", mistakes: [["Leaving out ads", "If it costs ₹150 of ads to win a sale, that ₹150 is part of the cost of the sale."], ["Using the price before discount", "Count what customers really pay, not the price on the label."], ["Forgetting returns", "If one order in ten comes back, you need more sales than this shows."]] },
  runway: { when: "Use it on the first day of each month, with the real balance in your account.", mistakes: [["Counting money that hasn't come", "A promised payment isn't in the bank yet. Leave it out."], ["Ignoring yearly bills", "Insurance, licences and fees come once a year. Divide them by twelve and add them."], ["Waiting too long", "When three months are left, there is little time to change anything."]] },
  roi: { when: "Use it after an ad, a course, a machine or a trade fair, to decide if you do it again.", mistakes: [["Using sales as the money back", "Take off the cost of what you sold first."], ["Checking too early", "Some customers buy weeks after they saw an ad."], ["Forgetting your time", "Twenty hours of your work is a cost too, even if nobody sent a bill."]] },
  "customer-cost": { when: "Use it after each ad campaign, and compare one campaign with the next.", mistakes: [["Counting enquiries", "Only people who paid are customers."], ["Mixing old and new customers", "Someone who buys again didn't cost you anything this time."], ["Trusting too few customers", "With two or three customers, the number jumps around. Wait for more."]] },
  "customer-value": { when: "Use it when people buy from you more than once, to see how much you can spend to win one.", mistakes: [["Guessing that they stay long", "Start with three months. Change it when real people have stayed longer."], ["Using the full price", "Use what is left after the cost of each order."], ["Averaging everyone", "A few big buyers can hide that most people buy once."]] },
  "market-size": { when: "Use it for a business plan, or when somebody asks how big this can get.", mistakes: [["Starting from all of India", "Start from the town, group or page you can reach this year."], ["Saying \"only one percent\"", "One percent of a huge country is still a lot of people to find."], ["Forgetting who can pay", "Many people may need it. Fewer can pay your price."]] },
  funding: { when: "Use it before you ask a bank, an investor or your family for money.", mistakes: [["Asking for a round number", "Show the sum behind it. People trust a number they can follow."], ["Expecting sales from day one", "Try it with half the sales you hope for."], ["Raising before testing", "Five paid orders make the talk much easier."]] },
  equity: { when: "Use it before you talk to an investor, or before you promise a share to a partner.", mistakes: [["Looking at one round only", "Each new round makes your share smaller again."], ["Giving shares for small help", "Pay for small jobs with money. Shares are for people who stay."], ["Signing without a lawyer", "The share is only one line of an agreement. The other lines matter too."]] },
  valuation: { when: "Use it for a first rough range when you sell a business, buy one, or bring in a partner.", mistakes: [["Using sales in place of profit", "Buyers pay for what is left after costs."], ["Paying yourself nothing", "Take off a fair salary for your own work first."], ["Taking one year as normal", "Use the average of two or three years if you have them."]] },
};

// For each template: four tips, and one part filled in as an example. The examples are invented and say so on the page.
export const TEMPLATE_WORDS: Record<string, { tips: string[]; example: [string, string] }> = {
  "business-plan": { tips: ["Keep it to two pages. Nobody reads thirty.", "Write numbers you counted, even if they are small.", "Name real sellers under Competitors, with their prices.", "Change it after every ten customers."], example: ["The idea in one sentence", "We help couples in Pune send a wedding invitation video on WhatsApp the same day, without waiting for a designer to reply."] },
  "pitch-deck": { tips: ["One idea on each slide.", "Start with a real customer, not with the size of the market.", "Show paid orders early if you have them.", "Say exactly how much you ask for, and what it buys."], example: ["Problem", "Meena teaches yoga to 12 women. She spends two hours each evening sending reminders and checking who has paid."] },
  "competitor-analysis": { tips: ["Message each seller as a customer and note how fast they reply.", "Copy the exact words of complaints.", "Look at the oldest ad, not the newest.", "Find one gap. One is enough."], example: ["What nobody offers", "All three send a sample in 2 to 3 days. Four people asked in the comments if they could see one today."] },
  "customer-persona": { tips: ["Describe someone you have met.", "Use their words, not yours.", "Write down what they pay today.", "Make a second profile only when a second kind of person has paid."], example: ["Who they are", "Ravi, 34, runs a salon with two chairs in Nashik. He posts on Instagram himself, usually after 10 at night."] },
  "interview-script": { tips: ["Talk less than they do.", "Ask about the last time, not about the future.", "Don't describe your idea until the end.", "Speak to five people before you change anything."], example: ["The last time", "\"Last Sunday. I called three editors, two didn't pick up, and the third wanted ₹1,500 and four days.\""] },
};

export const COMPARE_READS: CardItem[] = [
  ["people", "How many lasted", "Look at the coloured bar first. A long bar means most sellers kept paying for their ads past 60 days."],
  ["clock", "The oldest ad", "An ad that has run for over a year tells you that somebody still thinks it is worth the money."],
  ["rupee", "The usual price", "This is the middle starting price in the ads. It isn't what sellers earn."],
  ["spark", "Your own turn", "Don't copy the offer. Change the customer, the speed or the place, then test it."],
];
