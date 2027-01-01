import { CALCULATORS } from "./calculators";
import { FAILS, TEMPLATES } from "./library";

// Words and links for the public pages. The header, footer and pages all read from here.

// Scores, sellers and prices come from one research run on Facebook ads in India, 23 Dec 2026.
export const EXAMPLES = [
  { id: "board-exams", short: "Board exams", title: "Last-minute class 10 board exam pack", score: 83, sellers: 46, lasting: 10, oldest: 233, price: 499, offer: "Key notes, likely questions and answers for one subject, for students who are starting late.", first: "Write one chapter as a PDF and sell that first." },
  { id: "wedding-invitations", short: "Wedding invitations", title: "Instant wedding invitation video maker", score: 79, sellers: 15, lasting: 10, oldest: 281, price: 399, offer: "Couples enter their names, date and photos, see a preview, and get a video to share on WhatsApp.", first: "Make 3 samples and deliver the first 5 orders by hand." },
  { id: "reels-bundles", short: "Reels bundles", title: "Ready-to-use reels bundle for small online shops", score: 75, sellers: 12, lasting: 8, oldest: 368, price: 49, offer: "A small set of original reels made for one kind of shop, ready to post the same day.", first: "Make 10 good ones and show them to 10 shop owners." },
  { id: "video-editing", short: "Video editing", title: "Video editing course in 7 days", score: 70, sellers: 14, lasting: 10, oldest: 532, price: 199, offer: "One short practice task a day, with feedback on WhatsApp.", first: "Run one live batch of 5 to 10 people before recording anything." },
  { id: "yoga", short: "Yoga", title: "Yoga course in 7 days for complete beginners", score: 66, sellers: 15, lasting: 10, oldest: 404, price: 599, offer: "A gentle first week for people who have never tried yoga.", first: "Teach one live group before making videos." },
  { id: "photo-presets", short: "Photo presets", title: "Lightroom presets for salons", score: 64, sellers: 11, lasting: 10, oldest: 751, price: 399, offer: "A few original presets that make before-and-after photos look consistent.", first: "Make 10 presets and test them on one salon's photos." },
] as const;

export const GUIDES = [
  { slug: "read-ad-age", title: "How to read the age of an ad", summary: "What a long-running ad tells you, and what it doesn't.", todo: ["Open Facebook's Ad Library and search your subject", "Count sellers with an ad older than 60 days", "Note where three of those ads send you"], parts: [
    ["Start at 60 days", "Many ads stop within days because they don't bring in customers. An advertiser who has kept one running for 60 days has had time to notice whether it works. That makes it a better clue than a new ad."],
    ["Count sellers, not ads", "One company can run fifty copies of the same ad. Ten separate sellers who each last 60 days tell you much more about demand. AI Idea Generator groups ads by seller for this reason."],
    ["Look at where the ad sends people", "If many sellers send people to WhatsApp or Instagram, orders are probably being handled by hand. That can be a chance to offer something quicker."],
    ["Remember the limits", "A long-running ad doesn't prove profit. Large companies may advertise just to be remembered, and some people simply forget to stop. Treat ad age as a reason to investigate, not a reason to build."],
  ] },
  { slug: "test-with-2000-rupees", title: "Test an idea with ₹2,000", summary: "A simple way to find out if strangers will pay, before you build.", todo: ["Write your stop rule on paper today", "Make three samples this week", "Put the price in the ad"], parts: [
    ["Make three samples", "Create three examples of what the customer would receive. Make them by hand. They only need to be good enough to show."],
    ["Run one small ad", "Show the clearest sample, the price, and one action, such as sending a WhatsApp message. Put the price in the ad so that people who reply already know it."],
    ["Deliver by hand", "Take payment first, then do the work yourself. You will learn what people ask for, what takes time, and what they don't care about."],
    ["Decide with a rule you set earlier", "AI Idea Generator uses five paid orders as the sign to build. If you have spent ₹2,000 and nobody has paid, change the offer or drop the idea. Set the rule first, so that hope doesn't decide for you."],
  ] },
  { slug: "questions-to-ask", title: "Questions to ask before you build", summary: "Six questions that get honest answers from customers.", todo: ["Choose five people who have the problem", "Ask about the last time, not the future", "End by asking for a paid order"], parts: [
    ["Ask about the last time", "\"When did you last need help with this? What did you do?\" People remember real events better than they predict the future."],
    ["Ask what it cost", "\"How much did you pay, and to whom?\" Someone who has already paid for a solution is more likely to pay again."],
    ["Ask what they tried next", "\"What have you tried since then?\" If they haven't tried anything, the problem may not matter much to them."],
    ["Ask for the order", "\"If this existed today at this price, would you pay now? If not, why?\" The reason for a no is often the most useful thing you will hear."],
  ] },
  { slug: "first-five-customers", title: "Find your first five customers", summary: "Where to look before you spend money on ads.", todo: ["Write down 20 names of people who have the problem", "Send ten personal messages today", "Ask each buyer for one more name"], parts: [
    ["Start with names", "Write down twenty people or shops that have the problem. Use your phone contacts, your street, old colleagues and local groups. If you can't reach twenty, choose a customer you can reach."],
    ["Write to one person at a time", "A message to everyone feels like an ad. Use their name, say what you noticed, and ask one question. Don't send a price list first."],
    ["Go where they already are", "A coaching class, a salon street or a WhatsApp group of parents is better than a page with no followers. Ask the owner of the group before you post."],
    ["Offer to do it by hand", "Say that you are new and will do the first five yourself. People forgive small mistakes when a real person looks after them."],
    ["Take payment, even a small one", "A paid order of ₹99 teaches you more than ten free ones. People who pay also tell you what is wrong."],
    ["Ask what almost stopped them", "After each order ask, \"What made you unsure?\" Fix that one thing before you look for the next five."],
  ] },
  { slug: "set-your-first-price", title: "Set your first price", summary: "A simple way to choose a price when you have no customers yet.", todo: ["Note the price of five sellers", "Work out your cost for one sale, ads included", "Say the price to three people this week"], parts: [
    ["Look at what people pay now", "Write down what five sellers charge for something close to yours. Your customer has seen these prices, so yours will be compared with them."],
    ["Know your lowest price", "Add up the material, delivery, payment fee and ads for one sale. Below that number you lose money on every order."],
    ["Pick one clear price", "Start with one offer and one price. Three packages make people think, and people who think often leave."],
    ["Don't start with a discount", "If you open at half price, people learn to wait. Give something extra in place of a lower price."],
    ["Raise it when nobody complains", "If every person says yes at once, the price is probably too low. Raise it for the next five customers and watch."],
    ["Write down each no", "\"Too costly\" can mean \"I don't see why\". Ask what they would compare it with before you change the number."],
  ] },
  { slug: "write-your-first-ad", title: "Write your first small ad", summary: "Five lines that let a stranger decide in a few seconds.", todo: ["Write the first line in the customer's own words", "Put the price in the ad", "Decide on what day you will stop it"], parts: [
    ["Say who it is for", "\"For class 10 students in Maharashtra\" is better than \"For everyone\". The right people stop, and the others don't cost you a click."],
    ["Show the thing itself", "Use a picture of the real result: a page of the notes, a frame of the video, a before and after photo. A plain phone photo is fine."],
    ["Put the price in", "Fewer people will write to you, and more of them will be ready to pay."],
    ["Ask for one action", "\"Send HI on WhatsApp\" is enough. Don't also ask people to follow, share and visit a website."],
    ["Change one thing at a time", "Run two ads that differ only in the picture or only in the first line. Then you know what made the difference."],
    ["Stop on the day you chose", "Set the end date and the amount before you start. If nobody has paid by then, change the offer and not only the ad."],
  ] },
] as const;

// Every number comes from the research file saved on 23 Dec 2026: 151 keywords, India, 2,649 different ads.
export const POSTS = [
  { slug: "what-2649-facebook-ads-show", title: "What 2,649 Facebook ads in India showed us", date: "2026-12-23", summary: "Half of the ads we saved had been running for 60 days or more.", todo: ["Use 60 days as your first filter", "Show your price if most sellers don't", "Check your own subject before you decide"], parts: [
    ["What we looked at", "We searched Facebook's Ad Library for 151 keywords, from exam notes to yoga classes, and saved the ads that came up in India on 23 December 2026. After removing repeats we had 2,649 ads from 1,408 sellers."],
    ["About half had passed 60 days", "49% of the ads had been running for 60 days or more, and 32% were less than a month old. The middle ad was 57 days old. 133 ads had been running for over a year."],
    ["Most sellers don't show a price", "Only 216 of the 1,408 sellers had a price of ₹29 or more in the ads we saved. Among those, 103 started below ₹500, and 80 started at ₹1,000 or more. The middle starting price was ₹599."],
    ["Be careful with these numbers", "We only saw ads that were still running, so ads that failed quickly are missing. We also saved the first results for each keyword, not all of them. Use this to choose what to look into, not as a picture of the whole market."],
  ] },
  { slug: "five-small-products", title: "Five small products sellers keep advertising", date: "2026-12-23", summary: "Low prices, simple products, and ads that have been running for months.", todo: ["Pick the customer you can reach this week", "Make three samples by hand", "Try to get five paid orders"], parts: [
    ["Wedding invitation videos, around ₹399", "15 related sellers, 10 of them with ads older than 60 days. Most send people to a chat or social page, so an instant preview could be a real improvement."],
    ["Reels bundles, around ₹49", "12 sellers, 8 past 60 days. The packs are cheap and general. A small set of original reels for one kind of shop would be easier to choose."],
    ["Lightroom presets, around ₹399", "11 sellers, 10 past 60 days, and the oldest ad has run for 751 days. Presets made for one job, such as salon photos, are easier to explain than a pack of hundreds."],
    ["Numerology reports, around ₹99", "9 sellers, 7 past 60 days. People buy these for interest and comfort, so be honest about what a report is and don't promise results."],
    ["Yoga for beginners, around ₹599", "15 sellers, 10 past 60 days. A live first week for a small group needs no recorded course, so you can test it in a few days."],
    ["Before you pick one", "These prices are the middle starting price in the ads, not what sellers earn. Choose the one whose customers you can reach this week, then try to get five paid orders."],
  ] },
  { slug: "orders-taken-by-hand", title: "Where sellers still take orders by hand", date: "2026-12-23", summary: "When an ad leads to a chat, someone is probably doing the work manually.", todo: ["Message three sellers as a customer", "Time how long each reply takes", "Write down the one step that is slowest"], parts: [
    ["Follow the link in the ad", "323 of the 1,408 sellers we saved send people to WhatsApp, Instagram or a similar page instead of their own website. That often means a person is answering, quoting and delivering."],
    ["Where we saw it most", "For wedding invitation videos it was 12 of 15 sellers. For vastu it was 7 of 12, for reels bundles 6 of 12, and for freelancing courses 5 of 9."],
    ["Why it matters", "Customers wait for replies, and sellers repeat the same messages. If you can make one slow step quicker, you have something clear to offer to either side."],
    ["Check it yourself first", "Message three sellers as a customer. Note how long they take, what they ask, and where you would give up. Some people prefer chatting, so don't assume that automatic is better."],
  ] },
  { slug: "how-many-ideas-pass", title: "How many subjects pass our check?", date: "2026-12-24", summary: "We scored 132 subjects. About one in four reached 50.", todo: ["Check your idea before you fall in love with it", "If the score is low, change the customer first", "Test only one idea at a time"], parts: [
    ["35 of 132 reached 50", "50 is the score from which we call an idea worth a test. 50 more subjects were between 25 and 49, and 47 were below 25."],
    ["16 had nobody advertising", "For 16 subjects we found no related seller at all. Most were software for one kind of business, such as clinic software or tools for photographers. They may be sold in other ways, but Facebook ads don't show it."],
    ["20 had sellers, but none that lasted", "In 20 subjects we found sellers, and not one had an ad older than 60 days. That can mean a new market, or one where ads don't pay."],
    ["Many sellers is not enough", "Fee management software had 9 sellers and none past 60 days, so it scored 28. Insurance had 8 sellers, 7 of them past 60 days, and scored 43."],
    ["What the strong ones share", "They are easy to explain in one line, the price is often in the ad, and somebody has paid for ads for months. Exam material, video templates and short courses come up again and again."],
    ["What this doesn't show", "We chose the 132 subjects, so this isn't a picture of all business ideas. We also saw only Facebook ads, on one day, in India."],
  ] },
  { slug: "what-sellers-charge", title: "What sellers charge in 72 subjects", date: "2026-12-24", summary: "Half of the subjects with prices start at ₹549 or less.", todo: ["Look up the usual price in your subject", "Work out break-even at that price", "Try one price for your first five customers"], parts: [
    ["Where the prices come from", "We read prices from the text of ads. In 72 of our 132 subjects at least one seller showed a price. We take the middle of the starting prices. Other sellers ask you to write to them first."],
    ["Small prices are common", "In 15 subjects the usual starting price was under ₹100, and in 21 it was ₹100 to ₹499. These are mostly digital things: notes, templates, reports and short courses."],
    ["The middle and the top", "20 subjects sat at ₹500 to ₹1,999, and 16 at ₹2,000 or more. The high ones are longer courses, coaching and software."],
    ["Strong subjects are often cheap", "31 of the 35 strong subjects showed a price, and in 18 of those it was below ₹500. A small price is easier to pay to a stranger."],
    ["A low price has a cost", "At ₹49, one sale can't pay for much advertising. Sellers at that price need many buyers, or a second thing to sell to the same person."],
  ] },
  { slug: "ads-that-run-for-years", title: "The ads that have been running for years", date: "2026-12-24", summary: "In 45 of 132 subjects, the oldest ad had passed one year.", todo: ["Look up the oldest ad in your subject", "Note what it promises in the first line", "Ask what you could do faster or closer to home"], parts: [
    ["A year is a long time to pay", "In 45 subjects at least one ad had been running for more than 365 days. Somebody keeps paying for it, or has forgotten to stop."],
    ["The oldest ones we saw", "Hair growth had an ad that was 3,255 days old. Parenting courses had one of 1,983 days, Excel templates one of 1,884, and numerology one of 1,631."],
    ["Old doesn't mean strong", "Hair growth scored 45, and handwriting improvement, with an ad of 1,190 days, scored 34. One old ad gives at most 15 of the 100 points. Many sellers who last give up to 40."],
    ["Why we limit it", "One company can keep an ad on for its name alone. Ten sellers who each stay for months are harder to explain away."],
    ["How to use an old ad", "Read it as a customer. What does it promise, what does it cost, and what does it ask you to do? Then look for the people it leaves out."],
  ] },
  { slug: "small-business-ideas-low-investment", title: "Small business ideas with low investment, from real ads", date: "2027-01-01", summary: "Seven small ideas that sellers in India pay to advertise, with the usual price of each.", todo: ["Pick one idea whose buyers you already know", "Make three samples before you spend on tools", "Stop at ₹2,000 if nobody has paid"], parts: [
    ["How we chose these", "We read Facebook ads in India on 23 December 2026 and looked for things one person can make or teach from home. All seven scored 50 or more in our check. Prices are the middle starting price in the ads, not what sellers earn."],
    ["Wedding invitation videos, around ₹399", "15 sellers, and 10 of them had an ad older than 60 days. 12 take orders through a chat or social page, so quick replies and a clear preview can set you apart. This one scored 79."],
    ["Birthday invitation videos, around ₹299", "7 sellers, 4 past 60 days. You can use the same skills as for weddings, and birthdays come all year. It scored 50, so test it with a few orders first."],
    ["Excel templates, around ₹199", "8 sellers, 3 past 60 days, and the oldest ad had run for 1,884 days. Make one sheet for one kind of shop, such as stock for a mobile store, not a pack for everybody."],
    ["Photo presets, around ₹399", "11 sellers, 10 past 60 days. You make a preset once and can sell it many times. Presets for one job, such as salon photos, are easier to explain."],
    ["Reels bundles, around ₹49", "12 sellers, 8 past 60 days. The price is very low, so one sale can't pay for many ads. Sell only videos you made or have the right to sell."],
    ["Beginner yoga classes, around ₹599", "15 sellers, 10 past 60 days. If you are trained to teach, one live group of five to ten people is enough for a first test. You don't need a recorded course."],
    ["Class 10 exam notes, around ₹499", "46 sellers, the most of any subject we checked, and the highest score at 83. Write one chapter yourself and sell that first. Don't copy a textbook."],
    ["What low investment really means", "You still spend time, and ads cost money every day. Add up your own costs before you start, and count the months before sales begin. These ads show that sellers keep trying, not that each one makes a profit."],
  ] },
  { slug: "ai-business-ideas-india", title: "AI business ideas in India: what sellers advertise", date: "2027-01-01", summary: "We checked seven AI subjects in real ads. Courses scored highest, and some popular ideas had almost no sellers.", todo: ["Choose one kind of customer, not \"everyone who needs AI\"", "Do the first five jobs by hand with the AI tools you have", "Ask for payment before you build software"], parts: [
    ["How we checked", "We searched Facebook ads in India on 23 December 2026. The score goes up when more sellers keep paying for ads for 60 days or more. From 50, we call an idea worth a test."],
    ["AI tools courses scored 61", "12 sellers, 8 of them past 60 days, and a usual starting price of ₹999. A course for one job, such as AI for shop owners or for teachers, is easier to choose than a general one."],
    ["ChatGPT courses scored 51", "11 sellers, but only 4 past 60 days. The usual price was ₹1,499. Many sellers are trying this, and fewer stay, so test before you record anything."],
    ["AI video scored 43", "12 sellers, 7 past 60 days. Some of them are large apps. A small seller can offer finished videos for one trade instead of another tool."],
    ["AI photo and AI voice scored 35", "AI photo had 6 sellers, 4 past 60 days, and they include big names such as Google and Picsart. AI voice had 4 sellers, 2 past 60 days. It is hard to compete with a free app, so sell a result and not the tool."],
    ["WhatsApp chatbots scored 31", "8 sellers, and only 1 past 60 days. The usual price was ₹850. Shops may need this, but the ads don't show steady demand yet. Speak to ten shop owners before you build."],
    ["AI receptionists scored 5", "3 sellers, and the oldest ad was 6 days old. That can mean a new market or a weak one. The ads can't tell you which."],
    ["What to take from this", "In these ads, teaching people to use AI showed more lasting sellers than selling AI software. We only looked at Facebook on one day, and software is often sold in other ways. Use this to choose what to test, not as proof."],
  ] },
] as const;

// Where "Tell us your idea" goes, for example "https://wa.me/91XXXXXXXXXX". While it is empty, the page says enquiries open soon.
export const CONTACT_URL: string = "/contact";

// "points" work today. "later" must be ready before you take money for the plan.
export const PLANS = [
  { name: "Check my idea", price: "₹99", text: "You have an idea and want to know if people already pay for it.", points: ["Idea validator: a score, a go or stop signal, and the risks", "On a computer: a fresh scan of Facebook ads, Google Search and Google Trends in one click, with our Chrome extension", "On a phone: a quick check against ads we have already researched", "PDF report to share with partners or investors", "Your notes and reports stay private, saved in your account", "Use everything you make in your own business"], later: [] },
  { name: "Find me an idea", price: "₹499", text: "You want to start something and need good options.", points: ["Everything in the ₹99 plan", "Market research: market size and competitor analysis", "Business planner: lean canvas, business plan and financial plan", "Brand studio: name, brand strategy, logo and visual identity", "Marketing studio: ads, emails, social posts and UGC scripts", "Compare ideas, and see what changed since your last scan", "Ready prompts for ChatGPT, Claude, Gemini and Perplexity in 21 languages"], later: ["A list of top ideas, ranked by evidence", "2 complete ideas through all 6 steps"] },
  { name: "Build it for me", price: "₹19,449", text: "You have the idea but can't build it yourself.", points: ["Everything in the ₹499 plan", "We build your idea for you", "What we build, and by when, agreed in writing", "Changes and customisation are free for life", "No monthly development fee", "SEO and AIO (being found in Google and AI answers) are the only monthly charge, if you want them"], later: ["AI that writes inside your dashboard, with a choice of AI models", "Web research by AI, with links to its sources", "7 complete ideas through all 6 steps", "Marketing kits for Meta, Google and LinkedIn"] },
] as const;
export const STEPS = ["Validation", "Market analysis", "Business plan", "Brand strategy", "Visual identity", "Marketing"];

// Read on each company's own pricing page on the date below. Check again before you change the date.
export const COMPARE = { date: "24 December 2026", rows: [
  ["IdeaProof", "Credit packs, paid once", "$19, $49 or $99", "1 idea for $19, 2 for $49 or 7 for $99", "https://ideaproof.io/pricing"],
  ["Preuve.ai", "Report, paid once", "$59", "One report with competitors and a business plan", "https://preuve.ai/pricing"],
  ["DimeADozen", "Report, paid once", "$9 or $129", "A short read for $9, or a full report for $129", "https://www.dimeadozen.ai/pricing"],
] } as const;

export const FAQ = [
  ["Is AI Idea Generator free?", "Some of it is. You can type an idea and see how many sellers we found, and use the calculators, templates and guides, without paying. The full result, the scan and AI writing come with a plan. Plans start at ₹99 for 30 days, paid once."],
  ["Where is my work saved?", "When you log in, your ideas are saved in your account, so you can open them on any device. Without an account they stay in your browser, and clearing your browser data deletes them. A quick check sends the idea's words to our server to find a match."],
  ["Do I need the extension?", "For a fresh scan, yes: it works in Chrome on a computer. On a phone, or without the extension, the quick check compares your idea with ads we have already researched. If we have nothing on your subject, it tells you."],
  ["Does it use AI?", "Never for the score. That is counted from real ads with fixed rules. AI can tidy the wording of your idea when you press Improve with AI. An AI explanation may appear under a quick check, and it is always marked as written by AI."],
  ["What is the evidence score?", "A number from 0 to 100. It goes up when more sellers have ads older than 60 days, more of them show prices, and more take orders through chat. It measures signs of demand, not profit."],
  ["Does it work outside India?", "Not yet. Scans and saved research look at ads and searches in India, and prices are in rupees."],
] as const;

export type MenuLink = { name: string; href: string; icon: string };
type Lead = MenuLink & { text: string };
export type Menu = {
  name: string; feature: Lead & { badge: string; button: string }; side: { title: string; links: [string, string][] };
  columns: { title: string; lead?: Lead; look?: "pictures" | "scores" | "two"; links: MenuLink[]; more?: { title: string; links: [string, string][] } }[];
};
const reasons = FAILS.map(f => ({ name: f.title, href: `/why-ideas-fail#${f.id}`, icon: f.icon }));

// "pictures" uses the drawings in public/menu.webp: icon is the place in that picture, 0 to 7.
export const MENUS: Menu[] = [
  { name: "Product",
    feature: { name: "Check my idea", text: "See if sellers already pay to advertise it.", href: "/app/ideas", icon: "shield", badge: "From ₹99", button: "Try an idea" },
    side: { title: "People often need", links: [["Business idea validator", "/business-idea-validator"], ["Test with ₹2,000", "/guides/test-with-2000-rupees"], ["Why ideas fail", "/why-ideas-fail"], ["TAM, SAM and SOM calculator", "/calculators/market-size"], ["Questions to ask customers", "/guides/questions-to-ask"], ["How we score", "/method"]] },
    columns: [
      { title: "Tools", look: "pictures", links: [["Idea builder", "/app/ideas"], ["One-click scan", "/extension"], ["Evidence score", "/method"], ["Market size", "/calculators/market-size"], ["Business plan", "/templates/business-plan"], ["Research table", "/app/research"], ["Ad and chat text", "/app/ideas"], ["PDF report", "/app/ideas"]].map(([name, href], n) => ({ name, href, icon: String(n) })) },
      { title: "Ideas from real ads", look: "scores", lead: { name: "All six ideas", text: "Scored from Facebook ads in India", href: "/examples", icon: "file" }, links: EXAMPLES.map(e => ({ name: e.short, href: `/examples#${e.id}`, icon: String(e.score) })),
        more: { title: "Plans", links: [["Check my idea, ₹99", "/pricing#check"], ["Find me an idea, ₹499", "/pricing#find"], ["Build it for me, ₹19,449", "/pricing#build"], ["Compare prices", "/pricing#compare"]] } },
    ] },
  { name: "Free tools",
    feature: { name: "All free tools", text: "Calculators and templates that work in your browser. No account.", href: "/tools", icon: "grid", badge: `${CALCULATORS.length + TEMPLATES.length} tools`, button: "See all tools" },
    side: { title: "Good places to start", links: [["Break-even", "/calculators/break-even"], ["Business plan", "/templates/business-plan"], ["Interview script", "/templates/interview-script"]] },
    columns: [
      { title: "Calculators", look: "two", lead: { name: "All calculators", text: `${CALCULATORS.length} calculators for costs, sales and money`, href: "/tools#calculators", icon: "calculator" }, links: CALCULATORS.map(c => ({ name: c.name.replace(/ \(.*/, ""), href: `/calculators/${c.slug}`, icon: c.icon })) },
      { title: "Templates", lead: { name: "All templates", text: "Fill in, copy, or download for Word", href: "/tools#templates", icon: "file" }, links: TEMPLATES.map(t => ({ name: t.name, href: `/templates/${t.slug}`, icon: t.icon })) },
      { title: "In your dashboard", lead: { name: "Idea builder", text: "Shape an idea and record your test", href: "/app/ideas", icon: "bulb" }, links: [["Ad text", "/app/ideas", "megaphone"], ["WhatsApp message", "/app/ideas", "chat"], ["Interview questions", "/app/ideas", "question"], ["Prompt for Claude", "/app/ideas", "bulb"], ["PDF report", "/app/ideas", "file"]].map(([name, href, icon]) => ({ name, href, icon })) },
    ] },
  { name: "Learn",
    feature: { name: "Ideas from real ads", text: "Six ideas, with the sellers and prices behind each score.", href: "/examples", icon: "bulb", badge: "6 ideas", button: "Browse ideas" },
    side: { title: "How we work", links: [["How we score", "/method"], ["How it works", "/#evidence"], ["What it can't tell you", "/#limits"], ["Compare prices", "/pricing#compare"], ["Privacy", "/privacy"]] },
    columns: [
      { title: "Idea examples", look: "scores", lead: { name: "All six ideas", text: "Scored from Facebook ads in India", href: "/examples", icon: "layers" }, links: EXAMPLES.map(e => ({ name: e.short, href: `/examples#${e.id}`, icon: String(e.score) })) },
      { title: "Why ideas fail", lead: { name: "All the reasons", text: "Six common mistakes and how to avoid them", href: "/why-ideas-fail", icon: "warning" }, links: reasons },
      { title: "Knowledge", lead: { name: "All guides", text: "Read these before you build", href: "/guides", icon: "book" }, links: [...GUIDES.slice(0, 3).map(g => ({ name: g.title, href: `/guides/${g.slug}`, icon: "book" })), { name: "Blog", href: "/blog", icon: "file" }, { name: "Glossary", href: "/glossary", icon: "layers" }, { name: "Questions and answers", href: "/faq", icon: "question" }] },
    ] },
];

export const FOOTER = [
  { name: "Product", links: [["Business idea validator", "/business-idea-validator"], ["Dashboard", "/app"], ["Ideas", "/app/ideas"], ["Research", "/app/research"], ["Extension", "/extension"], ["Pricing", "/pricing"], ["Compare prices", "/pricing#compare"]] },
  { name: "Free tools", links: [["All free tools", "/tools"], ...CALCULATORS.slice(0, 3).map(c => [c.name, `/calculators/${c.slug}`]), ["Market size", "/calculators/market-size"], ...TEMPLATES.slice(0, 2).map(t => [t.name, `/templates/${t.slug}`])] },
  { name: "Learn", links: [["Idea examples", "/examples"], ["Why ideas fail", "/why-ideas-fail"], ["Guides", "/guides"], ["Blog", "/blog"], ["Glossary", "/glossary"], ["Questions and answers", "/faq"]] },
  { name: "About", links: [["How it works", "/#evidence"], ["How we score", "/method"], ["What it can't tell you", "/#limits"], ["About us", "/about"], ["Contact", "/contact"], ["Settings", "/app/settings"], ["Log in", "/login"]] },
  { name: "Rules", links: [["Terms", "/terms"], ["Privacy", "/privacy"], ["Cookie policy", "/cookie-policy"], ["Refund policy", "/refund-policy"], ["Delivery policy", "/delivery-policy"], ["Disclaimer", "/disclaimer"]] },
] as { name: string; links: [string, string][] }[];
