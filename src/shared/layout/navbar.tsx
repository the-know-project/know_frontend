"use client";

import { IconArrowRight } from "@tabler/icons-react";
import {
  NavbarLogo,
  Navbar,
  NavBody,
  NavItems,
  NavbarButton,
  MobileNav,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "../ui/resizable-navbar";
import { INavItems } from "@/src/constants/constants";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Nav() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    setIsMobileMenuOpen(false);
    router.push("/role");
  };

  const handleLogin = () => {
    setIsMobileMenuOpen(false);
    router.push("/login");
  };

  const handleSmoothScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    e.preventDefault();
    const targetId = href.replace("#", "");
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    setIsMobileMenuOpen(false);
  };

  return (
    <div className="relative">
      <Navbar className="bg-black">
        {/* Desktop Nav */}
        <NavBody>
          <NavbarLogo />
          <NavItems
            items={INavItems}
            className="font-display text-display text-text-inverse font-medium tracking-wider"
            onSmoothScroll={handleSmoothScroll}
          />

          <NavbarButton colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}>
            <button
              onClick={handleGetStarted}
              className="button_base group cursor-pointer py-1.5"
            >
              Get Started{" "}
              <IconArrowRight width={20} height={20} className="button_icon" />
            </button>
          </NavbarButton>
        </NavBody>

        {/* Mobile Nav */}
        <MobileNav className="w-full bg-black">
          <MobileNavHeader className="pr-2">
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>
          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
            className="mt-5"
          >
            {INavItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={(e) => handleSmoothScroll(e, item.link)}
                className="text-text-inverse relative"
              >
                <span className="font-display block">{item.name}</span>
              </a>
            ))}

            <div className="flex w-full flex-col items-start">
              <NavbarButton
                className="mt-5 flex w-full items-center justify-center"
                colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}
              >
                <button
                  onClick={handleGetStarted}
                  className="group button_base w-full justify-center self-center py-2 text-sm"
                >
                  Get Started{" "}
                  <IconArrowRight
                    width={20}
                    height={20}
                    className="button_icon"
                  />
                </button>
              </NavbarButton>

              <NavbarButton
                className="mt-5 flex w-full items-center justify-center"
                colors={["var(--action-surface)"]}
              >
                <button
                  onClick={handleLogin}
                  className="group button_base w-full justify-center self-center py-2 text-sm text-white"
                >
                  Login
                  <IconArrowRight
                    width={20}
                    height={20}
                    className="button_icon"
                  />
                </button>
              </NavbarButton>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>
    </div>
  );
}
