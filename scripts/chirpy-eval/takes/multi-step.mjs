/**
 * Stand-in takes for the v2 multi-step cases, kept apart from TAKES so the
 * picked-overlay eval does not grow. Same markup as scripts.mjs. This one
 * keeps its retake in the edit (no `[[...]]`): cutting it is the first step
 * of a case.
 */
export const MULTI_STEP_TAKES = [
  {
    id: "debt",
    name: "Paying off a card (stand-in)",
    file: "debt-take.mp4",
    script: `I paid off $8,400 of credit card debt in 14 months, on a teacher's salary. Here's exactly how. The first thing I did was, no, hold on, let me say that again. The first thing I did was cancel four subscriptions I forgot I had, which freed up $63 a month. Then I listed every card from smallest balance to largest and put every extra dollar on the smallest one. When it hit zero, I rolled that payment into the next card. Third, I moved my groceries to one big shop on Sundays with a written list, and my food spending dropped by a third. By month nine, three cards were gone. In month 14 I paid the last $412 and cut the card in half on camera. If you're staring at a balance that feels impossible, start with the smallest card. The first zero changes everything.`,
  },
];
