"use client";

import { useEffect, useState } from "react";
import Avatar from "./avatar";
import HomeChat from "./home-chat";
import RevealLines from "./motion/reveal-lines";
import { person } from "@/lib/content";

export default function HomeScene() {
  const [smiling, setSmiling] = useState(false);

  // The homepage is a single screen — nothing below the fold to reach.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <section className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 px-6 py-6 text-center">
      <div
        className="rise h-32 w-32 shrink-0 sm:h-44 sm:w-44 lg:h-52 lg:w-52"
        style={{ animationDelay: "60ms" }}
      >
        <Avatar smiling={smiling} />
      </div>

      <div
        className="rise flex flex-col items-center gap-2"
        style={{ animationDelay: "130ms" }}
      >
        <RevealLines as="h1" className="t-page" lines={[`Hi, I'm ${person.firstName}.`]} />
        <p className="t-lead max-w-[46ch] text-balance">{person.identity}</p>
      </div>

      <div
        className="rise flex w-full justify-center"
        style={{ animationDelay: "200ms" }}
      >
        <HomeChat onHoverChange={setSmiling} />
      </div>
    </section>
  );
}
