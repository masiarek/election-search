# Twenty reference elections

Synthetic inputs from the [STAR Voting Library](https://github.com/masiarek/star-voting-library). The [tests](TESTS.md#evidence) distinguish published lot orders from the prototype’s decision to stop. Compare [STAR](https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/STAR_start_here.html), [RCV-IRV](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html) (instant runoff voting), [Ranked Robin](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/01_Learn/ranked_robin.html), [Approval](https://masiarek.github.io/star-voting-library/04_Approval/01_Learn/approval_voting.html) and [Plurality](https://masiarek.github.io/star-voting-library/06_Other/Plurality/index.html).

[Download eight BetterVoting demonstrations · BV2309–BV2316](reference/bv-catalog.tsv) as tab-separated catalog rows. Each includes a results link and a note about the count.

<a id="c01"></a>

## C01 · Same rankings, different winners

**STAR** · Brook 31, Avi 23, Cole 18. Brook wins the runoff 5–4. A strict ranking projection gives Avi the instant runoff and Brook both head-to-head wins. Only the STAR count was checked in Rust.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/05_Practice/cases/cases_pages/ex05_center_squeeze.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/05_Practice/cases/ex05_center_squeeze.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/ex05_center_squeeze.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/cases/cases_pages/ex05_center_squeeze.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/05_Practice/cases/cases_tabulated/ex05_center_squeeze_tabulated.txt) · [BetterVoting results · BV2192](https://bettervoting.com/6bry7c/results)

<a id="c02"></a>

## C02 · The score leader loses

**STAR** · Almond 13, Brownie 11, Cocoa 2. Brownie wins 2–1 with no tiebreak.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/02_Examples/runoff_overturns_leader/cases/cases_pages/01a_c3_b3_more-stars-fewer-voters.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/02_Examples/runoff_overturns_leader/cases/01a_c3_b3_more-stars-fewer-voters.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/01a_c3_b3_more-stars-fewer-voters.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/runoff_overturns_leader/cases/cases_pages/01a_c3_b3_more-stars-fewer-voters.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/runoff_overturns_leader/cases/cases_tabulated/01a_c3_b3_more-stars-fewer-voters_tabulated.txt) · [BetterVoting results · BV2312](https://bettervoting.com/wf9729/results)

<a id="c03"></a>

## C03 · Three definitions of winner

**STAR** · Carl 19, Bob 18, Ann 15. Bob defeats Carl 3–2. Ann beats each rival 3–2.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

Approval at 4 stars leaves Ann and Bob tied 3–3. BetterVoting drew Ann. The study records the tie as unresolved.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/02_Examples/cases/cases_pages/three_winners_cw_score_runoff.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/02_Examples/cases/three_winners_cw_score_runoff.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/three_winners_cw_score_runoff.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/cases/cases_pages/three_winners_cw_score_runoff.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/cases/cases_tabulated/three_winners_cw_score_runoff_tabulated.txt) · [BetterVoting results · BV2313](https://bettervoting.com/rvp9tj/results)

<a id="c04"></a>

## C04 · Blair receives one star when second

**STAR** · Alex 81, Cole 75, Blair 60. Alex defeats Cole 21–15.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/preference_vs_support/cases/cases_pages/bv2225_ywx39y_center_tolerated.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/preference_vs_support/cases/bv2225_ywx39y_center_tolerated.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/bv2225_ywx39y_center_tolerated.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/method_comparisons/preference_vs_support/cases/cases_pages/bv2225_ywx39y_center_tolerated.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/method_comparisons/preference_vs_support/cases/cases_tabulated/bv2225_ywx39y_center_tolerated_tabulated.txt) · [BetterVoting results · BV2225](https://bettervoting.com/ywx39y/results)

<a id="c05"></a>

## C05 · Blair receives four stars when second

**STAR** · Blair 150, Alex 81, Cole 75. Blair defeats Alex 21–15. The rankings are identical to C04.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/preference_vs_support/cases/cases_pages/bv2226_82gg36_center_supported.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/preference_vs_support/cases/bv2226_82gg36_center_supported.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/bv2226_82gg36_center_supported.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/method_comparisons/preference_vs_support/cases/cases_pages/bv2226_82gg36_center_supported.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/method_comparisons/preference_vs_support/cases/cases_tabulated/bv2226_82gg36_center_supported_tabulated.txt) · [BetterVoting results · BV2226](https://bettervoting.com/82gg36/results)

<a id="c06"></a>

## C06 · A tie for the last finalist slot

**STAR** · Ana 15, Ben 14, Cora 14, Dev 11. Cora beats Ben 3–2 for the slot. Ana wins 2–1 with two ballots showing Equal Support.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2276_qhjyr2_second_finalist_tie.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_ladder/cases/bv2276_qhjyr2_second_finalist_tie.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/bv2276_qhjyr2_second_finalist_tie.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2276_qhjyr2_second_finalist_tie.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_tabulated/bv2276_qhjyr2_second_finalist_tie_tabulated.txt) · [BetterVoting results · BV2276](https://bettervoting.com/qhjyr2/results)

<a id="c07"></a>

## C07 · Five-star count picks a finalist

**STAR** · Alice 10, Ben 6, Cara 6. Ben and Cara draw 1–1. Five-star ratings favor Ben 1–0. Alice wins 1–0 with one equal score.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_01_scoring_five_star_breaks.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/tie_break_01_scoring_five_star_breaks.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/tie_break_01_scoring_five_star_breaks.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_01_scoring_five_star_breaks.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_01_scoring_five_star_breaks_tabulated.txt) · [BetterVoting results · BV2314 · race 1](https://bettervoting.com/dvwbfd/results)

<a id="c08"></a>

## C08 · A finalist needs the recorded lot

**STAR** · Alice 8, Ben 4, Cara 4. Ben and Cara draw 1–1 and have no five-star ratings. The recorded order selects Ben. Alice wins 1–0 with one equal score.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_02_scoring_no_fives_to_lot.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/tie_break_02_scoring_no_fives_to_lot.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/tie_break_02_scoring_no_fives_to_lot.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_02_scoring_no_fives_to_lot.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_02_scoring_no_fives_to_lot_tabulated.txt) · [BetterVoting results · BV2314 · race 2](https://bettervoting.com/dvwbfd/results)

<a id="c09"></a>

## C09 · A tied runoff needs the recorded lot

**STAR** · Alice and Ben tie 1–1, then 4–4 in stars and 0–0 in five-star ratings. Both had automatic finalist slots. The recorded lot selects Alice.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_03_runoff_no_fives_to_lot.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/tie_break_03_runoff_no_fives_to_lot.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/tie_break_03_runoff_no_fives_to_lot.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_03_runoff_no_fives_to_lot.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_03_runoff_no_fives_to_lot_tabulated.txt) · [BetterVoting results · BV2314 · race 3](https://bettervoting.com/dvwbfd/results)

<a id="c10"></a>

## C10 · Five-star count settles the runoff

**STAR** · Alice and Ben tie 1–1 and 5–5 in stars. Alice has the only five-star rating.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_04_runoff_five_star_breaks.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_dead_rung/cases/tie_break_04_runoff_five_star_breaks.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/tie_break_04_runoff_five_star_breaks.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_pages/tie_break_04_runoff_five_star_breaks.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_dead_rung/cases/cases_tabulated/tie_break_04_runoff_five_star_breaks_tabulated.txt) · [BetterVoting results · BV2314 · race 4](https://bettervoting.com/dvwbfd/results)

<a id="c11"></a>

## C11 · Ties in both rounds

**STAR** · Strawberry leads with 7. Three candidates have 5 each. No head-to-head win separates them. Chocolate Chip advances on five-star ratings. A 1–1 runoff goes to Strawberry by total stars, 7–5. A source blank counts as zero.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2180_fp62p2_ice_cream_ladder.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_ladder/cases/bv2180_fp62p2_ice_cream_ladder.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/bv2180_fp62p2_ice_cream_ladder.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2180_fp62p2_ice_cream_ladder.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_tabulated/bv2180_fp62p2_ice_cream_ladder_tabulated.txt) · [BetterVoting results · BV2180](https://bettervoting.com/fp62p2/results)

<a id="c12"></a>

## C12 · The correct winner can hide the wrong finalists

**STAR** · All four score 11. Ada, Ben and Cara win two tied-group matchups apiece. Doug wins none and drops out. Each survivor has one five-star score. The recorded order advances Ada and Ben. Ada wins 2–1 with two equal scores.

The existing STAR crate passed the winner and reference count checks. Election Search stops if a lot is needed.

**The tie rules diverge.** BetterVoting skipped the head-to-head step for this four-way tie. Doug’s two five-star scores earned the first slot. Cara won the draw for the second slot and beat Doug 3–2. The Library used the matchups first and its recorded order selected Ada and Ben. [Compare the steps](EXAMPLES.md#four-candidates-on-11-stars).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/tie_break_ladder_matchups_eliminate_loser.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/01_STAR/03_Criteria/tie_break_ladder/cases/tie_break_ladder_matchups_eliminate_loser.yaml) · [Rust fixture](https://github.com/masiarek/star-tabulation/blob/40ef9c387138b923dd7a38f0b6a46416f75f9077/tests/data/cases/tie_break_ladder_matchups_eliminate_loser.json) · [Tabulated election](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/tie_break_ladder_matchups_eliminate_loser.html#what-the-engine-says) · [Larry Hastings’s STAR tabulation](https://masiarek.github.io/star-voting-library/01_STAR/03_Criteria/tie_break_ladder/cases/cases_tabulated/tie_break_ladder_matchups_eliminate_loser_tabulated.txt) · [BetterVoting results · BV2315](https://bettervoting.com/gggv29/results)

<a id="c13"></a>

## C13 · Native approval marks

**Approval** · Ann 3, Bob 4, Cal 2. Bob wins. Five voters cast nine approvals.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/04_Approval/02_Examples/cases/cases_pages/approval_101_c3_b5.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/04_Approval/02_Examples/cases/approval_101_c3_b5.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/04_Approval/02_Examples/cases/cases_pages/approval_101_c3_b5.html#what-the-engine-says) · [BetterVoting results · BV135](https://bettervoting.com/ff6mk3/results)

<a id="c14"></a>

## C14 · Before four voters raise X

**RCV-IRV** · X 12, Y 12, Z 10. Z goes out and X beats Y 22–12. The tie for first requires no decision.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/monotonicity/cases/cases_pages/monotonicity_irv_before.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/monotonicity/cases/monotonicity_irv_before.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/method_comparisons/monotonicity/cases/cases_pages/monotonicity_irv_before.html#what-the-engine-says)

<a id="c15"></a>

## C15 · After four voters raise X

**RCV-IRV** · X 16, Y 8, Z 10. Y goes out and Z beats X 18–16. Preserve the source truncation. The worked strict version specifies the implied last choice.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/monotonicity/cases/cases_pages/monotonicity_irv_after.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/method_comparisons/monotonicity/cases/monotonicity_irv_after.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/method_comparisons/monotonicity/cases/cases_pages/monotonicity_irv_after.html#what-the-engine-says)

<a id="c16"></a>

## C16 · A cycle and a tied win count

**Ranked Robin** · Dre beats Edith 7–4, Edith beats Frank 6–5, Frank beats Dre 9–2. All have one win. Frank leads on signed margins at +6.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/cases_pages/rr_degrees_three_way_cycle.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/rr_degrees_three_way_cycle.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/cases_pages/rr_degrees_three_way_cycle.html#what-the-engine-says)

<a id="c17"></a>

## C17 · Compare margins within the tied group first

**Ranked Robin** · Alma, Ben and Cleo tie with two wins. Margins among them are +2, −2 and 0. Alma wins. Starting with the whole field would pick Ben.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/cases_pages/rr_degrees_finalists_vs_field.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/rr_degrees_finalists_vs_field.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/cases_pages/rr_degrees_finalists_vs_field.html#what-the-engine-says)

<a id="c18"></a>

## C18 · Two ways to eliminate a tie

**RCV-IRV** · Anna starts at 2, Blake and Cora at 1 each. The source batch count elects Anna. Single elimination with no external choice stops here. Removing Blake yields Anna 3–1. Removing Cora yields a 2–2 final.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/06_Other/RCV_IRV/cases/cases_pages/put_two_universes_c3_b4.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/06_Other/RCV_IRV/cases/put_two_universes_c3_b4.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/06_Other/RCV_IRV/cases/cases_pages/put_two_universes_c3_b4.html#what-the-engine-says)

<a id="c19"></a>

## C19 · Equal preferences and a recorded lot

**Ranked Robin** · Ada and Ben tie 1–1 with two equal rankings, and both beat Cara 4–0. Their two margin checks tie. The published priority order selects Ada.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/cases_pages/dead_heat_lot_tiebreak.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/dead_heat_lot_tiebreak.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/05_Ranked_Robin/03_Criteria/rr_tiebreaks/cases/cases_pages/dead_heat_lot_tiebreak.html#what-the-engine-says)

<a id="c20"></a>

## C20 · A tied lunch vote

**Plurality** · Sushi 2, Tacos 2, Pizza 1. Stop unresolved without a lot. The example’s published priority order selects Sushi.

Adapted case checked in the [integration tests](tests/research.rs).

[Worked case](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/06_Other/Plurality/cases/cases_pages/lunch_choose_one_dead_tie.md) · [Source ballot](https://github.com/masiarek/star-voting-library/blob/f6e6993bc7d3c22493e06c96930e737b0253a97a/06_Other/Plurality/cases/lunch_choose_one_dead_tie.yaml) · [Tabulated election](https://masiarek.github.io/star-voting-library/06_Other/Plurality/cases/cases_pages/lunch_choose_one_dead_tie.html#what-the-engine-says) · [BetterVoting results · BV2257](https://bettervoting.com/q2rkfm/results)
