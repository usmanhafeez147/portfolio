import Image from "next/image";
import Link from "next/link";
import { profile } from "@/data/profile";

const GAME = "Game development";

const links = [
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "GitHub", href: profile.links.github },
  { label: "Upwork", href: profile.links.upwork },
];

/** Who wrote the article, shown once under every one of them, so the articles don't repeat it in their text. */
export function AuthorCard({ section }: { section?: string }) {
  return (
    <section
      id="author"
      aria-labelledby="author-heading"
      className="mt-16 flex scroll-mt-24 flex-col gap-5 rounded-2xl border border-line bg-card p-6 sm:flex-row sm:gap-6"
    >
      <Image
        src="/usman-hafeez.jpg"
        alt=""
        width={96}
        height={96}
        className="h-20 w-20 shrink-0 rounded-full border border-line object-cover object-[45%_30%]"
      />
      <div className="min-w-0">
        <h2 id="author-heading" className="text-lg font-semibold tracking-tight">
          <Link href="/" rel="author" className="hover:text-accent">
            {profile.name}
          </Link>
        </h2>
        <p className="text-sm text-muted">{profile.title}</p>
        <p className="mt-3 leading-7">
          {section === GAME ? (
            <>
              I design and build{" "}
              <a
                href="https://snooker.thewebsters.tech"
                className="text-accent underline underline-offset-4"
              >
                Snooker Nova
              </a>
              , an online 3D snooker and pool game, from its ball physics to
              its multiplayer server. I also lead architecture for multi-tenant
              SaaS platforms.
            </>
          ) : (
            <>
              I have spent more than nine years building web products and the
              infrastructure they run on. Today I lead architecture for a
              multi-tenant SaaS platform on AWS EKS, and build AI agents and
              MCP servers.
            </>
          )}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                rel="me noopener"
                className="text-muted underline underline-offset-4 hover:text-accent"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link
              href="/#contact"
              className="text-muted underline underline-offset-4 hover:text-accent"
            >
              Contact
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
