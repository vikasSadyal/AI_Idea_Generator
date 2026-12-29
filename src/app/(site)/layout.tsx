import { Dots } from "@/components/Dots";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SignInPopup } from "@/components/SignInPopup";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <><Dots /><SiteHeader /><div className="slant contents">{children}<SiteFooter /></div><SignInPopup /></>;
}
