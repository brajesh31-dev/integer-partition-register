# Integer Partition Register

A local integer-mathematics workbench for unordered sums of positive parts. Explore every bounded partition of a declared total, restrict its largest part and select a deterministic index. Compare an actual Ferrers diagram with its conjugate (transpose).

![Original tile staircase illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/integer-partition-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore the sums
Choose a total n from zero through20 and maximum part from1 through20. Each allowed sum is represented by its positive parts in nonincreasing order, so 4+2 and2+4 are the same partition. Repetition is allowed. The catalogue is sorted largest-first lexicographically and indexed from zero. Select an index to view the exact partition. Every square in the actual SVG diagram is one unit; rows represent parts. The conjugate transposes rows and columns and preserves the total, though it may have a part larger than the original maximum restriction.

| Total | Maximum part | Count | Specimen |
|---:|---:|---:|---|
| 6 | 6 | 11 | index2: 4+2 |
| 20 | 20 | 627 | index626: twenty ones |
| 8 | 3 | 10 | index0: 3+3+2 |
| 0 | 20 | 1 | index0: empty partition |

The native controls edit a draft. Changing total or maximum clamps the current index into its new valid range. Invalid typed values block Apply; the applied diagrams and full catalogue remain. Apply adopts a valid distinct snapshot, Undo restores prior applied state and Reset returns to n6, max6, index2. Presets remain drafts until applied. The full 627-row catalogue is rendered, not sampled, and scrolls within its own region. No actual resource allocation or physical goods are represented.

## Exact arithmetic
A dynamic programming array stores exact partition counts. Initialize dp[0]=1 and all others zero. For each allowed part p from1 to max, update dp[s] += dp[s−p] for s=p through n in ascending order. Processing each part size once counts multisets and avoids counting order. Ascending sum updates allow repetition of the current part. A separate recursive enumerator picks decreasing candidate parts and follows the remaining sum with a cap equal to the last chosen part. Zero remainder yields one complete partition. These two independent runtime procedures agree on count and catalogue.

The conjugate has column lengths equal to the number of original rows whose lengths exceed the column index. Conjugating twice restores the original partition. The independent test enumerates multiplicities of each positive part in ascending part-size order and explicitly sorts the resulting arrays largest-first, not using production recurrence or descending recursion.

```mermaid
flowchart TD
 A[Draft total, maximum part, index] --> B{Valid bounded integers?}
 B -- No --> C[Applied partition retained]
 B -- Yes --> D[DP inclusive count]
 B -- Yes --> E[Descending partition enumeration]
 E --> F[Selected partition and conjugate]
 D --> G[Draft receipt]
 F --> G
 G --> H[Apply distinct snapshot]
 H --> I[Applied Ferrers diagrams and complete catalogue]
 I --> J[Undo or reset]
```

## Run and verify
Serve static site directory over HTTP; runtime has no dependencies. Node24 npm test evaluates all420 total/maximum configurations and 39178 catalogue entries, independently enumerated exact counts and order, every conjugate/involution, selected first/middle/last index and invalid/clamp/history. Hosted browser checks actual SVG tile counts and coordinates, complete catalogue rows, exact receipts, draft isolation, native keyboard/touch, empty case and narrow responsive layout. The initial hosted verification is recorded below.

## Sources and limits
NIST [DLMF §26.9 restricted integer partitions and Ferrers graphs](https://dlmf.nist.gov/26.9) is factual context. No copied tables, figures, prose or source. All bounded examples, interface, SVG illustration and tests are original. NASA Space Apps Create Your Own Challenge is broad educational inspiration only, not official entry or affiliation. No real resource allocation, finance, scheduling, personal data, stored input, external runtime or audio.

See [security](SECURITY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md) and [notice](NOTICE.md). Public source availability does not grant a distribution license.

## Verified deployment — 29 December 2026

Exact source commit `fb0195399ebf957e576dcdf9b4675e8cfb0a0916` passed [Pages verification and deployment](https://github.com/brajesh31-dev/integer-partition-register/actions/runs/52528445369) and [CodeQL](https://github.com/brajesh31-dev/integer-partition-register/actions/runs/52528445374). A separate cell-growth oracle verified 420 configurations and 39,178 catalogue entries with 120,618 comparisons; the independent fixture passed 159,820 assertions. Actual live diagrams matched 4 + 2 to 2 + 2 + 1 + 1, native index ArrowUp drafted 4 + 1 + 1, and Apply/Undo synchronized the selected row and transpose. The 627-row catalogue at n=20 rendered a twenty-cell vertical strip and its horizontal conjugate. Lowering n clamped index to 1, invalid index 2 blocked Apply, n=8/max=3 had ten partitions, and the empty preset displayed one catalogue entry without tiles. Reset restored initial state. See [testing evidence](docs/TESTING.md).
