"use client";

import { useState } from "react";
import Avatar, { type HoverPoint } from "./avatar";
import NavRow, { type Destination } from "./nav-row";
import { links, person } from "@/lib/content";

const destinations: Destination[] = [
  {
    index: "01",
    label: "Projects",
    href: "/projects",
    note: "Trade networks, shelter forecasting, and a travel planner in Java.",
  },
  {
    index: "02",
    label: "Skills",
    href: "/skills",
    note: "An interactive map of what I work with, and where I've used it.",
  },
  {
    index: "03",
    label: "About",
    href: "/about",
    note: "Temanggung to Toronto, in six chapters.",
  },
  {
    index: "04",
    label: "Contact",
    href: `mailto:${links.email}`,
    note: "Open to SWE and data internships.",
    external: true,
  },
];

export default function HomeScene() {
  const [target, setTarget] = useState<HoverPoint>(null);

  return (
    <>
      <section className="grid items-center gap-10 lg:grid-cols-[19rem_1fr] lg:gap-16">
        <div
          className="rise relative mx-auto aspect-square w-56 sm:w-64 lg:mx-0 lg:w-full"
          style={{ animationDelay: "60ms" }}
        >
          <div className="absolute inset-0 rounded-full border border-rule bg-card" />
          <div className="absolute inset-0 flex items-end justify-center overflow-hidden rounded-full">
            <div className="aspect-[5/6] w-[92%] translate-y-[7%]">
              <Avatar target={target} />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-6">
          <h1
            className="t-display rise text-balance"
            style={{ animationDelay: "120ms" }}
          >
            {person.name}
          </h1>
          <p
            className="t-lead rise max-w-[52ch]"
            style={{ animationDelay: "180ms" }}
          >
            {person.identity}
          </p>
          <ul
            className="rise flex flex-wrap gap-2"
            style={{ animationDelay: "240ms" }}
          >
            {person.places.map((place) => (
              <li
                key={place}
                className="t-meta rounded-full border border-rule bg-card px-3 py-1"
              >
                {place}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <nav
        aria-label="Sections"
        className="rise flex flex-col gap-6"
        style={{ animationDelay: "300ms" }}
      >
        <h2 className="t-eyebrow">Where to next</h2>
        <div className="flex flex-col border-b border-rule">
          {destinations.map((destination) => (
            <NavRow
              key={destination.label}
              destination={destination}
              onTarget={setTarget}
            />
          ))}
        </div>
      </nav>
    </>
  );
}
