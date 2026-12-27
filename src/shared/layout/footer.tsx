import Image from "next/image";
import Link from "next/link";
import { INavItems, SOCIALS } from "@/src/constants/constants";
import {
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconBrandX,
} from "@tabler/icons-react";

const socialLinks = [
  { name: "Instagram", href: SOCIALS.INSTAGRAM, Icon: IconBrandInstagram },
  { name: "X", href: SOCIALS.X, Icon: IconBrandX },
  { name: "LinkedIn", href: SOCIALS.LINKEDIN, Icon: IconBrandLinkedin },
  { name: "TikTok", href: SOCIALS.TIKTOK, Icon: IconBrandTiktok },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-black text-white">
      <div className="page-container py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 sm:items-start lg:grid-cols-[1fr_auto_auto] lg:gap-24">
          <div>
            <Link href="/" aria-label="Know home" className="inline-flex">
              <Image
                src="/Know-Logo.png"
                alt="Know"
                width={90}
                height={50}
                quality={100}
                className="object-contain object-left"
              />
            </Link>
            <p className="font-body mt-5 text-xs tracking-[0.14em] text-white/45 uppercase">
              A home for art and the people behind it.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="font-body mb-4 text-[10px] font-semibold tracking-[0.18em] text-white/40 uppercase">
              Explore
            </p>
            <ul className="space-y-3">
              {INavItems.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.link}
                    className="font-body text-sm text-white/65 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-body mb-4 text-[10px] font-semibold tracking-[0.18em] text-white/40 uppercase">
              Follow along
            </p>
            <div className="flex items-center gap-2">
              {socialLinks.map(({ name, href, Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/65 transition hover:border-white/30 hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                  <Icon aria-hidden="true" size={17} stroke={1.7} />
                </a>
              ))}
            </div>
            <p className="font-body mt-5 text-xs text-white/40">
              Powered by Stellar
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-5 sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-xs text-white/40">
            © {new Date().getFullYear()} Know. All rights reserved.
          </p>
          <p className="font-body text-xs text-white/35">
            Made for the love of art.
          </p>
        </div>
      </div>
    </footer>
  );
}
