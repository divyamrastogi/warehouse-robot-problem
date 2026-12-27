# Warehouse robot

A robot moves around a warehouse floor drawn as a grid of characters. It moves one cell up, down, left or
right per step, never off the grid and never into a wall.

```
starter/    grid.js, path.js, test.js
```

Node 18 or newer, no install. Run `node starter/test.js <stage>` (earlier stages run too).

| Char | Meaning |
|---|---|
| `#` | wall |
| `.` | floor |
| `S` | where the robot starts (exactly one) |
| `T` | target (exactly one, stages 1 to 3) |
| `a`–`f` | key (stage 2) |
| `A`–`F` | door opened by the key with the same letter (stage 2) |
| `>` `<` `^` `v` | conveyor (stage 3) |
| `*` | parcel (stage 4) |

## Stage 1: shortest path

`shortestPath(text)` returns the fewest steps from `S` to `T`, or `-1` if `T` cannot be reached. The code
exists but is wrong. Fix it.

## Stage 2: keys and doors

Stepping on a key picks it up, and the robot keeps it. A door is a wall until the robot holds its key.
The robot may visit a cell more than once. When the tests pass, add one test of your own for a case they
miss.

## Stage 3: the floor changes

- Conveyors: the robot can step onto one from any side, but can only leave it in the arrow's direction.
- Operators now want the route, not just its length. `findRoute(text)` returns one shortest route as a
  string of `U`, `D`, `L`, `R`, or `null` if there is none. `shortestPath` must agree with it.

## Stage 4: collect every parcel

`collectAll(text)` returns the fewest steps for the robot to visit every `*`, in any order, starting at
`S`. It returns `0` if there are no parcels and `-1` if one cannot be reached. It need not come back.
Stage 4 floors have walls and conveyors but no keys or doors. They can be 200 by 200 with 12 parcels, and
the answer is needed in under 2 seconds.
