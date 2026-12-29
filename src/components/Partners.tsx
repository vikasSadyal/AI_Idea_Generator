import { Google } from "./GoogleButton";

// The companies whose services this website uses. The shapes are their own logos (from simple-icons), in one colour except Google's.
const MARKS = [
  ["Razorpay", "Payments", "https://razorpay.com", "M22.436 0l-11.91 7.773-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24zM14.26 10.098L3.389 17.166 1.564 24h9.008l3.688-13.902Z"],
  ["Google", "Sign-in", "https://google.com", ""],
  ["Supabase", "Accounts", "https://supabase.com", "M11.9 1.036c-.015-.986-1.26-1.41-1.874-.637L.764 12.05C-.33 13.427.65 15.455 2.409 15.455h9.579l.113 7.51c.014.985 1.259 1.408 1.873.636l9.262-11.653c1.093-1.375.113-3.403-1.645-3.403h-9.642z"],
  ["Vercel", "Hosting", "https://vercel.com", "m12 1.608 12 20.784H0Z"],
  ["Product Hunt", "Launching soon", "https://www.producthunt.com", "M13.604 8.4h-3.405V12h3.405c.995 0 1.801-.806 1.801-1.801 0-.993-.805-1.799-1.801-1.799zM12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm1.604 14.4h-3.405V18H7.801V6h5.804c2.319 0 4.2 1.88 4.2 4.199 0 2.321-1.881 4.201-4.201 4.201z"],
] as const;

export const Partners = () => (
  <ul aria-label="Services we use" className="flex flex-wrap gap-3">
    {MARKS.map(([name, use, url, path]) => (
      <li key={name}><a href={url} rel="nofollow noopener" target="_blank" className="flex items-center gap-3 rounded-xl bg-paper px-4 py-2.5 text-ink hover:bg-tint [&>svg]:mb-0 [&>svg]:size-7">
        {path ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={path} /></svg> : <Google />}
        <span className="pt-1 leading-tight"><strong className="block font-bold [font-stretch:88%]">{name}</strong><span className="text-[15px]">{use}</span></span>
      </a></li>
    ))}
  </ul>
);
