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
 * homepage (same column, type and spacing) but stands on its own: nothing on
 * the main site links here or is changed by it.
 *
 * The Crantwiz channels are dropped HERE, on the server, unless they are
 * switched on or unlocked, for the same reason as on /crantwiz: a name hidden
 * with CSS would still be sitting in the page source. */

export const metadata: Metadata = {
  title: "Video Editing Portfolio",
  description: `Videos ${person.name} has edited.`,
};

/* Rebuilt with fresh counts on the same interval as the channel stats. */
export const revalidate = 300;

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
    <main className="mx-auto w-full max-w-[var(--measure)] px-6 pb-24 pt-20 sm:pt-28">
      <header>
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
      </header>

      <section className="mt-12 pl-5 sm:pl-7">
        <FadeIn delay={0.14}>
          <h2 className="text-ink">Some of the people I&apos;ve worked with</h2>
        </FadeIn>

        <FadeIn delay={0.18}>
          <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
            {clients.map((client) => (
              <ClientRow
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

      <section className="mt-16 pl-5 sm:pl-7">
        <FadeIn delay={0.22}>
          <h2 className="text-ink">Some of the videos I&apos;ve edited</h2>
        </FadeIn>

        <div className="mt-6 space-y-12">
          {long.map((video, index) => (
            <FadeIn key={video.youtubeUrl} delay={0.26 + index * 0.05}>
              <VideoEntry video={video} views={viewsOf(video)} />
            </FadeIn>
          ))}
        </div>

        {shorts.length > 0 && (
          <FadeIn delay={0.3}>
            <h3 className="mt-16 text-ink">Shorts for Loot Llama</h3>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8">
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

      <section className="mt-16">
        <FadeIn delay={0.3}>
          <h2 className="pl-5 text-ink sm:pl-7">What clients have said</h2>
        </FadeIn>

        {/* Wider than the text column on purpose. These are screenshots of
            text, and squeezed into the column the wide ones drop to half size
            and stop being readable. Each still opens full size on click. */}
        <div className="relative left-1/2 mt-6 w-[min(60rem,100vw-3rem)] -translate-x-1/2 space-y-4">
          {testimonials.map((shot) => (
            <FadeIn key={shot.src} delay={0.3}>
              <a
                href={shot.src}
                target="_blank"
                rel="noreferrer noopener"
                className="block overflow-hidden rounded-xl border border-line"
                style={{ maxWidth: shot.width }}
              >
                <Image
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt={shot.alt}
                  quality={100}
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="h-auto w-full"
                />
              </a>
            </FadeIn>
          ))}
        </div>
      </section>

      <FadeIn delay={0.3}>
        <footer className="mt-20 text-muted">
          <p className="text-ink">{EDITING_CONTACT}</p>
          <p className="mt-2">
            Discord:{" "}
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline underline-offset-4"
            >
              @tizzi.k
            </a>
          </p>
        </footer>
      </FadeIn>
    </main>
  );
}

function ClientRow({
  client,
  live,
}: {
  client: EditingClient;
  live: number | undefined;
}) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-line pb-3">
      <a
        href={client.href}
        target="_blank"
        rel="noreferrer noopener"
        className="flex min-w-0 items-center gap-3 text-ink transition-colors duration-200 hover:text-accent"
      >
        {client.avatar ? (
          <Image
            src={client.avatar}
            width={56}
            height={56}
            alt=""
            className="size-7 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface text-xs text-muted">
            {client.name[0]}
          </span>
        )}
        <span className="truncate">{client.name}</span>
      </a>
      <span
        className="shrink-0 text-sm text-muted"
        title={live ? `${exact(live)} subscribers` : undefined}
      >
        {live ? compact(live) : client.subscribers} subs
        {client.note && ` (${client.note})`}
      </span>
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
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className={video.short ? "text-sm text-ink" : "text-ink"}>
            {video.title}
          </h3>
          {video.showViews && (
            <span className="shrink-0 text-sm text-muted" title={exact(views)}>
              {compact(views)} views
            </span>
          )}
        </div>
        <p className="text-sm text-muted">{video.channel}</p>
      </div>
    </article>
  );
}
