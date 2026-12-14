import { wilsonLower } from "./stats.mjs";

const PROVIDER_ERROR = /ai_(402|429|5\d\d)|fetch failed/;

/** A turn that died on payment, rate limit or outage: not a planner failure. */
export function isProviderError(attempt) {
  return (
    PROVIDER_ERROR.test(JSON.stringify(attempt.error ?? "")) ||
    (attempt.calls ?? []).some((call) => call.status === 402)
  );
}

/** What a turn really cost: settled when Surplus reported it, else list. */
export function attemptCost(attempt) {
  return attempt.settledUsd ?? attempt.listUsd ?? 0;
}

/**
 * The spend guard for one eval run. A job starts only when the money already
 * spent, the jobs in flight and one more turn at the dearest price seen for
 * that model (a priced guess until one finishes) all fit under `maxUsd`, so
 * the run stops itself before the cap.
 * A model also stops once its Wilson lower bound cannot reach `minLowerBound`
 * even if every remaining turn passes, and the whole run stops on the first
 * 402 because the balance is gone.
 */
export class RunBudget {
  #maxUsd;
  #minLowerBound;
  #guess;
  #spent = 0;
  #reserved = 0;
  /** Turns holding a reservation. A count, so float residue in #reserved
   * never looks like a turn still in flight. */
  #inFlight = 0;
  #models = new Map();
  #waiting = [];
  stopped = null;

  /**
   * @param {{maxUsd?: number, minLowerBound?: number,
   *   guessUsd?: (model: string) => number}} options guessUsd prices a
   *   model's first turn, before any has finished.
   */
  constructor({ maxUsd = Infinity, minLowerBound = 0, guessUsd = () => 0.25 }) {
    this.#maxUsd = maxUsd;
    this.#minLowerBound = minLowerBound;
    this.#guess = guessUsd;
  }

  /** Registers a model's planned jobs and the finished turns kept by --resume. */
  plan(model, { prior = [], jobs }) {
    const counted = prior.filter((attempt) => !isProviderError(attempt));
    this.#models.set(model, {
      passes: counted.filter((attempt) => attempt.pass).length,
      fails: counted.filter((attempt) => !attempt.pass).length,
      remaining: jobs,
      turns: 0,
      settledUsd: 0,
      listUsd: 0,
      dearest: 0,
      stopped: null,
    });
    this.#checkLowerBound(model);
  }

  /**
   * Reserves money for one turn; null means do not start it. When the turn
   * only fails to fit beside turns still in flight, it waits for one of them
   * to settle (and price later turns from real cost) before deciding.
   */
  async acquire(model) {
    for (;;) {
      const reservation = this.take(model);
      if (reservation !== "wait") return reservation;
      await new Promise((resolve) => this.#waiting.push(resolve));
    }
  }

  /** acquire without waiting: a reservation, null, or "wait". */
  take(model) {
    const stats = this.#models.get(model);
    if (this.stopped || stats.stopped) return null;
    const estimate = stats.turns ? stats.dearest : this.#guess(model);
    if (this.#spent + this.#reserved + estimate > this.#maxUsd) {
      if (this.#inFlight > 0) return "wait";
      this.stopped = `the next turn could pass the $${this.#maxUsd} cap ($${this.#spent.toFixed(2)} spent)`;
      return null;
    }
    this.#reserved += estimate;
    this.#inFlight++;
    return estimate;
  }

  /** Books a finished turn against its reservation. */
  settle(model, attempt, reservation) {
    const stats = this.#models.get(model);
    const cost = attemptCost(attempt);
    this.#reserved -= reservation;
    this.#inFlight--;
    if (!this.#inFlight) this.#reserved = 0;
    this.#spent += cost;
    stats.turns++;
    stats.settledUsd += cost;
    stats.listUsd += attempt.listUsd ?? 0;
    stats.dearest = Math.max(stats.dearest, cost);
    stats.remaining--;
    for (const resolve of this.#waiting.splice(0)) resolve();
    if (isProviderError(attempt)) {
      if ((attempt.calls ?? []).some((call) => call.status === 402))
        this.stopped ??= "Surplus answered 402: the balance ran out";
      return;
    }
    if (attempt.pass) stats.passes++;
    else stats.fails++;
    this.#checkLowerBound(model);
  }

  #checkLowerBound(model) {
    const stats = this.#models.get(model);
    if (!this.#minLowerBound || stats.stopped) return;
    const total = stats.passes + stats.fails + stats.remaining;
    const best = wilsonLower(stats.passes + stats.remaining, total);
    if (best != null && best < this.#minLowerBound)
      stats.stopped = `best possible lower bound ${best.toFixed(3)} is under ${this.#minLowerBound} (${stats.fails} failed)`;
  }

  /** Whether a model was stopped early, and why. */
  modelStopped(model) {
    return this.#models.get(model)?.stopped ?? null;
  }

  /** Spend per model for this run, for the end of the log. */
  summary() {
    const lines = [`spend this run (cap $${this.#maxUsd}):`];
    for (const [model, stats] of this.#models)
      lines.push(
        `  ${model}: ${stats.turns} turns, $${stats.settledUsd.toFixed(4)} settled or list, $${stats.listUsd.toFixed(4)} list` +
          (stats.stopped ? `, stopped early: ${stats.stopped}` : ""),
      );
    lines.push(`  total: $${this.#spent.toFixed(4)}`);
    if (this.stopped) lines.push(`  run stopped: ${this.stopped}`);
    return lines.join("\n");
  }
}
