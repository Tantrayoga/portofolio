"use client";

import { useState } from "react";
import Avatar, { type HoverPoint } from "./avatar";
import NavLink from "./nav-link";

export default function HomeScene() {
  const [target, setTarget] = useState<HoverPoint>(null);

  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      <div className="w-64 sm:w-72 md:w-80 aspect-[5/6]">
        <Avatar target={target} />
      </div>

      <div className="flex flex-col items-center gap-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
          Ariel Tantrayoga
        </h1>
        <p className="text-muted text-sm sm:text-base">
          CS + Data Science student at the University of Toronto.
        </p>
      </div>

      <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        <NavLink href="/about" onTarget={setTarget}>
          About
        </NavLink>
        <NavLink href="/skills" onTarget={setTarget}>
          Skills
        </NavLink>
        <NavLink href="/projects" onTarget={setTarget}>
          Projects
        </NavLink>
        <NavLink
          href="mailto:arieltantra1@gmail.com"
          onTarget={setTarget}
          external
        >
          Contact
        </NavLink>
      </nav>
    </main>
  );
}
