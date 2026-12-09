/**
 * A near-black stage lit in blue from above with a faint warm light low on
 * the right: the editor's "Midnight" and "navy glow" in web terms, so a
 * layout's empty box sits in light instead of on a flat page.
 */
export function LitStage() {
  return (
    <div style={{ position: "absolute", inset: 0, background: "#070B1A" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(70% 45% at 50% 0%, rgba(84, 104, 255, 0.5), rgba(84, 104, 255, 0) 72%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(50% 35% at 90% 100%, rgba(255, 128, 84, 0.22), rgba(255, 128, 84, 0) 70%)",
        }}
      />
    </div>
  );
}
