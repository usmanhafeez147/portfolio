# Analyzing Algorithm Efficiency: Time Complexity, Space Complexity

**In short:** decide what counts as one step and what n means, then write the work as a sum for loops or a recurrence for recursion, and keep the fastest-growing term. Space complexity is the peak memory held at any moment, including the recursion stack. Big O is an upper bound, Omega a lower bound and Theta a tight bound.

## Introduction

The complexity of any algorithm can be found with one repeatable method: fix a cost model, express the work and memory as functions of the input size, then reduce those functions to their asymptotic growth rate. This article walks through that method end to end, from the formal definitions of the asymptotic notations to recurrences, amortized analysis and worked case studies.

Complexity analysis answers a practical question before any code ships: how does this algorithm behave when the input grows by 10x or 1,000x? A function that runs in 50 ms on 1,000 records can take 14 hours on 1,000,000 records if it is quadratic. Measuring on a laptop cannot reveal that; analysis can.

Time complexity describes how the number of elementary operations grows with input size. Space complexity describes how the memory an algorithm needs grows with input size. Both are stated with asymptotic notation, which keeps the dominant growth term and discards constants and lower-order terms that depend on hardware, language and compiler.

## The cost model

Every analysis starts by deciding what counts as one unit of work and what n means. Change either choice and the answer can change, so state both explicitly before counting anything.

### Input size n

The input size is the quantity that grows. For an array it is the number of elements; for a string it is the number of characters. For a graph it is usually two parameters, V vertices and E edges, and the answer keeps both, as in O(V + E).

For numeric algorithms the honest input size is the number of bits, not the value. Trial division up to the square root of N looks like O(√N), but with b = log₂ N bits that is O(2^(b/2)), which is exponential in the input length. This distinction is why such algorithms are called pseudo-polynomial.

### The RAM model

The standard model is the word RAM. Arithmetic, comparisons, assignments, array indexing and pointer dereferences each cost one unit, and memory is a flat array with constant-time access. Real machines add caches, branch prediction and vector units, but those change constants, not growth rates.

The model breaks when a single operation hides a loop. String concatenation, list slicing, copying a collection, `in` on a Python list and big-integer arithmetic all cost time proportional to their operand size. Count them as such, not as one step.

### Worst, average and best case

For a fixed n, different inputs can take different amounts of work. The worst case is the maximum cost over all inputs of size n, the best case is the minimum, and the average case is the expected cost under a stated input distribution.

Linear search shows the difference. It finishes after 1 comparison if the target is first, n comparisons if it is last or absent, and about n/2 on average if the target is equally likely to be anywhere. Engineers usually report the worst case because it is a guarantee; the average case is useful only when the input distribution is known.

A fourth notion, the expected cost of a randomized algorithm, averages over the algorithm's own random choices rather than over inputs. Randomized quicksort runs in expected O(n log n) on every input, including sorted ones.

## Asymptotic notations

Asymptotic notation compares how two functions grow as n approaches infinity, ignoring constant factors and small inputs. Five notations cover every case, and each corresponds to a familiar comparison between numbers.

| Notation | Read as | Meaning | Comparison analogy | Limit test, L = lim f(n)/g(n) |
| --- | --- | --- | --- | --- |
| f(n) = O(g(n)) | Big O | g is an upper bound on f | f ≤ g | L < ∞ |
| f(n) = Ω(g(n)) | Big Omega | g is a lower bound on f | f ≥ g | L > 0 |
| f(n) = Θ(g(n)) | Big Theta | g is a tight bound on f | f = g | 0 < L < ∞ |
| f(n) = o(g(n)) | Little o | f grows strictly slower than g | f < g | L = 0 |
| f(n) = ω(g(n)) | Little omega | f grows strictly faster than g | f > g | L = ∞ |

### Big O: the upper bound

f(n) is O(g(n)) when, beyond some point n₀, f never exceeds a constant multiple of g.

```text
f(n) = O(g(n))  ⇔  there exist c > 0 and n₀ ≥ 1 such that
0 ≤ f(n) ≤ c · g(n)  for all n ≥ n₀
```

The constant c absorbs hardware and implementation differences, and n₀ lets small inputs behave however they like. For example, 4n + 7 is O(n) because 4n + 7 ≤ 5n for every n ≥ 7, so c = 5 and n₀ = 7 work.

### Big Omega: the lower bound

f(n) is Ω(g(n)) when, beyond some point, f is always at least a constant multiple of g.

```text
f(n) = Ω(g(n))  ⇔  there exist c > 0 and n₀ ≥ 1 such that
0 ≤ c · g(n) ≤ f(n)  for all n ≥ n₀
```

Lower bounds describe problems as well as algorithms. Any comparison-based sort needs Ω(n log n) comparisons in the worst case, because it must distinguish n! possible orderings and each comparison yields one bit, giving log₂(n!) = Θ(n log n).

### Big Theta: the tight bound

f(n) is Θ(g(n)) when it is both O(g(n)) and Ω(g(n)), so g pins f from above and below.

```text
f(n) = Θ(g(n))  ⇔  there exist c₁, c₂ > 0 and n₀ such that
c₁ · g(n) ≤ f(n) ≤ c₂ · g(n)  for all n ≥ n₀
```

To prove 3n² + 5n + 2 = Θ(n²), take n ≥ 1. The lower bound is immediate since 3n² + 5n + 2 ≥ 3n². For the upper bound, 5n ≤ 5n² and 2 ≤ 2n², so the sum is at most 10n²; therefore c₁ = 3, c₂ = 10 and n₀ = 1.

### Little o and little omega: strict bounds

Little o and little omega say one function eventually leaves the other behind by more than any constant factor. The quantifier on c changes from "there exists" to "for every".

```text
f(n) = o(g(n))  ⇔  for every c > 0 there is an n₀ such that
0 ≤ f(n) < c · g(n)  for all n ≥ n₀
               ⇔  lim (n→∞) f(n) / g(n) = 0
```

```text
f(n) = ω(g(n))  ⇔  lim (n→∞) f(n) / g(n) = ∞
```

So n = o(n log n) and n² = ω(n log n), but 2n² is not o(n²), because the ratio settles at 2 rather than 0.

### The limit test

When both functions are smooth, compute L = lim f(n)/g(n) and read the answer from the table above. L'Hôpital's rule handles ratios such as log n / n, whose limit is 0, so log n = o(n).

The limit test has one gap: when the limit does not exist, the definitions still apply. For f(n) = n(2 + sin n) and g(n) = n, the ratio oscillates between 1 and 3, so there is no limit, yet f = Θ(n) by the definition with c₁ = 1 and c₂ = 3.

### Rules for combining bounds

The sum rule says a sequence of steps costs as much as its most expensive step. The product rule says a loop costs its iteration count times its body cost.

```text
O(f) + O(g) = O(max(f, g))
O(f) · O(g) = O(f · g)
c · O(f)    = O(f)
```

All five notations are transitive: if f = O(g) and g = O(h), then f = O(h). Big Theta is also symmetric, which makes it an equivalence relation that groups functions into growth classes. Logarithm bases do not matter inside a bound, since logₐ n = log_b n / log_b a differs only by a constant.

### Common misconceptions

Big O is not the same as worst case. Notation describes the growth of a function, and case describes which function you are bounding; insertion sort's best case is Θ(n), its worst case is Θ(n²), and both statements are precise.

Big O is an upper bound, not a tight one. The statement "binary search is O(n²)" is true but useless, which is why careful writing uses Θ when the bound is tight. In industry, "O(n)" is usually spoken to mean Θ(n), and context decides which is meant.

The equals sign in f(n) = O(g(n)) is one-way notation. O(g(n)) is a set of functions and f belongs to it, so writing O(n) = n is meaningless. Finally, asymptotics hide constants: an O(n) algorithm with a constant of 10,000 loses to an O(n log n) one with a constant of 1 until log₂ n exceeds 10,000.

## The growth-rate hierarchy

Most algorithms fall into a small set of growth classes, and each class in this ordering is little o of the next. The last column assumes about 10⁸ simple operations per second, a reasonable figure for compiled code on one core.

```text
1 ≺ log n ≺ √n ≺ n ≺ n log n ≺ n² ≺ n³ ≺ 2ⁿ ≺ n! ≺ nⁿ
```

| Class | Name | Typical algorithm | Largest n in about 1 second |
| --- | --- | --- | --- |
| O(1) | Constant | Array index, hash table lookup (average) | Any |
| O(log n) | Logarithmic | Binary search, balanced BST lookup | Any |
| O(√n) | Square root | Trial division primality test | About 10¹⁶ |
| O(n) | Linear | Linear search, single pass over an array | About 10⁸ |
| O(n log n) | Linearithmic | Merge sort, heap sort, FFT | About 4.5 × 10⁶ |
| O(n²) | Quadratic | Insertion sort, comparing all pairs | About 10⁴ |
| O(n³) | Cubic | Naive matrix multiplication, Floyd–Warshall | About 460 |
| O(2ⁿ) | Exponential | All subsets, naive recursive Fibonacci | About 26 |
| O(n!) | Factorial | All permutations, brute-force travelling salesman | About 11 |

The gap between neighbouring classes widens fast. Moving from O(n²) to O(n log n) on n = 10⁶ cuts the work from 10¹² to about 2 × 10⁷ operations, the difference between 3 hours and 0.2 seconds at the stated speed.

### What the growth curves look like

![Growth of eight complexity classes from n = 1 to 30: constant stays flat, logarithmic and square root rise slowly, linear is a straight line, and quadratic, cubic, exponential and factorial pass 30 operations by n = 6](/blog/complexity-growth-curves.svg)

Constant stays flat, while logarithmic and square root rise slowly and nearly together until n = 16, after which square root pulls ahead. Linear is a straight line that reaches 30 at n = 30. Quadratic, cubic, exponential and factorial all pass 30 by n = 6: by n = 30 they reach 900, 27,000, about 1.07 billion and about 2.65 × 10³² operations.

## Time complexity of iterative code

For code without recursion, the complexity is the total number of times the innermost statements run, written as a sum and then simplified. The method has four steps, applied in order.

1. Identify n and confirm every statement you treat as constant really is constant.
2. For each loop, write how many times it iterates, which may depend on the variables of the loops around it.
3. Turn nested loops into nested sums of their body cost, and add the costs of consecutive blocks.
4. Evaluate or bound the sum, then keep only the dominant term.

Sequential blocks add, so the slowest block wins. For an if/else, take the more expensive branch for the worst case. A function call costs whatever that function costs for the arguments it receives, not 1.

### Single and independent nested loops

A loop that steps by a constant runs about n times. Two nested loops that each run n times execute the body n × n times.

```python
for i in range(n):          # n iterations
    for j in range(n):      # n iterations each
        total += a[i] * b[j]  # O(1)
# T(n) = n * n * O(1) = Θ(n²)
```

If the inner loop runs m times instead of n, the cost is Θ(n · m). Keep both variables when they are independent; collapsing m into n hides real behaviour.

### Dependent (triangular) loops

When the inner bound depends on the outer variable, write the sum explicitly. The classic case is the all-pairs loop.

```python
for i in range(n):
    for j in range(i + 1, n):   # n - i - 1 iterations
        check(a[i], a[j])
```

```text
T(n) = Σ (i = 0 to n−1) (n − i − 1) = Σ (k = 0 to n−1) k = n(n − 1) / 2 = Θ(n²)
```

Halving the work of a quadratic loop does not change its class. The constant 1/2 disappears in the bound.

### Logarithmic loops

A loop whose variable is multiplied or divided by a constant each step runs a logarithmic number of times. Starting at n and halving reaches 1 after about log₂ n steps.

```python
i = n
while i > 1:
    i //= 2          # runs floor(log2 n) times -> Θ(log n)
```

Nest such a loop inside a linear one and the costs multiply. An outer loop over n items with an inner doubling loop costs Θ(n log n).

```python
for i in range(n):          # n iterations
    j = 1
    while j < n:            # log2 n iterations
        j *= 2
# T(n) = Θ(n log n)
```

### Harmonic loops

Some inner loops step by the outer variable, so later iterations do less work. This pattern appears in the Sieve of Eratosthenes and in divisor-counting code.

```python
for i in range(1, n + 1):
    for j in range(i, n + 1, i):   # about n / i iterations
        count[j] += 1
```

```text
T(n) = Σ (i = 1 to n) n / i = n · Hₙ = n(ln n + O(1)) = Θ(n log n)
```

The harmonic number Hₙ grows like ln n, which is why the total is n log n rather than n². The Sieve of Eratosthenes does even better, Θ(n log log n), because it only steps by primes.

### Square-root loops

A loop that runs while i × i ≤ n stops after about √n iterations. Trial division and divisor enumeration use this bound.

```python
i = 1
while i * i <= n:    # about sqrt(n) iterations -> Θ(√n)
    i += 1
```

### Useful sums

Most iterative analyses reduce to one of a handful of sums. These are worth memorising.

```text
Σ (i = 1 to n) 1   = n
Σ (i = 1 to n) i   = n(n + 1) / 2 = Θ(n²)
Σ (i = 1 to n) iᵏ  = Θ(nᵏ⁺¹)
```

```text
Σ (i = 0 to k) 2ⁱ    = 2ᵏ⁺¹ − 1
Σ (i = 0 to ∞) rⁱ    = 1 / (1 − r)    for 0 < r < 1
Σ (i = 1 to n) 1 / i = Θ(log n)
Σ (i = 1 to n) log i = Θ(n log n)
```

The geometric sum is the important one: when work doubles at each level, the last level dominates and the total is within a factor of 2 of it. When work halves at each level, the first level dominates.

## Time complexity of recursive algorithms

A recursive algorithm is analysed by writing a recurrence, an equation that defines T(n) in terms of T on smaller inputs, and then solving it. Read the recurrence straight off the code: one term per recursive call, plus the non-recursive work done in the call itself.

```python
def merge_sort(a):
    if len(a) <= 1:
        return a                      # base case: O(1)
    mid = len(a) // 2
    left = merge_sort(a[:mid])        # T(n/2), plus O(n) to slice
    right = merge_sort(a[mid:])       # T(n/2), plus O(n) to slice
    return merge(left, right)         # O(n)
```

```text
T(n) = 2T(n/2) + Θ(n),    T(1) = Θ(1)
```

Three methods solve almost every recurrence you will meet: the recursion tree for intuition, the Master Theorem for divide-and-conquer shapes, and substitution for a rigorous proof.

### The recursion tree method

Draw each call as a node labelled with its non-recursive work, then add the work level by level. For merge sort, level k has 2ᵏ subproblems of size n/2ᵏ, so every level does n units of work.

| Level | Subproblems | Size of each | Work at this level |
| --- | --- | --- | --- |
| 0 | 1 | n | n |
| 1 | 2 | n/2 | n |
| 2 | 4 | n/4 | n |
| k | 2ᵏ | n/2ᵏ | n |
| log₂ n | n | 1 | n |

There are log₂ n + 1 levels of n work each, so T(n) = Θ(n log n). The shape of the per-level work tells you the answer: equal at every level gives a log factor, growing towards the leaves means the leaves dominate, and shrinking towards the leaves means the root dominates.

### The Master Theorem

The Master Theorem solves recurrences of the divide-and-conquer form, where a problem splits into a subproblems of size n/b plus f(n) work to divide and combine.

```text
T(n) = a · T(n/b) + f(n),    a ≥ 1, b > 1
```

Compare f(n) with the watershed function n^(log_b a), which counts the leaves of the recursion tree. Whichever grows faster wins.

```text
Case 1: f(n) = O(nᶜ) with c < log_b a              ⇒  T(n) = Θ(n^(log_b a))
```

```text
Case 2: f(n) = Θ(n^(log_b a) · logᵏ n) with k ≥ 0  ⇒  T(n) = Θ(n^(log_b a) · logᵏ⁺¹ n)
```

```text
Case 3: f(n) = Ω(nᶜ) with c > log_b a,
        and a · f(n/b) ≤ k · f(n) for some k < 1  ⇒  T(n) = Θ(f(n))
```

Case 3's extra regularity condition holds for every ordinary polynomial f, so in practice you only check it for unusual functions.

| Algorithm | Recurrence | a, b, log_b a | Case | Result |
| --- | --- | --- | --- | --- |
| Binary search | T(n/2) + O(1) | 1, 2, 0 | 2 (k = 0) | Θ(log n) |
| Merge sort | 2T(n/2) + Θ(n) | 2, 2, 1 | 2 (k = 0) | Θ(n log n) |
| Tree traversal (balanced) | 2T(n/2) + O(1) | 2, 2, 1 | 1 | Θ(n) |
| Karatsuba multiplication | 3T(n/2) + Θ(n) | 3, 2, 1.585 | 1 | Θ(n^1.585) |
| Strassen matrix multiplication | 7T(n/2) + Θ(n²) | 7, 2, 2.807 | 1 | Θ(n^2.807) |
| Divide with quadratic combine | 2T(n/2) + Θ(n²) | 2, 2, 1 | 3 | Θ(n²) |

The theorem does not apply when subproblems have unequal sizes, when the input shrinks by subtraction rather than division, or when f(n) falls in a gap between cases. T(n) = 2T(n/2) + n / log n is the standard gap example; it solves to Θ(n log log n) by the recursion tree.

### Decrease-and-conquer recurrences

When each call reduces n by a constant, the tree is a chain or a fan rather than a balanced tree. The answers follow directly from the sums in the previous section.

| Recurrence | Example | Result |
| --- | --- | --- |
| T(n) = T(n−1) + O(1) | Recursive sum of a list, factorial | Θ(n) |
| T(n) = T(n−1) + Θ(n) | Selection sort written recursively | Θ(n²) |
| T(n) = 2T(n−1) + O(1) | Towers of Hanoi | Θ(2ⁿ) |
| T(n) = T(n−1) + T(n−2) + O(1) | Naive recursive Fibonacci | Θ(φⁿ), φ ≈ 1.618 |

A useful rule for exponential recursion: a branching factor of b and depth d produce up to bᵈ calls. Multiply by the work per call to get the total.

### The substitution method

Substitution proves a guessed bound by induction. Guess the form, assume it holds for smaller inputs, and show it holds for n with the same constant.

To prove merge sort is O(n log n), guess T(n) ≤ c·n log₂ n and assume it holds for n/2.

```text
T(n) = 2T(n/2) + dn
     ≤ 2c · (n/2) · log₂(n/2) + dn
     = c · n log₂ n − c · n + dn
     ≤ c · n log₂ n            whenever c ≥ d
```

The induction must reproduce the exact form of the guess. Proving T(n) ≤ cn + 1 when you guessed T(n) ≤ cn is a failed proof, even though both are O(n); the usual fix is to strengthen the guess by subtracting a lower-order term.

### Unequal splits: the Akra–Bazzi method

For recurrences with subproblems of different sizes, the Akra–Bazzi method generalises the Master Theorem. Find the p that makes the split weights sum to 1, then integrate.

```text
T(n) = Σ (i = 1 to k) aᵢ · T(bᵢ · n) + g(n),  where p solves  Σ aᵢ · bᵢᵖ = 1

⇒  T(n) = Θ( nᵖ · (1 + ∫ from 1 to n of g(u) / u^(p+1) du) )
```

For T(n) = T(n/3) + T(2n/3) + n, the value p = 1 satisfies 1/3 + 2/3 = 1. The integral of u/u² from 1 to n is ln n, so T(n) = Θ(n log n).

## Space complexity

Space complexity is the peak memory an algorithm holds at any one moment, as a function of n. It is found by adding three things at the worst point of execution: the variables and data structures the algorithm allocates, the recursion stack, and any copies made implicitly by the language.

### Auxiliary space and total space

Total space counts the input plus everything else. Auxiliary space counts only the extra memory beyond the input, and it is the number most people mean when they quote space complexity, because every algorithm needs at least Θ(n) total space just to hold an array of n items.

An algorithm is called in-place when its auxiliary space is O(1), or O(log n) by a looser convention that allows a recursion stack. Heap sort is in-place with O(1) auxiliary space; merge sort, as usually written, is not, because it needs an O(n) buffer to merge.

### Counting allocations

Walk the code and record every structure whose size depends on n. A fixed number of scalars is O(1); an array, list, set or dictionary that can grow to n entries is O(n); an n × n matrix is O(n²).

```python
def has_duplicate(a):
    seen = set()            # grows to n entries -> O(n) auxiliary
    for x in a:
        if x in seen:
            return True
        seen.add(x)
    return False
# Time O(n) average, space O(n)
```

Sorting first and comparing neighbours answers the same question in O(n log n) time with O(1) auxiliary space if the sort is in-place. That choice is the time–space trade-off in miniature.

### The recursion stack

Every active recursive call holds a stack frame with its parameters and locals. The stack cost is the maximum depth of the recursion times the size of one frame, not the total number of calls.

```python
def sum_list(a, i=0):
    if i == len(a):
        return 0
    return a[i] + sum_list(a, i + 1)   # depth n -> O(n) stack space
```

Naive Fibonacci makes Θ(φⁿ) calls, but at most n frames are alive at once, so its space is Θ(n). Binary search written recursively has depth log₂ n, so it uses O(log n) stack space; the iterative version uses O(1).

Deep recursion is also a practical limit. CPython's default recursion limit is 1,000 frames, so the recursive sum above fails on a list of about 1,000 items even though O(n) memory is tiny.

### Hidden copies

Slicing, string concatenation in a loop, and passing collections by value create new objects. The merge sort shown earlier slices its input, so each level of recursion allocates O(n) new memory; peak memory is still O(n) because only one root-to-leaf path is active at a time, and its slices sum to n + n/2 + n/4 + … < 2n, but the allocation work is real.

Repeated string concatenation with += in a loop can cost O(n²) time and churn O(n) memory per step in languages with immutable strings. Building a list of parts and joining once keeps it at O(n).

### Space of common algorithms

| Algorithm | Auxiliary space | Where the memory goes |
| --- | --- | --- |
| Iterative binary search | O(1) | Two indices |
| Recursive binary search | O(log n) | Recursion stack |
| Heap sort | O(1) | In-place swaps |
| Quicksort | O(log n) average, O(n) worst | Recursion stack |
| Merge sort (arrays) | O(n) | Merge buffer |
| BFS or DFS on a graph | O(V) | Visited set plus queue or stack |
| Dynamic programming table, n × m | O(n · m), often reducible to O(m) | Table rows |

Quicksort's worst-case stack depth drops to O(log n) if the implementation always recurses into the smaller partition and loops on the larger one. Dynamic programming tables often need only the previous row, which turns O(n · m) space into O(m) without changing the time.

## Amortized analysis

Amortized analysis bounds the average cost per operation over a worst-case sequence of operations, which is tighter than multiplying the worst single operation by the number of operations. No probability is involved: the guarantee holds for every sequence.

The standard example is appending to a dynamic array such as a Python list, a Java ArrayList or a C++ vector. Most appends write into spare capacity in O(1), but when the array is full it allocates double the capacity and copies every element, which costs O(n) for that one append.

A naive bound says n appends cost n × O(n) = O(n²). The true total is O(n), so each append is O(1) amortized. Three methods prove it.

### Aggregate method

Add up the total cost of n operations and divide by n. Starting from capacity 1, the copies happen at sizes 1, 2, 4, …, up to n, so the copying work is a geometric sum.

```text
Total cost ≤ n + Σ (i = 0 to ⌊log₂ n⌋) 2ⁱ < n + 2n = 3n
⇒  amortized cost per append < 3 = O(1)
```

### Accounting method

Charge each operation a fixed amortized price, bank the surplus on cheap operations, and spend it on expensive ones. The bound holds if the bank balance never goes negative.

Charge 3 units per append. One unit pays for the write, and two are saved with the new element. When the array doubles from capacity k to 2k, the k/2 elements added since the last doubling have saved k units between them, exactly enough to copy all k elements.

### Potential method

Define a potential function Φ on the data structure's state that measures stored-up work. The amortized cost of an operation is its actual cost plus the change in potential.

```text
ĉᵢ = cᵢ + Φ(Dᵢ) − Φ(Dᵢ₋₁),    Φ(D) = 2 · size − capacity
```

With this Φ, a cheap append raises the potential by 2 for an amortized cost of 3. An append that triggers a copy of k elements has actual cost k + 1, but the potential falls from k to 2, so the amortized cost is again 3.

### Where amortized bounds appear

Hash tables that resize get O(1) amortized insertion by the same doubling argument. Union–find with union by rank and path compression runs in O(α(n)) amortized per operation, where α is the inverse Ackermann function and is at most 4 for any practical n. Splay trees give O(log n) amortized per operation even though a single operation can take O(n).

Amortized O(1) is not the same as worst-case O(1). A latency-sensitive system can still see an occasional O(n) pause during a resize, which is why some real-time systems use incremental resizing instead.

## Worked case studies

The same method, applied to five well-known algorithms, gives the bounds below. Each case shows which technique from the earlier sections does the work.

| Algorithm | Best time | Average time | Worst time | Auxiliary space | Technique |
| --- | --- | --- | --- | --- | --- |
| Binary search (iterative) | Θ(1) | Θ(log n) | Θ(log n) | O(1) | Halving loop |
| Quicksort (last-element pivot) | Θ(n log n) | Θ(n log n) | Θ(n²) | O(log n) avg, O(n) worst | Recurrences, expectation |
| Fibonacci, naive recursion | Θ(φⁿ) | Θ(φⁿ) | Θ(φⁿ) | O(n) | Recursion tree |
| Fibonacci, iterative DP | Θ(n) | Θ(n) | Θ(n) | O(1) | Single loop |
| BFS or DFS, adjacency list | Θ(V + E) | Θ(V + E) | Θ(V + E) | O(V) | Aggregate counting |

### Binary search

Each iteration halves the search interval, so the loop runs at most ⌊log₂ n⌋ + 1 times. The recurrence T(n) = T(n/2) + O(1) gives the same answer through Master Theorem case 2.

```python
def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:                 # interval halves each pass
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
# Time O(log n), auxiliary space O(1)
```

On n = 10⁹ sorted items, binary search needs at most 30 comparisons. A linear scan needs up to a billion.

### Quicksort

Quicksort partitions in Θ(n) and recurses on both sides, so its cost depends entirely on how balanced the split is. A balanced split gives the merge sort recurrence; a split of 0 and n − 1 gives a chain.

```text
T_best(n)  = 2T(n/2) + Θ(n) = Θ(n log n)
T_worst(n) = T(n − 1) + Θ(n) = Θ(n²)
```

The worst case happens with a last-element pivot on input that is already sorted, a common real-world input. Choosing the pivot at random makes the expected time Θ(n log n) on every input. The intuition is that unbalanced splits still shrink the problem geometrically: even a fixed 1:9 split yields T(n) = T(n/10) + T(9n/10) + n = Θ(n log n) by Akra–Bazzi.

### Fibonacci: three versions

The naive recursion recomputes the same subproblems. Its call tree has a branching factor of 2 and depth n, and the number of calls grows like φⁿ with φ ≈ 1.618.

```python
from functools import lru_cache

def fib_naive(n):
    if n < 2:
        return n
    return fib_naive(n - 1) + fib_naive(n - 2)   # Time Θ(φ^n), space O(n)

@lru_cache(maxsize=None)
def fib_memo(n):
    if n < 2:
        return n
    return fib_memo(n - 1) + fib_memo(n - 2)     # Time Θ(n), space O(n)

def fib_iter(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a                                     # Time Θ(n), space O(1)
```

Memoization collapses the exponential tree into n distinct subproblems that each cost O(1), so time drops to Θ(n) at the cost of O(n) space. The iterative version keeps only the last two values, reaching Θ(n) time and O(1) space. For n = 40, the naive version makes about 330 million calls; the other two do 40 steps.

One caveat from the cost model applies here: Fibonacci numbers grow to about 0.694n bits, so for very large n each addition is not O(1). With big integers, fib_iter costs Θ(n²) bit operations.

### Graph traversal: BFS and DFS

A nested loop over vertices and their neighbours looks quadratic, but the inner loop's total work across all iterations is the sum of all adjacency lists. That sum is E for a directed graph and 2E for an undirected one.

```python
from collections import deque

def bfs(graph, start):              # graph: dict of adjacency lists
    visited = {start}
    queue = deque([start])
    while queue:                    # each vertex dequeued once: O(V)
        v = queue.popleft()
        for w in graph[v]:          # all lists together: O(E)
            if w not in visited:
                visited.add(w)
                queue.append(w)
    return visited
# Time Θ(V + E), auxiliary space O(V)
```

This is aggregate counting: bound the total work of the inner loop over the whole run instead of multiplying its worst case by the outer count. With an adjacency matrix the inner loop scans a full row of V entries for each vertex, so the same algorithm costs Θ(V²) regardless of E. The data structure is part of the algorithm's complexity.

## Pitfalls and empirical validation

Most wrong complexity answers come from a few recurring mistakes, and a quick timing experiment catches the majority of them. Analysis and measurement work best together: analysis predicts the growth class, and measurement confirms it on real hardware.

### Common mistakes

Treating library calls as free is the most frequent error. Membership tests on a list, sorting inside a loop, `list.pop(0)` and `insert(0, x)` on an array, and substring creation each cost O(n) or more, and a single one inside a loop changes the class.

Multiplying loop bounds without checking that they are independent overestimates the cost. The two-pointer technique and sliding windows have nested loops that run in O(n) total, because the inner pointer only moves forward across the whole run.

Dropping a second variable loses information. Reporting O(n) for an algorithm that is really O(n + m) or O(n · k) hides the cost when m or k is large, and graph algorithms always need both V and E.

Ignoring constants in practice is the opposite mistake. Asymptotics compare growth, so for small or bounded n a simpler O(n²) algorithm such as insertion sort often beats O(n log n) ones; production sort routines like Timsort switch to insertion sort for runs of a few dozen elements for exactly this reason.

### The doubling experiment

Time the algorithm at n, 2n, 4n and 8n, then look at the ratio between consecutive runs. If T(n) is proportional to nᵏ, doubling n multiplies the time by 2ᵏ, so the ratio reveals the exponent.

| Ratio T(2n) / T(n) | Implied growth |
| --- | --- |
| About 1 | O(1) or O(log n) |
| About 2 | O(n) |
| Slightly above 2, drifting down | O(n log n) |
| About 4 | O(n²) |
| About 8 | O(n³) |
| Grows with n | Exponential |

On a log–log plot of time against n, a polynomial algorithm becomes a straight line whose slope is the exponent. Use inputs large enough to run for at least a few hundred milliseconds, repeat each measurement, and use worst-case inputs when you want to confirm the worst-case bound.

## Conclusion

The complexity of any algorithm comes from one disciplined process. Fix the cost model and the meaning of n, express the work and memory as a sum or a recurrence, and reduce that expression to its dominant growth term using asymptotic notation.

Iterative code reduces to sums, solved with the arithmetic, geometric and harmonic formulas. Divide-and-conquer recursion reduces to a recurrence, solved with the recursion tree, the Master Theorem or Akra–Bazzi, and proved with substitution. Sequences of operations with rare expensive steps call for amortized analysis.

Space follows the same logic, with two additions that are easy to miss: the depth of the recursion stack and the copies a language makes on your behalf. State which case you are bounding, prefer Θ when the bound is tight, keep every independent input variable, and confirm the result with a doubling experiment before trusting it in production.
