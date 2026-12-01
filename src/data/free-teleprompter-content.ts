/**
 * Copy for the free online teleprompter page (/teleprompter). The FAQ is one
 * list so the visible answers and the FAQPage structured data cannot drift.
 */

export const FREE_TELEPROMPTER_PATH = "/teleprompter";

export const freeTeleprompterFaq = [
  {
    question: "Is this teleprompter really free?",
    answer:
      "Yes. There is no account, no trial, no watermark and no time limit. Paste a script and start. If you later want to write, record, edit and post in one place, Yapper Studio is the paid product, but you never need it to use this page.",
  },
  {
    question: "Does my script or recording get uploaded anywhere?",
    answer:
      "No. The script, your camera and any recording stay in your browser tab. The tool saves your script and settings in your browser's local storage so they are there next time, and Clear removes the script. The page itself uses normal site analytics for page views, and none of it includes your script, your camera or your recording.",
  },
  {
    question: "How fast should a teleprompter scroll?",
    answer:
      "Start at 130 to 150 words per minute for a talking-to-camera video. Go down to 110 to 130 for a speech or a script with numbers and names in it. The speed on this page is in real words per minute, so it stays accurate when you change the text size. Do a 30-second test take and adjust from there.",
  },
  {
    question: "How do I use a teleprompter on a laptop?",
    answer:
      "Open this page, shrink the browser window to a narrow column and drag it to the top of your screen, right under the webcam. Set the text to a size you can read from arm's length, then press Space to start. The closer the text is to the lens, the less your eyes seem to move.",
  },
  {
    question: "Can I use it on my phone or tablet?",
    answer:
      "Yes. The page works on phones and tablets in the browser. Prop the device under or beside the camera you are filming with. To film on the same phone, turn on Camera and Record to record from the front camera while you read.",
  },
  {
    question: "What does mirror mode do?",
    answer:
      "Mirror text flips the words left to right. You need it only when you read through a beam-splitter glass teleprompter, because the glass reflects the screen and reverses the text. For a plain laptop or phone setup, leave it off.",
  },
  {
    question: "Can I record myself with it?",
    answer:
      "Yes. Turn on Camera to see yourself, then press Record. You get a countdown, the script scrolls while you read, and when you stop you can play the clip back and download it as a video file. The recording stays on your device until you download it, and it is plain video from your camera with no overlay of the script.",
  },
  {
    question: "Which keyboard shortcuts are there?",
    answer:
      "Space starts and pauses. The up and down arrows change speed. Plus and minus change text size. M mirrors the text, F toggles full screen and R jumps back to the top. In the script box you can type normally.",
  },
] as const;

export const howToSteps = [
  {
    title: "Paste your script",
    text: "Type or paste it into the box. The word count and the running time at your current speed show under it. A loaded sample script is there so you can try the controls first.",
  },
  {
    title: "Set speed and size",
    text: "Pick a pace in words per minute and a text size you can read from where you sit. Narrow text is easier to follow than a full-width line.",
  },
  {
    title: "Start with Space",
    text: "Press Start or the space bar. After a short countdown the text scrolls to your pace. Use the arrow keys to nudge the speed while you read.",
  },
  {
    title: "Turn on the camera to record",
    text: "Switch on Camera to check your framing, then press Record to film yourself while you read. Download the clip when you are done.",
  },
] as const;

export const paceGuide = [
  [
    "Talking-head video, Reels, Shorts",
    "130 to 150",
    "Natural, conversational pace",
  ],
  [
    "Tutorials and explainers",
    "120 to 140",
    "Room to pause on steps and numbers",
  ],
  [
    "Speeches and presentations",
    "110 to 130",
    "Slower for a live room and for emphasis",
  ],
  [
    "Sponsor reads and product claims",
    "120 to 140",
    "Exact wording matters, so read it steadily",
  ],
  [
    "Practice and warm-up",
    "90 to 110",
    "Slow enough to get every word out cleanly",
  ],
] as const;

export const readingTips = [
  {
    title: "Write the way you talk",
    text: "Read your script aloud once before you load it. Anywhere you stumble, rewrite the line shorter. Contractions and short sentences read more naturally than formal prose.",
  },
  {
    title: "Break lines where you would breathe",
    text: "Put each thought on its own line or paragraph. Blank lines between paragraphs show up as gaps in the scroll, which gives you a place to pause.",
  },
  {
    title: "Keep the text near the lens",
    text: "On a laptop, put the narrow prompter window directly under the webcam. On a phone, put the screen as close to the camera lens as you can. Smaller eye movement looks like eye contact.",
  },
  {
    title: "Use a narrow column",
    text: "Four to six words per line keeps your eyes moving down instead of side to side. Pick Narrow under Text width.",
  },
  {
    title: "Read a line ahead",
    text: "Let your eyes sit on the reading line and take in the next few words before you say them. You sound like you are speaking, not decoding.",
  },
  {
    title: "Add emphasis and pauses in the script",
    text: "Use capitals for a word you want to land, a line break where you want a pause, and a dash where you want to slow down. Remove what you do not need after a test take.",
  },
  {
    title: "Rehearse once, record twice",
    text: "One full read-through out loud makes the real take sound less read. Record a short first take, watch it, then fix pace and text size before the one you keep.",
  },
  {
    title: "Pause when you lose your place",
    text: "Press Space, find your line, then press Space again. Resuming does not count down again, so you can pick up in the middle of a take.",
  },
] as const;

export const relatedReads = [
  {
    href: "/blog/what-is-a-teleprompter",
    label: "What is a teleprompter and how does it work?",
  },
  {
    href: "/blog/best-teleprompter-apps",
    label: "Best teleprompter apps compared by price and platform",
  },
  {
    href: "/blog/how-to-memorize-a-script",
    label: "How to memorize a script, or when to read it instead",
  },
  {
    href: "/blog/how-to-write-a-video-script",
    label: "How to write a video script you can read naturally",
  },
  {
    href: "/blog/words-per-minute-speaking",
    label: "Words per minute: find a speaking pace people can follow",
  },
] as const;
