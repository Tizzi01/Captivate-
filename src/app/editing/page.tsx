import type { Metadata } from "next";
import Image from "next/image";

import { FadeIn } from "@/components/fade-in";
import { TiltCard } from "@/components/tilt-card";
import { UnlockForm } from "@/components/unlock-form";
import { VideoPlayer } from "@/components/video-player";
import {
  DISCORD_URL,
  EDITING_CONTACT,
  EDITING_LINES,
  EDITING_SHOWS_NETWORK,
  TWITTER_URL,
  editedVideos,
  editingClients,
  person,
  testimonials,
  type EditedVideo,
  type EditingClient,
} from "@/data/site";
import { exact } from "@/lib/format";
import { getSubscriberCounts, getVideoViews } from "@/lib/youtube";
import { youtubeId } from "@/lib/youtube-id";
import { isUnlocked } from "@/lib/unlock";

/* The editing portfolio, moved off Google Sites. It borrows the look of the
 * homepage (type, colours, spacing) but runs wider, laid out like the Google
 * Site was: the first video beside the heading, the rest in pairs.
 *
 * Any Crantwiz channel switched off in EDITING_SHOWS_NETWORK is dropped HERE,
 * on the server, for the same reason as on /crantwiz: a name hidden with CSS
 * would still be sitting in the page source. */

export const metadata: Metadata = {
  title: "Video Editing Portfolio",
  description: `Videos ${person.name} has edited.`,
};

/* Rebuilt with fresh counts on the same interval as the channel stats. */
export const revalidate = 300;

/** 1298058 -> "1.2M", 818561 -> "818K". Always rounded DOWN: these are shown
 *  as "1.2M+ views", and rounding up would claim views that do not exist. */
function floorCompact(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K`;
  return `${(Math.floor(n / 100_000) / 10).toString()}M`;
}

export default async function EditingPage() {
  const showNetwork = EDITING_SHOWS_NETWORK || (await isUnlocked("network"));
  const clients = editingClients.filter((c) => showNetwork || !c.network);
  const videos = editedVideos.filter((v) => showNetwork || !v.network);
  const hidden = editedVideos.length - videos.length;

  const [views, subscribers] = await Promise.all([
    getVideoViews(
      videos.map((v) => youtubeId(v.youtubeUrl)).filter((id) => id !== null),
    ),
    getSubscriberCounts(
      clients.map((c) => c.channelId).filter((id) => id !== undefined),
    ),
  ]);

  const viewsOf = (video: EditedVideo) =>
    views.get(youtubeId(video.youtubeUrl) ?? "") ?? video.views;
  const [hero, ...pairs] = videos.filter((v) => !v.short);
  const shorts = videos.filter((v) => v.short);

  return (
    <main className="mx-auto w-full max-w-[68rem] px-5 pb-24 pt-20 sm:pt-28">
      <header className="grid items-center gap-x-6 gap-y-10 lg:grid-cols-2">
        <div>
          <FadeIn y={8}>
            <h1 className="text-ink">Video Editing Portfolio</h1>
          </FadeIn>

          <FadeIn delay={0.08}>
            <div className="mt-4 space-y-1 pl-5 text-muted sm:pl-7">
              {EDITING_LINES.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.12}>
            <div className="mt-6 pl-5 sm:pl-7">
              <ContactLinks />
            </div>
          </FadeIn>
        </div>

        {hero && (
          <FadeIn delay={0.16}>
            <VideoEntry video={hero} views={viewsOf(hero)} />
          </FadeIn>
        )}
      </header>

      <section className="mt-20">
        <FadeIn delay={0.2}>
          <h2 className="text-ink">Some of the people I&apos;ve worked with</h2>
        </FadeIn>

        <FadeIn delay={0.24}>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {clients.map((client) => (
              <ClientCard
                key={client.name}
                client={client}
                live={
                  client.channelId
                    ? subscribers.get(client.channelId)
                    : undefined
                }
              />
            ))}
            <NextClientCard />
          </ul>
        </FadeIn>
      </section>

      <section className="mt-20">
        <FadeIn delay={0.28}>
          <h2 className="text-ink">Some of the videos I&apos;ve edited</h2>
        </FadeIn>

        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2">
          {pairs.map((video, index) => (
            <FadeIn key={video.youtubeUrl} delay={0.3 + (index % 2) * 0.05}>
              <VideoEntry video={video} views={viewsOf(video)} />
            </FadeIn>
          ))}
        </div>

        {shorts.length > 0 && (
          <FadeIn delay={0.3}>
            <h3 className="mt-16 text-ink">Shorts for Loot Llama</h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4">
              {shorts.map((video) => (
                <VideoEntry
                  key={video.youtubeUrl}
                  video={video}
                  views={viewsOf(video)}
                />
              ))}
            </div>
          </FadeIn>
        )}

        {hidden > 0 && (
          <FadeIn delay={0.34}>
            <div className="mt-12 max-w-md">
              <p className="text-sm text-muted">
                {hidden} more from my own channels, for authorised access only.
              </p>
              <UnlockForm scope="network" label="Unlock" />
            </div>
          </FadeIn>
        )}
      </section>

      <section className="mt-20">
        <FadeIn delay={0.3}>
          <h2 className="text-ink">What clients have said</h2>
        </FadeIn>

        {/* Packed into centred rows rather than stacked one per line, so the
            page does not turn into a long scroll. Each one is drawn at its own
            scale (see testimonials in site.ts) so the text matches across all
            of them. Each opens full size on click. */}
        <div className="mt-6 flex flex-wrap items-start justify-center gap-3">
          {testimonials.map((shot) => {
            const width = Math.round(shot.width * shot.scale);
            return (
              <a
                key={shot.src}
                href={shot.src}
                target="_blank"
                rel="noreferrer noopener"
                className="block max-w-full overflow-hidden rounded-xl border border-line"
                style={{ width }}
              >
                <Image
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt={shot.alt}
                  quality={100}
                  sizes={`${width}px`}
                  className="h-auto w-full"
                />
              </a>
            );
          })}
        </div>
      </section>

      <FadeIn delay={0.3}>
        <footer className="mt-24">
          <p className="text-xl text-ink">{EDITING_CONTACT}</p>
          <div className="mt-3">
            <ContactLinks />
          </div>
        </footer>
      </FadeIn>
    </main>
  );
}

/** Discord and Twitter/X, as plain links in the same style as the homepage. */
function ContactLinks() {
  const link =
    "text-accent underline underline-offset-4 transition-opacity duration-200 hover:opacity-80";
  return (
    <p className="text-muted">
      Discord:{" "}
      <a
        href={DISCORD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        @tizzi.k
      </a>
      {TWITTER_URL && (
        <>
          {" · "}Twitter/X:{" "}
          <a
            href={TWITTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            @tizzi_k
          </a>
        </>
      )}
    </p>
  );
}

const CARD =
  "relative flex h-full items-center gap-3 rounded-lg border border-line bg-surface p-4 transition-colors duration-300 ease-out";

function ClientCard({
  client,
  live,
}: {
  client: EditingClient;
  live: number | undefined;
}) {
  const body = (
    <>
      {client.avatar ? (
        <Image
          src={client.avatar}
          width={88}
          height={88}
          alt=""
          className="size-11 shrink-0 rounded-full border border-line object-cover"
        />
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-muted">
          {client.name[0]}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate leading-tight text-ink">
          {client.name}
        </span>
        <span
          className="mt-0.5 block text-sm text-muted"
          title={live ? `${exact(live)} subscribers` : undefined}
        >
          {live ? floorCompact(live) : client.subscribers} subs
          {client.note && ` (${client.note})`}
        </span>
      </span>
    </>
  );

  /* The same pane of glass as the channel cards on /crantwiz. Opens in a new
     tab, so a visitor who checks a channel still has this page behind it. */
  return (
    <li>
      <TiltCard className="h-full">
        {client.href ? (
          <a
            href={client.href}
            target="_blank"
            rel="noreferrer noopener"
            className={`${CARD} hover:border-ink/25`}
          >
            {body}
          </a>
        ) : (
          <div className={CARD}>{body}</div>
        )}
      </TiltCard>
    </li>
  );
}

/** Fills the last slot in the grid. */
function NextClientCard() {
  return (
    <li>
      <TiltCard className="h-full">
        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${CARD} border-dashed hover:border-ink/25`}
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full border border-dashed border-line text-xl text-muted">
            +
          </span>
          <span className="min-w-0">
            <span className="block leading-tight text-ink">You?</span>
            <span className="mt-0.5 block text-sm text-muted">
              Could be next
            </span>
          </span>
        </a>
      </TiltCard>
    </li>
  );
}

function VideoEntry({ video, views }: { video: EditedVideo; views: number }) {
  return (
    <article className="space-y-3">
      <VideoPlayer
        youtubeUrl={video.youtubeUrl}
        title={video.title}
        vertical={video.short}
      />
      <div className="space-y-1">
        <h3 className={video.short ? "text-sm text-ink" : "text-ink"}>
          {video.title}
        </h3>
        <p className="text-sm text-muted">
          {video.channel}
          {video.showViews && (
            <>
              {" · "}
              <span className="font-medium text-accent" title={exact(views)}>
                {floorCompact(views)}+ views
              </span>
            </>
          )}
        </p>
      </div>
    </article>
  );
}
