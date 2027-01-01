# Chrome Web Store listing

Copy each part into the same field in the Chrome Web Store Developer Dashboard.
Dashboard: https://chrome.google.com/webstore/devconsole

## Files to upload

| Field | File |
|---|---|
| Package | `ai-idea-generator-1.9.0.zip` |
| Store icon, 128 x 128 | `store-icon-128.png` |
| Screenshots, 1280 x 800 | `screenshots/`, in number order |
| Small promo tile, 440 x 280 | `promo-small-440x280.png` |

The screenshots come from one real scan on 1 January 2027, on a local copy of the website.

## Product details

**Title** (comes from the package)

AI Idea Generator: Business Idea Validator

**Summary** (comes from the package)

Check a business idea with real Facebook ads, Google Search, Google Trends and competitors' prices, in one scan you start.

**Category:** Tools

**Language:** English

**Description**

Find out if people already pay to sell your business idea, before you spend your own money.

AI Idea Generator is a business idea validator for India. Type an idea on our website and press Scan now. The extension reads public pages in your own browser and sends the result to your dashboard.

WHAT ONE SCAN READS
• Facebook Ad Library: who advertises, how long each ad has run, and the prices in the ads
• Google Search: top results, sellers who pay for ads, questions people ask, and related searches
• Google Trends: whether interest went up or down in a year
• Competitors' websites: plans and prices, when the page shows them

WHAT YOU GET
• An evidence score from 0 to 100, counted with fixed rules
• The number of sellers, and how many have advertised for 60 days or more
• The usual price in the market
• A list of competitors to look at

HOW IT WORKS
1. Add the extension and open www.aiideagenerator.in
2. Type your business idea
3. Press Scan now
4. Keep working while it reads in background tabs for a few minutes
5. See the result on your idea

WHO IT IS FOR
People starting a small business, freelancers, online sellers, and students who want to test a startup idea or do quick market research and competitor research.

GOOD TO KNOW
• You need our website to use the extension. The first idea check there is free. A full scan result needs a plan, from ₹99 for 30 days, paid once.
• Scans look at ads and searches in India.
• If a website asks you to log in or prove you are human, the scan pauses so you can do it yourself.
• A score shows signs of demand. It doesn't promise sales or profit.

PRIVACY
The extension works only during a scan you start. It doesn't collect your browsing history, passwords or messages, and it has no trackers.

AI Idea Generator is an independent product. It is not made or endorsed by Google, Facebook or Meta.

## Links

- Website: https://www.aiideagenerator.in
- Support: https://www.aiideagenerator.in/contact
- Privacy policy: https://www.aiideagenerator.in/privacy

## Privacy tab

**Single purpose**

Checks a business idea that the user types on aiideagenerator.in by reading public ads, search results, search trends and competitors' prices for it, and shows the result on that website.

**Why each permission is needed**

| Permission | Text to paste |
|---|---|
| storage | Saves the research and the scan settings on the user's computer. |
| unlimitedStorage | Research on many keywords, with the text of the ads, can be larger than the normal storage limit. |
| tabs | Opens the pages of a scan in background tabs, sees when they have loaded, closes them at the end, and finds the user's open AI Idea Generator tab. |
| scripting | Reads the ads, search results, trend and prices from the pages opened for a scan. |
| Host permissions | Facebook Ad Library, Google Search and Google Trends are read in every scan. Access to other websites is needed because a competitor can be on any domain. Up to 6 competitors' websites from the search results are read for prices. This happens only during a scan the user starts. |

**Remote code:** No, I am not using remote code.

**Data usage:** tick **Website content**. The extension reads public ads, search results and prices.
Read Google's description of each other type and tick it if it applies.

Then read the three statements at the end of that tab, and tick them only if they are true for your business.

## Test instructions for the reviewer

1. Open https://www.aiideagenerator.in in Chrome on a computer.
2. Log in with the test account: [ADD EMAIL] / [ADD PASSWORD]
3. Type "wedding invitation videos" and press Start my idea.
4. Press Scan now. Background tabs open for a few minutes, then close by themselves.
5. The score, sellers and prices appear on the idea.

The test account needs an active plan, or the reviewer can't see the full result.

## Search words used

business idea validator, business idea generator, startup idea, market research, competitor research, Facebook Ad Library, Google Trends, India

They are already in the title and description. Don't add a list of keywords to the description, because the store can reject it as spam.

## After it is approved

1. Put the store address in `STORE_URL` in `src/lib/setup.ts`. The "Add to Chrome" button then replaces the manual steps.
2. Change the text on `/extension`, which says it isn't in the store yet.
3. For an update, raise `version` in `extension/manifest.json` and run `npm run pack:store`.
