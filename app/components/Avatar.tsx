const HUES = [255, 200, 160, 25, 320, 285];

/** Initials on a colour that stays the same for the same name. */
export function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return (
    <span className="avatar" style={{ "--hue": HUES[sum % HUES.length] } as React.CSSProperties} aria-hidden>
      {initials}
    </span>
  );
}
