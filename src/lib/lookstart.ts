// The "Make it yours" pop-up is hidden for now. true brings back its button everywhere, and the choices people saved.
export const LOOK_ON: boolean = false;
export const LOOK_KEY = "ideagenerator.look";
// Two-colour looks: top, middle and bottom of the gradient. The middle one is what every plain shade is worked out from.
export const GRADIENTS: Record<string, [name: string, top: string, middle: string, bottom: string]> = {
  sunrise: ["Sunrise", "#ffc90a", "#ff8000", "#c83a00"], orchid: ["Orchid", "#f93fb8", "#92278a", "#1f0f52"], coral: ["Coral", "#ef4a5c", "#d6456a", "#55279a"], lagoon: ["Lagoon", "#0a98cf", "#0f5f9e", "#14226b"],
  indigo: ["Indigo", "#1540b8", "#3a1ca2", "#4a1296"], sky: ["Sky", "#00a2ff", "#0068cc", "#003c9c"], ruby: ["Ruby", "#f42b2e", "#cc0508", "#6c0000"],
};
// Runs before the page is drawn, so a dark page never flashes white. It only uses values it knows.
// It also listens for a new choice, for the same choice in another tab, and for the device going dark in the evening.
export const LOOK_START = `(()=>{const G=${JSON.stringify(GRADIENTS)},h=document.documentElement,dark=matchMedia("(prefers-color-scheme: dark)");
const put=()=>{let l={};try{l=JSON.parse(localStorage.getItem("${LOOK_KEY}")||"{}")||{}}catch{}
const c=String(l.color||""),own=/^#[0-9a-f]{6}$/i.test(c),g=Object.hasOwn(G,c)&&G[c],s=Number(l.size);
if(g){h.dataset.duo="";h.style.setProperty("--g1",g[1]);h.style.setProperty("--g2",g[3])}else{delete h.dataset.duo;h.style.removeProperty("--g1");h.style.removeProperty("--g2")}
if(own||g){h.dataset.color="own";h.style.setProperty("--pick",g?g[2]:c)}else{h.style.removeProperty("--pick");if(c==="google"||c==="purple")h.dataset.color=c;else delete h.dataset.color}
if(s>=.8&&s<=1.4&&s!==1)h.style.setProperty("--size",s);else h.style.removeProperty("--size");
if(l.mode==="dark"||(l.mode==="device"&&dark.matches))h.dataset.mode="dark";else delete h.dataset.mode};
put();addEventListener("ideagenerator-look",put);addEventListener("storage",put);dark.addEventListener("change",put)})()`;
