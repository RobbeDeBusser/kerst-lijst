const FLAKES = Array.from({ length: 28 }, (_, i) => {
  const left = ((i * 37) % 100) + (i % 5) * 0.4;
  const size = 10 + ((i * 7) % 16);
  const duration = 9 + ((i * 3) % 14);
  const delay = -((i * 1.7) % 16);
  const drift = `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 40))}px`;
  const glyph = i % 3 === 0 ? "❅" : i % 3 === 1 ? "❆" : "❄";
  return { id: i, left, size, duration, delay, drift, glyph };
});

function Snow() {
  return (
    <div className="snow-layer" aria-hidden="true">
      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            ["--drift"]: f.drift,
          }}
        >
          {f.glyph}
        </span>
      ))}
    </div>
  );
}

export default Snow;
