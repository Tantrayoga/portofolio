# Questions to fill the site's gaps

**How to answer:** write your answer after each `→`. If you don't know or
don't want something shown, write **skip**, and I'll remove that line or
metric rather than leave a blank. Use real numbers only. A rough measured
number is fine if you tell me how you measured it.

> **Answered 2026-12-14 and applied.** No placeholders remain on the site
> (`npm run check:placeholders`). Kept as a record of what was asked; the
> answers themselves now live in `lib/content.ts`, `lib/architecture.ts` and
> `lib/media.ts`.

---

## A. About you (shown on every page)

1. **[TERM]** Which internship term are you looking for? For example, "Summer
   2027" or "Fall 2027". →
2. **[RESUME_PDF_PATH]** Do you have a résumé PDF to link? Put the file in
   `public/` and tell me its name. Or say **skip** to hide the button. →

## B. Bank Rakyat Indonesia internship

Keep your answers within what's public or what you'd say in an interview.

3. **When** was the internship? Give the month and year it started and ended.
   The site shows no dates for it yet. →
4. **[BRI_OUTCOME_1_WITH_METRIC]** What's the main thing you built or improved,
   with a number if you have one? For example, "Cut the runtime of report
   generation from X to Y". →
5. **[BRI_OUTCOME_2]** What's a second thing you did or shipped? →

## C. PERMIKATO

6. **[PERMIKATO_OUTCOMES]** What can you say about the following? Answer any
   that apply.
   - How many members are there? →
   - How many campuses does it cover? →
   - What events have you run, and roughly how many people came? →
   - Do you have any sponsors? →
   - Have you built any digital tools for it, such as permikato.com? →

## D. Competitive programming

7. **[CF_HANDLE]** What's your Codeforces handle? →
8. **[CF_RATING_AND_ACHIEVEMENT]** What's your rating or best achievement? For
   example, "Max rating 1600 (Expert)". Or say **skip** to hide the whole
   section. →

## E. ChronosML (your flagship project)

9. **[CHRONOSML_DATE]** When did you build it, in month and year? →
10. **[CHRONOSML_ROLE]** Did you build it solo, or with a team? If with a team,
    what did you own? →
11. **[CHRONOSML_REPO_URL]** What's the GitHub link? Or tell me it's private. →
12. **[CHRONOSML_THROUGHPUT]** What's the ingest throughput you measured? For
    example, "N rows/s". →
13. **[CHRONOSML_FEATURE_LATENCY]** What's the latency for computing rolling
    features? For example, "X ms per batch of N". →
14. **[CHRONOSML_VALIDATION_RESULTS]** What results came out of the
    cross-validation? Give the model metric across folds, or a speed-up from
    running the folds in parallel on Ray. →
15. **[CHRONOSML_RETROSPECTIVE]** What would you do differently next time? One
    or two sentences. →
16. **Architecture diagram numbers.** These appear on the diagram nodes. Answer
    any you measured, and **skip** the rest.
    - [CHRONOSML_STREAM_RATE] What's the rate data streams in? →
    - [CHRONOSML_BUFFER_THROUGHPUT] What's the throughput of the Arrow buffer? →
    - [CHRONOSML_BROKER_THROUGHPUT] What's the throughput of the Redis broker? →
    - [CHRONOSML_TRAINING_THROUGHPUT] What's the training throughput? →
    - [CHRONOSML_STORE_READ_LATENCY] What's the read latency of the feature
      store? →
17. **Accuracy check.** I wrote the ChronosML case study from a brief, not from
    your code. Is it accurate? It says you used Arrow zero-copy, a C++
    rolling-window extractor, Redis streams between stages, and Ray running
    sliding-window cross-validation. Correct anything that's wrong. →

## F. Quantitative Market Regime & Backtest Engine

18. **[STOCK_ENGINE_DATE]** When did you build it, in month and year? →
19. **[STOCK_ENGINE_ROLE]** Did you build it solo, or with a team? →
20. **[STOCK_ENGINE_REPO_URL]** What's the GitHub link? →
21. **[STOCK_UNIVERSE_SIZE]** Which assets did you test on? For example, "50 US
    large caps" or "the S&P 500 sectors". What date range did you use? →
22. **[STOCK_OOS_SHARPE]** What was the out-of-sample Sharpe ratio across all
    the folds? →
23. **[STOCK_BACKTEST_SUMMARY]** Summarise the final results in one sentence.
    For example: return, max drawdown, and how it compared with buy-and-hold. →
24. **[COSTS_BPS]** What transaction cost and slippage did you assume, in basis
    points? →
25. **[STOCK_ENGINE_RETROSPECTIVE]** What would you do differently next time? →
26. **Architecture diagram numbers.** Answer any you measured, and **skip** the
    rest.
    - [STOCK_INGEST_RATE] What's the ingestion rate? →
    - [STOCK_BACKTEST_RUNTIME] How long does a full walk-forward backtest take
      to run? →
    - [STOCK_API_LATENCY] What's the API's response latency? →
27. **Real backtest data.** Can you export the real results as JSON from the
    pipeline? If so, I'll swap out the sample data and remove the "sample"
    badge. →
28. **Accuracy check.** The case study says you used Celery and Redis to ingest
    OHLCV data, scikit-learn to classify regimes without supervision, and
    purged walk-forward with an embargo. Which clustering method did you use?
    For example, KMeans, GMM or HMM. Correct anything that's wrong. →

## G. Other projects

29. **[TRADE_QUANTIFIED_FINDING]** Global Trade Network: what's one concrete
    finding? For example, "Louvain found N blocs" or "the backbone kept X% of
    edges", or a surprising dependency it surfaced. →
30. **[SHELTER_TOPK_RESULT]** Toronto Shelter Signal: what was the Top-K regret
    result? Which model won, and by how much compared with the baseline? Did you
    place in the datathon? →
31. **[TORIO_TEST_COVERAGE]** Torio: what was the JUnit coverage, or how many
    tests were there? →
32. **[AIDLINK_OUTCOME]** AIDLINK: what was the outcome at NewHacks 2024? A
    placing, a demo, or anything else, even "no placing". →

## H. Screenshots and video

Put the files in `public/media/` and tell me the filenames. Use a 16:9 ratio
unless noted.

33. **ChronosML:** a screenshot of it running. For example, a terminal, a
    dashboard or the Ray dashboard. →
34. **Regime engine:** a screenshot of the React dashboard. →
35. **Toronto Shelter Signal:** a screenshot of the Tableau dashboard or the
    Streamlit map. →
36. **Torio:** a short screen recording (MP4) generating an itinerary, plus a
    still image to show before the video plays. Or a single screenshot. →
37. **AIDLINK:** a square (1:1) screenshot of the map. →

## I. Deployment

38. **Hosting.** Where do you want to host the site, for example Vercel? Will
    you use your own domain? →
