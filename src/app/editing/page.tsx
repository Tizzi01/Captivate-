import type { Metadata } from "next";
import Image from "next/image";

import { FadeIn } from "@/components/fade-in";
import { UnlockForm } from "@/components/unlock-form";
import { VideoPlayer } from "@/components/video-player";
import {
  DISCORD_URL,
  EDITING_CONTACT,
  EDITING_LINES,
  EDITING_SHOWS_NETWORK,
  editedVideos,
  editingClients,
  person,
  testimonials,
  type EditedVideo,
  type EditingClient,
} from "@/data/site";
import { compact, exact } from "@/lib/format";
import { getSubscriberCounts, getVideoViews } from "@/lib/youtube";
import { youtubeId } from "@/lib/youtube-id";
import { isUnlocked } from "@/lib/unlock";

/* The editing portfolio, moved off Google Sites. It borrows the look of the
 * homepage (type, colours, spacing) but runs wider: just wide enough for two
 * videos side by side, the same grid the Google Site used.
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

/* Every testimonial is drawn at this fraction of its screenshot size. One
 * shared scale means the Discord text comes out the same size in all of them,
 * which is what makes a wall of screenshots read as one thing. */
const SHOT_SCALE = 0.7;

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
  const long = videos.filter((v) => !v.short);
  const shorts = videos.filter((v) => v.short);

  return (
    <main className="mx-auto w-full max-w-[60rem] px-6 pb-24 pt-20 sm:pt-28">
      <header className="max-w-[var(--measure)]">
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
            <ContactButton />
          </div>
        </FadeIn>
      </header>

      <section className="mt-16">
        <FadeIn delay={0.16}>
          <h2 className="text-ink">Some of the people I&apos;ve worked with</h2>
        </FadeIn>

        <FadeIn delay={0.2}>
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
          </ul>
        </FadeIn>
      </section>

      <section className="mt-20">
        <FadeIn delay={0.24}>
          <h2 className="text-ink">Some of the videos I&apos;ve edited</h2>
        </FadeIn>

        <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2">
          {long.map((video, index) => (
            <FadeIn key={video.youtubeUrl} delay={0.28 + (index % 2) * 0.05}>
              <VideoEntry video={video} views={viewsOf(video)} />
            </FadeIn>
          ))}
        </div>

        {shorts.length > 0 && (
          <FadeIn delay={0.3}>
            <h3 className="mt-16 text-ink">Shorts for Loot Llama</h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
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

        {/* Packed into rows rather than stacked one per line, so the page does
            not turn into a long scroll. Each opens full size on click. */}
        <div className="mt-6 flex flex-wrap items-start gap-3">
          {testimonials.map((shot) => (
            <a
              key={shot.src}
              href={shot.src}
              target="_blank"
              rel="noreferrer noopener"
              className="block max-w-full overflow-hidden rounded-xl border border-line"
              style={{ width: Math.round(shot.width * SHOT_SCALE) }}
            >
              <Image
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                quality={100}
                sizes={`${Math.round(shot.width * SHOT_SCALE)}px`}
                className="h-auto w-full"
              />
            </a>
          ))}
        </div>
      </section>

      <FadeIn delay={0.3}>
        <footer className="mt-24 flex flex-col items-start gap-4">
          <p className="text-xl text-ink">{EDITING_CONTACT}</p>
          <ContactButton />
        </footer>
      </FadeIn>
    </main>
  );
}

function ContactButton() {
  return (
    <a
      href={DISCORD_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-ink transition-colors duration-200 hover:border-ink/25 hover:text-accent"
    >
      Let&apos;s work together
      <span className="text-muted">·</span>
      <span>Discord @tizzi.k</span>
    </a>
  );
}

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
          width={80}
          height={80}
          alt=""
          className="size-10 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg text-sm text-muted">
          {client.name[0]}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate text-ink">{client.name}</span>
        <span
          className="block text-sm text-muted"
          title={live ? `${exact(live)} subscribers` : undefined}
        >
          {live ? compact(live) : client.subscribers} subs
          {client.note && ` (${client.note})`}
        </span>
      </span>
    </>
  );
  const card =
    "flex items-center gap-3 rounded-xl border border-line bg-surface p-3";

  return (
    <li>
      {/* Opens in a new tab, so a visitor who checks a channel still has this
          page open behind it. */}
      {client.href ? (
        <a
          href={client.href}
          target="_blank"
          rel="noreferrer noopener"
          className={`${card} transition-colors duration-200 hover:border-ink/25`}
        >
          {body}
        </a>
      ) : (
        <div className={card}>{body}</div>
      )}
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
                {compact(views)}+ views
              </span>
            </>
          )}
        </p>
      </div>
    </article>
  );
}
