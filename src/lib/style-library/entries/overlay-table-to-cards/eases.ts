import { cubicBezier } from "../../runtime/easing";

/** The recipe's strong ease out, for things sliding in and the count rising. */
export const easeSnappy = cubicBezier(0.16, 1, 0.3, 1);
