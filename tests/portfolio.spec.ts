import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
  Verification suite for the portfolio. Run against the production build:

    npm run build && npm run test:e2e

  What it proves: no horizontal overflow at 375px, WCAG 2.2 AA with axe-core
  in both themes, full keyboard operation of the command palette and the
  architecture stepper, both layers of reduced-motion handling, readable content
  with JavaScript disabled, and the content rules (no GPA anywhere).
*/

const CASE_STUDIES = [
  "ask-toronto",
  "chronosml",
  "global-trade-network",
  "toronto-shelter-signal",
  "torio",
  "aidlink",
];

const ROUTES = [
  "/",
  "/skills",
  "/projects",
  ...CASE_STUDIES.map((slug) => `/projects/${slug}`),
  "/this-page-does-not-exist",
];

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/** Lets entrance transitions finish, so colours are sampled at rest. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(700);
}

/* -------------------------------------------------------------------------- */

test.describe("layout at 375px", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ROUTES) {
    test(`no horizontal overflow: ${route}`, async ({ page }) => {
      await page.goto(route);
      await settle(page);
      const overflow = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(overflow.scroll, "page must not scroll sideways").toBeLessThanOrEqual(overflow.client);
    });
  }

  test("home scrolls normally on a phone", async ({ page }) => {
    await page.goto("/");
    const overflowY = await page.evaluate(
      () => getComputedStyle(document.querySelector(".home-screen")!).overflowY,
    );
    expect(overflowY).not.toBe("hidden");
  });
});

/* -------------------------------------------------------------------------- */

test.describe("accessibility: axe-core, WCAG 2.2 AA", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const route of ROUTES) {
      test(`${theme}: ${route}`, async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
        await page.goto(route);
        await settle(page);
        expect(await page.evaluate(() => document.documentElement.dataset.theme ?? "light")).toBe(theme);

        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        const summary = results.violations.map(
          (v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(" ")}`,
        );
        expect(summary, summary.join("\n")).toEqual([]);
      });
    }
  }

  test("phone layout passes too (skills matrix)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const route of ["/", "/skills", "/projects/ask-toronto"]) {
      await page.goto(route);
      await settle(page);
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(results.violations.map((v) => `${route}: ${v.id}`)).toEqual([]);
    }
  });

  test("skip link is the first focusable element", async ({ page }) => {
    await page.goto("/projects");
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toHaveText("Skip to main content");
    await expect(focused).toHaveAttribute("href", "#main");
  });

  test("focus ring is visible and uses the accent", async ({ page }) => {
    await page.goto("/projects");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    // transition-colors also animates outline-color, so wait before sampling.
    await page.waitForTimeout(450);
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!);
      return { width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor };
    });
    expect(outline.style).toBe("solid");
    expect(outline.width).toBe("2px");
    expect(outline.color).toBe("rgb(31, 79, 216)");
  });
});

/* -------------------------------------------------------------------------- */

test.describe("command palette", () => {
  test("opens with the shortcut, filters, and navigates by keyboard alone", async ({ page }) => {
    await page.goto("/");
    await settle(page);

    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Command palette" });
    await expect(dialog).toBeVisible();

    const input = page.getByRole("combobox");
    await expect(input).toBeFocused();

    // Arrowing moves the active descendant without moving focus.
    const first = await input.getAttribute("aria-activedescendant");
    await page.keyboard.press("ArrowDown");
    const second = await input.getAttribute("aria-activedescendant");
    expect(second).not.toBe(first);
    await expect(input).toBeFocused();
    await expect(page.locator(`#${second}`)).toHaveAttribute("aria-selected", "true");

    await input.fill("chronos");
    await expect(page.getByRole("option")).toHaveCount(1);
    await expect(page.getByRole("option", { name: /ChronosML/ })).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects\/chronosml$/);
    await expect(dialog).toBeHidden();
    // The outgoing page is still in the DOM for a moment during the transition.
    await expect(page.getByRole("heading", { level: 1, name: "ChronosML" }).last()).toBeVisible();
  });

  test("Escape closes it and returns focus to the trigger; Tab is trapped", async ({ page }) => {
    await page.goto("/skills");
    await settle(page);

    const trigger = page.getByRole("button", { name: /open the command palette/i });
    await trigger.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Command palette" });
    await expect(dialog).toBeVisible();

    // Focus cycles between the input and the close button, never behind.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Close command palette" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("combobox")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("toggles the theme and copies the email", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    await settle(page);

    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("dark theme");
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("copy email");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: "Email copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("arieltantra1@gmail.com");
  });

  test("lists every case study", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox").fill("/projects/");
    await expect(page.getByRole("option")).toHaveCount(CASE_STUDIES.length);
  });
});

/* -------------------------------------------------------------------------- */

test.describe("projects content", () => {
  test("home links both flagship projects with their headline numbers", async ({ page }) => {
    await page.goto("/");
    const flagship = page.getByRole("navigation", { name: "Flagship work" });
    await expect(flagship.getByRole("link", { name: /Ask Toronto.*23% → 59%/ })).toHaveAttribute(
      "href",
      "/projects/ask-toronto",
    );
    await expect(flagship.getByRole("link", { name: /ChronosML.*15\.2M/ })).toHaveAttribute("href", "/projects/chronosml");
  });

  test("team work is labelled as team work", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("article#global-trade-network")).toContainText("Team project");
    await page.goto("/projects/aidlink");
    await expect(page.getByText("I built the Flask backend and Firebase realtime state")).toBeVisible();
  });

  test("Ask Toronto leads, and removed work is gone", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("main article").first()).toHaveAttribute("id", "ask-toronto");
    await expect(page.getByText("Codeforces")).toHaveCount(0);
    await expect(page.getByText(/regime engine/i)).toHaveCount(0);

    const response = await page.goto("/projects/stock-regime-engine");
    expect(response?.status()).toBe(404);
  });

  test("projects without a screenshot or diagram get a text-only card", async ({ page }) => {
    await page.goto("/projects");
    const card = page.locator("article#toronto-shelter-signal");
    await expect(card.getByRole("heading", { name: "Toronto Shelter Signal" })).toBeVisible();
    await expect(card.locator("img, svg[role='img'], figure")).toHaveCount(0);
  });

  test("BRI shows the title, office and dates", async ({ page }) => {
    await page.goto("/projects");
    const bri = page.locator("article#bri");
    await expect(bri.getByRole("heading", { name: "Bank Rakyat Indonesia" })).toBeVisible();
    await expect(bri).toContainText("Software Engineering Intern · Regional Office Yogyakarta");
    await expect(bri).toContainText("Jul 2025 – Aug 2025");
    await expect(bri).not.toContainText(/air.?gapped/i);
  });

  test("the ChronosML gallery opens with each image's own description", async ({ page }) => {
    await page.goto("/projects/chronosml");
    await page.getByRole("button", { name: /View all 2 images/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("img")).toHaveAttribute("alt", /Live market replay/);
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("img")).toHaveAttribute("alt", /Latency on an Apple M4 Pro/);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("Ask Toronto shows its demo, refusal and results, and links the model", async ({ page }) => {
    await page.goto("/projects/ask-toronto");
    await expect(page.getByRole("link", { name: /Model on Hugging Face/ })).toHaveAttribute(
      "href",
      "https://huggingface.co/tantrayoga/ask-toronto-sql-gguf",
    );
    await page.getByRole("button", { name: /View all 3 images/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("img")).toHaveAttribute("alt", /answering a question/);
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("img")).toHaveAttribute("alt", /ABSTAIN/);
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("img")).toHaveAttribute("alt", /reliability/);
  });
});

/* -------------------------------------------------------------------------- */

test.describe("architecture stepper", () => {
  test("steps by button and by selecting a node from the keyboard", async ({ page }) => {
    await page.goto("/projects/chronosml");
    const stepper = page.getByRole("figure", { name: "ChronosML hot path" });
    await expect(stepper.getByRole("heading", { level: 3 })).toHaveText("Ingest Thread");

    await stepper.getByRole("button", { name: "Next step" }).press("Enter");
    await expect(stepper.getByRole("heading", { level: 3 })).toHaveText("SPSC Ring Buffer");

    const node = stepper.getByRole("button", { name: /Step 5 of 6/ });
    await node.focus();
    await page.keyboard.press("Enter");
    await expect(node).toHaveAttribute("aria-pressed", "true");
    await expect(stepper.getByRole("heading", { level: 3 })).toHaveText("Order-Book Imbalance");
  });
});

/* -------------------------------------------------------------------------- */

test.describe("reduced motion", () => {
  test.describe("OS setting", () => {
    test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

    test("skills falls back to the matrix; the graph is never loaded", async ({ page }) => {
      const requested: string[] = [];
      page.on("request", (r) => requested.push(r.url()));
      await page.goto("/skills");
      await settle(page);

      await expect(page.getByRole("table")).toBeVisible();
      await expect(page.getByRole("rowheader", { name: "Python", exact: true })).toBeVisible();
      await expect(page.getByRole("group", { name: /Skills graph/ })).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Switch to Graph View" })).toBeVisible();
    });

    test("home has no backdrop and the avatar holds a static pose", async ({ page }) => {
      await page.goto("/");
      await settle(page);
      await expect(page.locator("canvas")).toHaveCount(0);
      await expect(page.getByRole("switch", { name: "Reduced motion" })).toHaveAttribute("aria-checked", "true");

      const avatar = page.getByRole("img", { name: "Illustrated avatar of Ariel" });
      const before = await avatar.innerHTML();
      await page.mouse.move(200, 200);
      await page.mouse.move(1200, 700);
      await page.waitForTimeout(600);
      expect(await avatar.innerHTML()).toBe(before);
    });
  });

  test.describe("on-page toggle", () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test("turns the backdrop off immediately, and persists", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("canvas")).toHaveCount(1, { timeout: 10_000 });

      const toggle = page.getByRole("switch", { name: "Reduced motion" });
      await expect(toggle).toHaveAttribute("aria-checked", "false");
      await toggle.click();

      await expect(toggle).toHaveAttribute("aria-checked", "true");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
      await expect(page.locator("canvas")).toHaveCount(0);
      await expect(page.locator("html.lenis")).toHaveCount(0);

      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
      await page.waitForTimeout(2500);
      await expect(page.locator("canvas")).toHaveCount(0);
    });

    test("with motion on, the skills graph is the default and can be switched", async ({ page }) => {
      await page.goto("/skills");
      const graph = page.getByRole("group", { name: /Skills graph/ });
      await expect(graph).toBeVisible({ timeout: 10_000 });

      // Select a skill from the keyboard: the inspector slides over.
      const python = graph.getByRole("button", { name: /^Python,/ });
      await python.focus();
      await page.keyboard.press("Enter");
      await expect(python).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("complementary", { name: "Python details" })).toBeVisible();

      await page.getByRole("button", { name: "Switch to Matrix / Table View" }).click();
      await expect(page.getByRole("table")).toBeVisible();
      await expect(graph).toHaveCount(0);
    });
  });
});

/* -------------------------------------------------------------------------- */

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });

  test("home shows the name, positioning and contact links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ariel Tantrayoga Pinaringan");
    await expect(page.getByRole("link", { name: /GitHub/ }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "arieltantra1@gmail.com" }).first()).toBeVisible();
  });

  test("the about page is parked: /about is a 404 and nothing links to it", async ({ page }) => {
    const response = await page.goto("/about");
    expect(response?.status()).toBe(404);
    for (const route of ["/", "/skills", "/projects"]) {
      await page.goto(route);
      await expect(page.locator('a[href="/about"]')).toHaveCount(0);
    }
  });

  test("skills shows the matrix", async ({ page }) => {
    await page.goto("/skills");
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("rowheader", { name: "PyTorch", exact: true })).toBeVisible();
  });

  test("case studies are complete, including every architecture stage", async ({ page }) => {
    await page.goto("/projects/ask-toronto");
    await expect(page.getByRole("heading", { name: "The problem" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Key engineering decisions and tradeoffs" })).toBeVisible();
    await expect(page.getByText("Safety Layer").first()).toBeVisible();

    await page.goto("/projects/chronosml");
    await expect(page.getByText("SPSC Ring Buffer").first()).toBeVisible();
  });
});

/* -------------------------------------------------------------------------- */

test.describe("content rules and performance guardrails", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const route of ROUTES) {
    test(`no unfilled [PLACEHOLDER] is visible: ${route}`, async ({ page }) => {
      await page.goto(route);
      expect(await page.locator("body").innerText()).not.toMatch(/\[[A-Z][A-Z0-9_]{2,}(:[^\]]*)?\]/);
    });

    test(`no GPA anywhere: ${route}`, async ({ page }) => {
      await page.goto(route);
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/\bC?GPA\b/i);
      expect(text).not.toContain("3.84");
      expect(text).not.toMatch(/Dean.s List/i);
    });
  }

  test("hero text is fully opaque in the server HTML (LCP is never faded in)", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    const opacity = await page.locator("h1").evaluate((el) => {
      let node: Element | null = el;
      let total = 1;
      while (node) {
        total *= Number(getComputedStyle(node).opacity);
        node = node.parentElement;
      }
      return total;
    });
    expect(opacity).toBe(1);
    await context.close();
  });

  test("home is one screen with no scroll on desktop", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    const fits = await page.evaluate(
      () => document.documentElement.scrollHeight <= window.innerHeight + 1,
    );
    expect(fits).toBe(true);
  });

  test("the native cursor is never hidden and there is no preloader", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    const cursor = await page.evaluate(() => getComputedStyle(document.body).cursor);
    expect(cursor).not.toBe("none");
    await expect(page.locator("html.preloading")).toHaveCount(0);
  });

  for (const route of ["/", "/skills", "/projects", "/projects/ask-toronto"]) {
    test(`cumulative layout shift stays under 0.05: ${route}`, async ({ page }) => {
      await page.addInitScript(() => {
        (window as unknown as { __cls: number }).__cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
            if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto(route);
      await settle(page);
      await page.waitForTimeout(1500);
      const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
      expect(cls).toBeLessThanOrEqual(0.05);
    });
  }

  test("three.js and d3 are not in the initial home payload", async ({ page }) => {
    const scripts: string[] = [];
    page.on("response", async (response) => {
      if (response.request().resourceType() !== "script") return;
      scripts.push(await response.text().catch(() => ""));
    });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const initial = scripts.join("\n");
    expect(initial).not.toContain("WebGLRenderer");
    expect(initial).not.toContain("forceSimulation");
  });
});
