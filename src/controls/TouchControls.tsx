import { useRef } from 'react';
import { touchInput } from './input';

const RADIUS = 56;

/** Left half: virtual joystick to move. Right half: drag to look around. */
export function TouchControls() {
  const stick = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const stickId = useRef<number | null>(null);
  const lookId = useRef<number | null>(null);
  const lastLook = useRef({ x: 0, y: 0 });

  const moveKnob = (dx: number, dy: number) => {
    const len = Math.hypot(dx, dy);
    const k = len > RADIUS ? RADIUS / len : 1;
    const x = dx * k;
    const y = dy * k;
    if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`;
    touchInput.strafe = x / RADIUS;
    touchInput.fwd = -y / RADIUS;
  };

  const resetStick = () => {
    stickId.current = null;
    touchInput.fwd = 0;
    touchInput.strafe = 0;
    if (knob.current) knob.current.style.transform = 'translate(0px, 0px)';
  };

  return (
    <>
      <div
        ref={stick}
        className="stick"
        aria-label="Move joystick"
        onPointerDown={(e) => {
          stickId.current = e.pointerId;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          const r = stick.current!.getBoundingClientRect();
          moveKnob(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        }}
        onPointerMove={(e) => {
          if (stickId.current !== e.pointerId) return;
          const r = stick.current!.getBoundingClientRect();
          moveKnob(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
      >
        <div ref={knob} className="knob" />
      </div>

      <div
        className="lookpad"
        aria-label="Look pad"
        onPointerDown={(e) => {
          lookId.current = e.pointerId;
          lastLook.current = { x: e.clientX, y: e.clientY };
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (lookId.current !== e.pointerId) return;
          touchInput.lookX += e.clientX - lastLook.current.x;
          touchInput.lookY += e.clientY - lastLook.current.y;
          lastLook.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (lookId.current = null)}
        onPointerCancel={() => (lookId.current = null)}
      />
    </>
  );
}
