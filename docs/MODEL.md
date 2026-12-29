# Restricted integer partitions

State n integer0..20, max integer1..20, index integer0..count(n,max)−1. A partition is a nonincreasing list of positive integers each≤max whose sum is n. Empty partition is the sole partition of zero. DP starts with dp[0]=1. For p=1..max, for each sum s=p..n ascending add dp[s−p] to dp[s]. This accounts for all multiplicities of each part without order duplicates.

Separate enumeration recursively chooses a next part descending from min(remaining,cap) to1, then uses the chosen part as new cap. Remaining zero returns the accumulated list. The result is largest-first lexicographic order. Independent tests enumerate multiplicity vectors for ascending part sizes, reconstruct arrays and sort descending explicitly. Count and list agree for each bounded configuration.

Ferrers diagram represents each part as a row of squares. Actual SVG viewBox220×220. For row i and column j, x=10+10j,y=10+10i,width9,height9 in both diagram and transpose. The fixed grid fits twenty units in either dimension. Conjugate p' at column j counts rows of p with part>j, using zero-based column index. This transposes the diagram, preserves total and is involutive. Conjugate largest part need not satisfy the original restriction because the original cap is on part size, not number of parts.

Valid draft total/max changes clamp index; invalid typed direct index blocks Apply. Applied and draft states are distinct; distinct valid Apply records history capped32, Undo restores previous snapshot and draft, Reset clears. No storage or real asset data.
