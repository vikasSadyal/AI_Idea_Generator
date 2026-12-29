// Lies back like a page on a desk, and stands up as you scroll to it. The motion is CSS only.
export function Tilt({ children }: { children: React.ReactNode }) {
  return <div className="stand-frame"><div className="stand">{children}</div></div>;
}
