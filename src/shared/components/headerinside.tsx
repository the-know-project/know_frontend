"use client";

import Image from "next/image";
import { useState } from "react";
import { FaBell, FaRegUser } from "react-icons/fa6";
import UserDropdown from "./userdropdown";

export default function HeaderInside() {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border-subtle bg-surface px-page-gutter py-4">
      <div className="flex items-center gap-2">
        <Image src="/Know-Logo.png" alt="logo" height={20} width={20} />
        <input
          type="text"
          placeholder="Search"
          className="rounded-control border border-border-subtle bg-surface-raised px-2 py-1 text-body-sm text-text-primary placeholder:text-text-secondary"
        />
      </div>
      <div className="flex items-center gap-4">
        <button className="app-button-action py-1">Share your work</button>
        <FaBell className="h-5 w-5 text-text-secondary" />
        <div className="relative">
          <FaRegUser
            className="h-6 w-6 cursor-pointer"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          />
          {dropdownOpen && <UserDropdown />}
        </div>
      </div>
    </header>
  );
}