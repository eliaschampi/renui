# Benchmark

## 5.0.0

### A shop on the server

Requests a second for the same page, drawn by [`@renui/svelte/bun`](./BUN.md) and by SvelteKit 2.70.3 with each version of the library, with the Svelte of its time and with the newest. One process of Bun 1.5.0 each, on one machine (4 cores of an Intel Xeon at 2.1 GHz, Linux), sixteen visitors at a time, ten rounds of a second taken by turns, **2026-12-31**. The figure is the median, with the least and the most beside it.

|                                                  |  A shop with one island | The same with new data in each one |     A page without islands |
| ------------------------------------------------ | ----------------------: | ---------------------------------: | -------------------------: |
| SvelteKit, RenUI 4.0.0 with Svelte 5.56.4        |           883 (796–976) |                      929 (728–992) |        6,590 (5,648–7,665) |
| SvelteKit, RenUI 4.0.0 with Svelte 5.64.0        |           732 (615–809) |                      778 (593–853) |        6,565 (4,321–7,561) |
| SvelteKit, RenUI 5.0.0 with Svelte 5.64.0        |           760 (649–841) |                      810 (708–857) |        6,691 (5,212–7,480) |
| **On Bun, RenUI 5.0.0 with Svelte 5.64.0**       | **3,386** (2,468–3,573) |            **3,296** (3,023–3,811) | **66,191** (57,870–68,148) |
| Against SvelteKit with the same RenUI and Svelte |                    4.5× |                               4.1× |                       9.9× |
| Against 4.0.0 with the Svelte of its time        |                    3.8× |                               3.5× |                        10× |

**None of it comes from a newer Svelte.** On the server 5.64 draws some 16% fewer of these pages than 5.56.4 did, in SvelteKit and in the island of the page on Bun.

The shop is that of [`tests/shop`](../tests/shop/Shop.svelte): 24 products, a search and a cart, which Svelte draws in all of them. Everything is drawn again for each visitor: nothing is kept from the last one. The third page is a few lines, so its figure is mostly that of `Bun.serve`.

**These pages read nothing.** A page that waits for a database gains what drawing it cost and no more. The public store of Faztore, with PostgreSQL on the same machine, went from 659 to 1,168 requests a second on a page with little to read, from 212 to 281 on its catalog and from 141 to 157 on its home.

### Until a tap counts

Milliseconds from asking for that shop to the first press of **Add** that changes the total, in Chromium 161 with a processor six times slower than the machine, a runner of GitHub. The three stand behind the same proxy, which compresses their HTML. Median of ten rounds by turns, with the least and the most, **2026-12-31**.

|                                           | SvelteKit, 4.0.0, Svelte 5.56.4 | SvelteKit, 5.0.0, Svelte 5.64.0 |     On Bun, 5.0.0 | Against 4.0.0 |
| ----------------------------------------- | ------------------------------: | ------------------------------: | ----------------: | ------------: |
| At home, with a network that adds nothing |                   503 (483–513) |                   505 (489–509) | **291** (281–336) |          −42% |
| On a mobile network: 150 ms and 1.6 Mb/s  |                   945 (940–966) |                   932 (922–952) | **683** (670–699) |          −28% |
| Script that travels                       |                         41.9 KB |                         46.4 KB |       **24.4 KB** |          −42% |

The runners differ, so compare each column with the others and not with another day. The script of an island is bundled by Rolldown, the engine of Vite: Bun left 6.9 KB more of Svelte in the same one.

### In the browser

An app that stays in SvelteKit runs at the pace of 4.0: 5.0 is not faster there. Milliseconds of work on the main thread, measured **2026-12-31** on a MacBook with an Apple M4, Bun 1.5.0 and headless Chromium **159.0.8154.112**. The machine is not that of the tables below, so compare each table only with itself.

|                                                    | 4.0.0 | 5.0.0 | Change | 95% 4.0.0 | 95% 5.0.0 |
| -------------------------------------------------- | ----: | ----: | -----: | --------: | --------: |
| **160 products with their picture**: show them     |  30.5 |  31.4 |    +3% |      36.1 |      37.3 |
| Scroll ten screens                                 |  14.3 |  12.8 |   −11% |      18.6 |      17.3 |
| Take them away                                     |   7.2 |   7.1 |    −2% |       8.0 |       7.6 |
| **A year of days, as a line and as bars**: show it |   8.3 |   8.6 |    +4% |      11.2 |      10.9 |
| Follow the pointer for 20 frames                   |  48.3 |  49.6 |    +3% |      56.2 |      57.0 |
| Take it away                                       |   2.3 |   2.3 |    −1% |       2.6 |       2.6 |
| **60 cards with 300 components**: show them        |  11.7 |  11.7 |     0% |      16.2 |      16.0 |
| Move the 60 sliders                                |   6.3 |   6.1 |    −3% |       6.8 |       6.8 |
| Take them away                                     |   1.3 |   1.3 |    +1% |       1.4 |       1.5 |
| **24 fields and a table of 100 rows**: show them   |  20.4 |  20.6 |    +1% |      27.0 |      27.3 |
| Turn the page of the table                         |  16.4 |  16.2 |    −1% |      23.4 |      18.2 |
| Open the menu of a row                             |   3.8 |   3.8 |    −1% |       4.0 |       4.0 |
| Take them away                                     |   2.7 |   2.7 |     0% |       2.9 |       2.9 |

Nodes, listeners and memory are the same, to 0.1%. Four per cent is the noise of this machine; the scroll of the shop is the one figure beyond it. These are of the first draft of 5.0.0, before the pages on Bun, which left these components as they were but for the panels of `Workspace` and where a dialog starts.

## 2.3.1, 3.1.0 and 4.0.0

Measured **2026-12-23** on a laptop with an AMD Ryzen 7 5700U and its Radeon graphics, Linux, Node 22.23.3 and headless Chromium **159.0.8154.113**: the source of every version, built for production with the same Svelte 5.56.4 and Vite. What each one makes a page download is in the [Lightweight Contract](../README.md#lightweight-contract).

### Results

Milliseconds of work on the main thread. Half of the samples are under the first figures and 95% under the second. The change is from 3.1.0 to 4.0.0.

| 160 products with their picture |  2.3.1 |  3.1.0 |  4.0.0 | Change | 95% 2.3.1 | 95% 3.1.0 | 95% 4.0.0 |
| ------------------------------- | -----: | -----: | -----: | -----: | --------: | --------: | --------: |
| Show them                       |  133.3 |  125.3 |   91.8 |   −27% |     155.6 |     150.2 |     114.8 |
| Scroll ten screens              |   45.2 |   78.6 |   52.2 |   −34% |      87.8 |     140.4 |      73.8 |
| Take them away                  |    6.6 |    7.1 |    7.0 |    −1% |       8.4 |       9.9 |       9.1 |
| Nodes                           | 11,862 | 11,539 | 11,540 |     0% |           |           |           |
| Listeners                       |    340 |    336 |    336 |     0% |           |           |           |
| Memory, KB                      |  5,354 |  5,179 |  5,057 |    −2% |           |           |           |

| A year of days, as a line and as bars | 2.3.1 | 3.1.0 | 4.0.0 | Change | 95% 2.3.1 | 95% 3.1.0 | 95% 4.0.0 |
| ------------------------------------- | ----: | ----: | ----: | -----: | --------: | --------: | --------: |
| Show them                             |  34.0 |  38.3 |  15.5 |   −59% |      44.6 |      60.8 |      23.9 |
| Follow the pointer for 20 frames      | 166.9 | 203.0 |  77.6 |   −62% |     194.4 |     250.6 |      94.0 |
| Take them away                        |   3.8 |   4.3 |   2.5 |   −41% |       4.8 |       5.0 |       2.9 |
| Nodes                                 |   618 |   595 |   230 |   −61% |           |           |           |
| Listeners                             |    34 |    30 |    28 |    −7% |           |           |           |
| Memory, KB                            | 2,591 | 2,549 | 1,840 |   −28% |           |           |           |

| 60 cards with 300 components | 2.3.1 | 3.1.0 | 4.0.0 | Change | 95% 2.3.1 | 95% 3.1.0 | 95% 4.0.0 |
| ---------------------------- | ----: | ----: | ----: | -----: | --------: | --------: | --------: |
| Show them                    |  33.6 |  30.6 |  31.6 |    +3% |      48.1 |      40.8 |      44.4 |
| Move the 60 sliders          |  26.2 |  18.5 |  20.3 |   +10% |      43.5 |      26.5 |      31.2 |
| Take them away               |   4.2 |   3.9 |   4.1 |    +7% |       6.1 |       5.6 |       9.8 |
| Nodes                        | 5,214 | 4,739 | 4,740 |     0% |           |           |           |
| Listeners                    |    81 |    77 |    77 |     0% |           |           |           |
| Memory, KB                   | 2,683 | 2,580 | 2,580 |     0% |           |           |           |

| 24 fields and a table of 100 rows | 2.3.1 | 3.1.0 | 4.0.0 | Change | 95% 2.3.1 | 95% 3.1.0 | 95% 4.0.0 |
| --------------------------------- | ----: | ----: | ----: | -----: | --------: | --------: | --------: |
| Show them                         |  68.2 |  63.8 |  64.8 |    +2% |      91.3 |      87.7 |      86.7 |
| Turn the page of the table        |  65.3 |  67.5 |  71.1 |    +5% |     103.1 |      88.5 |     122.6 |
| Open the menu of a row            |  12.0 |  14.2 |  14.9 |    +5% |      29.4 |      25.1 |      23.8 |
| Take them away                    |   5.4 |   8.5 |   8.7 |    +2% |      12.3 |      24.8 |      19.7 |
| Nodes                             | 9,654 | 9,177 | 9,196 |     0% |           |           |           |
| Listeners                         |   338 |   654 |   654 |     0% |           |           |           |
| Memory, KB                        | 6,176 | 5,824 | 5,834 |     0% |           |           |           |

A shop shows 27% sooner than with 3.1.0 and scrolls with a third less work; ten screens of it still take 7 ms more than with 2.3.1. Charts cost two fifths: all the bars are one shape, and following the pointer moves one mark instead of drawing each bar again. Controls and tables cost about the same. The largest difference, 2 ms, is that of moving 60 sliders, which took 6 ms more with 2.3.1.

Against 2.3.1 a menu opens 3 ms later, still within one frame of a 60 Hz screen (16.7 ms), and leaving the page takes 3 ms more: every menu and tooltip is a popover of the browser, whose events do not bubble, so each one listens to its own.

### Glass without a blur

Glass usually means `backdrop-filter`, which the graphics card pays again in every frame that moves. The panes of 4.0 are a translucent color over a light that is soft already. This is the same shop scrolled 5,000 px in two seconds; the last column adds a real blur of 20px under each card.

|                                     | 2.3.1 | 3.1.0 | 4.0.0 | 4.0.0 with a blur |
| ----------------------------------- | ----: | ----: | ----: | ----------------: |
| Main thread, ms                     |   894 |   985 |   206 |               298 |
| Graphics card, ms                   |  45.7 |  22.5 |  23.0 |              43.7 |
| Frames lost, of 123                 |     3 |     8 |     0 |                 0 |
| Frames lost without a graphics card |     5 |     8 |     0 |                70 |

The blur doubles the work of the graphics card, and a machine that draws without one, such as a remote desktop, loses more than half of the frames. What the main thread saved is the shimmer of the pictures still to load: each repainted itself all the time, on screen or not. A picture waits still now, and a `Skeleton` moves its light on the compositor.

These figures add up a trace of the development build, median of 7 runs, and of 5 without a graphics card. Compare them with each other, not with the tables above.

## Method

[`scripts/benchmark-shop.mjs`](../scripts/benchmark-shop.mjs) takes the tables of the server, as it says above them.

[`scripts/benchmark.mjs`](../scripts/benchmark.mjs) builds four pages with each version and opens them at 1440 × 1000 with motion on, as most people have it:

- **Controls**: 60 cards, each with a `Button`, a `Chip`, a `Progress` and a `Slider`, in the six colors.
- **Records**: a card with 24 fields, and a `Table` of 100 rows, each with a checkbox, an `Avatar`, a `Chip`, a `Button` with its `Tooltip` and a `Dropdown`.
- **Storefront**: 160 linked `Card`s, each with an `Image`, a `Chip` and a `Button`. The scroll goes down a screen in each frame.
- **Charts**: a `DashboardChart` and a `DashboardBarChart` of 365 points. A pointer crosses each one in ten frames.

After 10 rounds to warm up it takes 40 samples of every step, the versions by turns so that none pays alone for a machine that heats up. A sample is the processor time of the main thread from the step until two frames later: script, style, layout and paint, without the wait between frames. Nodes, listeners and memory are what the page holds once it is shown and the garbage is collected.

The tables of the browser leave out the graphics card, the network and hydration. They come from one machine and one browser, a processor made slower is not a phone, and the time of Safari and of Firefox has not been measured, a few percent are noise, and they say nothing about other libraries.

## Reproduce

The shop on the server, and in a browser that goes as slow as a phone:

```bash
bun scripts/benchmark-shop.mjs 4.0.0
bun scripts/benchmark-shop.mjs 4.0.0 --tap
```

The four pages in the browser:

```bash
for version in 3.1.0 4.0.0; do
	git worktree add --detach ../renui-$version v$version
	(cd ../renui-$version && bun install --frozen-lockfile)
done
bun scripts/benchmark.mjs ../renui-3.1.0 ../renui-4.0.0
```

It takes three minutes and uses the Chromium of Playwright (`bunx playwright install chromium`). Leave the machine alone meanwhile: what else runs shows in the 95%.
