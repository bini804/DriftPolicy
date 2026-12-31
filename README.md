# DriftPolicy

![Engine](https://img.shields.io/badge/JavaScript-Browser-126459) · [Run from a terminal](#run-from-a-terminal) · [Animated walkthrough](#local-walkthrough)

Solve a stochastic grid world and inspect how movement risk changes an agent’s policy.

![DriftPolicy showing a five-row map with six traps, a start value of −0.198 and a northward first action after 44 sweeps.](./preview.png)

**[Download app ZIP](https://github.com/bini804/DriftPolicy/archive/refs/heads/main.zip)** · [Full-size preview](./preview.png) · [Tests](./test.cjs)

Extract the ZIP and open `index.html` in a modern browser. The example runs offline. Choose **Export JSON** to save results and **Load example** to reset.

## Try it

1. Select the cell directly above S, at row 4, column 1. At 20% slip, going north scores −0.057. Going east beside the traps scores −0.085.
2. Move **Sideways slip** to 0% and select that cell again. The best action changes to east. The start value rises from −0.198 to 0.394.
3. Replace a wall with a dot and choose **Solve policy** to see how the available routes change.

## Model

Use 2–12 rows and columns with one start S, at least one goal G, optional traps X, walls # and open cells marked with dots. Attempting to cross a boundary or wall leaves the agent in place. Slip probability splits equally between the two perpendicular directions. Reaching G pays +1 and X pays −1. Both end the episode. Other transitions incur the step cost.

Value iteration updates all cells simultaneously. Each action score is the probability-weighted sum of immediate reward plus discounted next-cell value. The best score becomes the next value. Equal scores prefer north, east, south, then west. The convergence chart tracks the largest absolute change per sweep. Iteration stops below a tolerance of 0.0000001 or at 2,500 sweeps.

The solver uses the specified transition model. It does not learn from sampled trajectories. A value is expected discounted return, so a negative value can still describe the best available action. An unreachable goal can produce a policy that loops.

## Test and extend

Run `node --test test.cjs` in this folder with Node.js 20 or newer. No packages are required. The eight tests exercise [engine.js](./engine.js) independently of the interface. See [app.js](./app.js) for rendering and interaction and [style.css](./style.css) for layout.

## Local walkthrough

![Animated walkthrough of DriftPolicy showing selected actions with synthetic data](./tour.gif)

[Open the second screenshot](./example.png)

### Run from a terminal

Use Git and Python 3.10 or newer. Python serves the static files on your computer. The calculations run in your browser. On Windows you can replace `python` with `py`.

```sh
git clone https://github.com/bini804/DriftPolicy.git
cd DriftPolicy
python -m http.server 8180 --bind 127.0.0.1
```

Visit [localhost on port 8180](http://127.0.0.1:8180/). Stop the server with Ctrl+C. With Node.js 20 or newer, run the tests from the same folder.

```sh
node --test test.cjs
```

### Architecture

```mermaid
flowchart LR
    A["Terrain and rewards"] --> B["Policy optimization"]
    B --> C["Selected actions"]
```

