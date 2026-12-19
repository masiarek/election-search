//! Exercises for the Equal Vote test of balance. All ballots are synthetic.
use election_search::{Count, Kind, Profile, count};

fn tally(kind: Kind, rows: &[[usize; 3]]) -> Count {
    count(
        &Profile {
            kind,
            candidates: 3,
            rows: rows.iter().map(|row| row.to_vec()).collect(),
            rankings: None,
        },
        3,
    )
    .unwrap()
}

#[test]
fn opposite_scores_keep_margins_but_may_change_the_five_star_tiebreak() {
    let mut rows = vec![[4, 0, 0], [0, 4, 0]];
    let before = tally(Kind::Scores, &rows);
    assert_eq!(before.runoff, Some([1, 1, 0]));
    assert_eq!(before.decisions[0].winner, None);
    assert!(
        before.decisions[0]
            .tiebreaks
            .iter()
            .any(|r| r.contains("lot needed"))
    );

    rows.extend([[5, 2, 0], [0, 3, 5]]);
    let after = tally(Kind::Scores, &rows);
    assert_eq!(after.stars, [9, 9, 5]);
    assert_eq!(after.runoff, Some([2, 2, 0]));
    assert_eq!(after.fives, [1, 0, 1]);
    assert_eq!(after.decisions[0].winner, Some(0));

    // Every strict reverse of A > B > C must score C above B above A.
    let mut wins = [0; 3];
    for a in 0..6 {
        for b in a + 1..6 {
            for c in b + 1..6 {
                rows[3] = [a, b, c];
                let winner = tally(Kind::Scores, &rows).decisions[0]
                    .winner
                    .expect("no reverse restores the draw");
                wins[winner] += 1;
            }
        }
    }
    assert_eq!(wins, [19, 1, 0]);
}

#[test]
fn every_three_candidate_complement_preserves_the_primary_counts() {
    for i in 0..216 {
        let row = [i / 36, i / 6 % 6, i % 6];
        let result = tally(Kind::Scores, &[row, row.map(|v| 5 - v)]);
        assert_eq!(result.stars, [5; 3]);
        assert_eq!(result.approvals, [1; 3]); // complementary at the 3-star threshold
        for a in 0..3 {
            for b in 0..3 {
                assert_eq!(result.pairs[a][b], result.pairs[b][a]);
            }
        }
    }
}

#[test]
fn reversed_rankings_keep_pairwise_margins_but_change_elimination_order() {
    let mut rows = vec![[0, 1, 2]; 3];
    rows.extend([[1, 0, 2]; 3]);
    rows.extend([[2, 1, 0]; 2]);
    for expected in [Some(1), None, Some(0)] {
        let result = tally(Kind::Rankings, &rows);
        assert_eq!(result.decisions[1].winner, expected);
        assert_eq!(result.decisions[2].winner, Some(1));
        rows.extend([[0, 1, 2], [2, 1, 0]]);
    }
}
