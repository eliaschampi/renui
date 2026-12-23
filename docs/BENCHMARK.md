# Browser benchmark: 2.3.1 and 3.0.0

Measured **2026-12-23** on an Apple M4 with macOS 27.0.1, Node 26.13.1 and headless Chromium **159.0.8154.112**: the source of both versions, built for production with the same Svelte 5.56.4 and Vite. What each one makes a page download is in the [Lightweight Contract](../README.md#lightweight-contract).

## Results

Milliseconds of work on the main thread. Half of the samples are under the first pair of figures and 95% under the second.

| 60 cards with 300 components | 2.3.1 | 3.0.0 | Change | 95% 2.3.1 | 95% 3.0.0 |
| ---------------------------- | ----: | ----: | -----: | --------: | --------: |
| Show them                    |  15.8 |  13.9 |   −12% |      24.3 |      19.6 |
| Move the 60 sliders          |  11.3 |   7.6 |   −33% |      12.3 |       8.2 |
| Take them away               |   1.6 |   1.7 |    +5% |       1.7 |       2.0 |
| Nodes                        | 5,214 | 4,739 |    −9% |           |           |
| Listeners                    |    82 |    80 |    −2% |           |           |
| Memory, KB                   | 2,724 | 2,619 |    −4% |           |           |

| 24 fields and a table of 100 rows | 2.3.1 | 3.0.0 | Change | 95% 2.3.1 | 95% 3.0.0 |
| --------------------------------- | ----: | ----: | -----: | --------: | --------: |
| Show them                         |  29.4 |  28.4 |    −3% |      32.1 |      31.0 |
| Turn the page of the table        |  29.1 |  28.8 |    −1% |      34.4 |      35.4 |
| Open the menu of a row            |   4.0 |   5.9 |   +46% |       8.5 |      11.8 |
| Take them away                    |   2.7 |   3.6 |   +34% |       3.9 |       4.3 |
| Nodes                             | 9,654 | 9,177 |    −5% |           |           |
| Listeners                         |   339 |   657 |   +94% |           |           |
| Memory, KB                        | 6,220 | 5,875 |    −6% |           |           |

Controls show sooner and answer in two thirds of the time. A form with a table costs the same to show and to page through. A menu opens 2 ms later than it did, still within one frame of a 60 Hz screen (16.7 ms), and leaving the page takes 1 ms more: every menu and tooltip is a popover of the browser now, whose events do not bubble, so each one listens to its own.

## Method

[`scripts/benchmark.mjs`](../scripts/benchmark.mjs) builds two pages with each version and opens them at 1440 × 1000 with motion on, as most people have it:

- **Controls**: 60 cards, each with a `Button`, a `Chip`, a `Progress` and a `Slider`, in the six colors.
- **Records**: a card with 24 fields, and a `Table` of 100 rows, each with a checkbox, an `Avatar`, a `Chip`, a `Button` with its `Tooltip` and a `Dropdown`.

After 10 rounds to warm up it takes 40 samples of every step, the two versions by turns so that neither pays alone for a machine that heats up. A sample is the processor time of the main thread from the step until two frames later: script, style, layout and paint, without the wait between frames. Nodes, listeners and memory are what the page holds once it is shown and the garbage is collected.

The figures leave out the graphics card, the network and hydration. They come from one machine and one browser: Safari and Firefox have not been measured, a few percent are noise, and they say nothing about other libraries.

## Reproduce

```bash
git worktree add --detach ../renui-2.3.1 v2.3.1
pnpm --dir ../renui-2.3.1 install --ignore-scripts --frozen-lockfile
node scripts/benchmark.mjs ../renui-2.3.1
```

It takes half a minute and uses the Chromium it finds; `BROWSER=/path/to/chromium` names another. Leave the machine alone meanwhile: what else runs shows in the 95%.
