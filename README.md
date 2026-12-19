# Election Search

**Requirements draft 0.1 · 19 December 2026 · Awaiting review**

[Read or search the draft on GitHub Pages](https://masiarek.github.io/election-search/) · [Start with the examples](EXAMPLES.md) · [Review the five decisions](DECISIONS.md)

Election Search is a proposed Rust library for finding small elections with interesting results, explaining why they happen and measuring their frequency under stated assumptions. The site lets readers search the proposal and inspect worked examples. The Rust search and simulation functions are awaiting a scope decision.

## What would be useful first?

Give the library a question like “Can the same nine rankings elect different winners without a tie?” It should return the ballots, both counts and a short explanation that a reader can check on paper. The [first example](EXAMPLES.md#same-rankings) gives Avi a 5–4 win under [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html), or instant runoff voting, while Ranked Robin elects Brook. RCV is the broader family of ranked choice methods.

I recommend starting with one reproducible example and a way to check it. After the count is trustworthy, use the same definition of the event in a frequency study. This keeps “can it happen?” separate from “how often does it happen under this model?”

## What readers can review

| Page | Question |
| --- | --- |
| [Examples](EXAMPLES.md) | Would these answers help teach or investigate an election? |
| [Functional specification](FSD.md) | What would the software accept, do and return? |
| [Study design](STUDIES.md) | What is the denominator? Which assumptions might change the answer? |
| [Tests and traceability](TESTS.md) | What would catch an incorrect winner, path or rate? |
| [Reference cases](CASES.md) | Which source elections have already been checked with existing Rust? |
| [Decisions](DECISIONS.md) | What would the first release include? What should wait? |
| [Contributing](CONTRIBUTING.md) | How do I rebuild the pages or repeat the reference checks? |

## What exists today

The [STAR Voting Library](https://github.com/masiarek/star-voting-library) supplies worked elections and reference results. Its [simulation study](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/06_Other/simulations/SIMULATOR_REQUIREMENTS.md) distinguishes finding examples from estimating rates. This proposal brings those two tasks together and leaves its Python reference library intact.

The separate [star-tabulation](https://github.com/masiarek/star-tabulation) project already counts single-winner STAR elections in Rust. We checked 12 selected synthetic cases against that counter. [See the results and limits](TESTS.md#evidence). The other proposed method adapters, search functions and statistics have no implementation in this repository yet.

Use only synthetic examples. This project is for research and teaching. It does not administer elections. No license for the future Rust package has been selected.
