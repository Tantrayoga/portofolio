"use client";

import { useState } from "react";
import Avatar, { type HoverPoint } from "./avatar";
import NavTile from "./nav-tile";
import { destinations, person } from "@/lib/content";

/* Node positions on the ring — a quiet nod to the graph work, not decoration. */
const nodes = [
  { cx: 41.5, cy: 1.8 },
  { cx: 90.1, cy: 21.9 },
  { cx: 92.4, cy: 74.5 },
  { cx: 37.3, cy: 97.3 },
  { cx: 1.7, cy: 58.5 },
];

export default function HomeScene() {
  const [target, setTarget] = useState<HoverPoint>(null);

  return (
    <>
      <section className="grid items-center gap-12 lg:grid-cols-[20rem_1fr] lg:gap-16">
        <div
          className="rise relative mx-auto aspect-square w-60 sm:w-72 lg:mx-0 lg:w-full"
          style={{ animationDelay: "80ms" }}
        >
          <div className="absolute inset-0 rounded-full bg-surface" />
          <svg
            viewBox="0 0 100 100"
            aria-hidden
            className="absolute inset-0 h-full w-full"
          >
            <circle
              cx="50"
              cy="50"
              r="49"
              fill="none"
              stroke="var(--line)"
              strokeWidth="0.5"
            />
            {nodes.map((node) => (
              <circle
                key={`${node.cx}-${node.cy}`}
                cx={node.cx}
                cy={node.cy}
                r="1.5"
                fill="var(--turmeric)"
                opacity="0.55"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex items-end justify-center overflow-hidden rounded-full">
            <div className="aspect-[5/6] w-[92%] translate-y-[7%]">
              <Avatar target={target} />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
          <h1
            className="t-display rise text-balance"
            style={{ animationDelay: "140ms" }}
          >
            {person.name}
          </h1>
          <p
            className="t-lead rise max-w-[46ch] text-balance"
            style={{ animationDelay: "200ms" }}
          >
            {person.identity}
          </p>
          <ul
            className="rise flex flex-wrap justify-center gap-2 lg:justify-start"
            style={{ animationDelay: "260ms" }}
          >
            {person.places.map((place) => (
              <li
                key={place}
                className="t-meta rounded-full border border-line px-3 py-1"
              >
                {place}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <nav
        aria-label="Sections"
        className="rise flex flex-col gap-4"
        style={{ animationDelay: "320ms" }}
      >
        <h2 className="t-eyebrow">Where to next</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {destinations.map((destination) => (
            <NavTile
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
