import Image, { type StaticImageData } from "next/image";

// Shows the video once there is one: put it in public and set VIDEO in the home page, for example "/how-it-works.mp4".
export function VideoFrame({ src, poster }: { src: string; poster: StaticImageData }) {
  const frame = "block aspect-video w-full overflow-hidden rounded-xl shadow-[0_0_0_6px_rgb(255_255_255/.22),0_14px_0_0_rgb(var(--shade)_/_.45),0_60px_60px_-28px_rgb(var(--shade)_/_.85)]";
  if (src) return <video src={src} controls preload="none" playsInline className={`${frame} bg-night`} />;
  return (
    <div className={`${frame} keep-dark relative isolate grid place-content-center justify-items-center gap-4 bg-[linear-gradient(150deg,var(--color-night),var(--color-cover))] text-white`}>
      <Image src={poster} alt="" sizes="(min-width: 1024px) 60vw, 95vw" className="absolute inset-0 -z-10 size-full object-cover opacity-30" />
      <span aria-hidden="true" className="gloss-neon grid size-20 place-items-center rounded-full text-night"><svg viewBox="0 0 24 24" className="ml-1 size-9" fill="currentColor"><path d="M7 4.5v15L19.5 12z" /></svg></span>
      <p className="text-xl font-semibold">Video coming soon</p>
    </div>
  );
}
