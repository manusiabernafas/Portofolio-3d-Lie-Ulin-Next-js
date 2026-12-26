import { useEffect, useState } from 'react';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const mediaFine = window.matchMedia('(pointer: fine)');
    const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateEnabled = () => setEnabled(mediaFine.matches && !mediaReduced.matches);
    updateEnabled();
    mediaFine.addEventListener('change', updateEnabled);
    mediaReduced.addEventListener('change', updateEnabled);
    return () => {
      mediaFine.removeEventListener('change', updateEnabled);
      mediaReduced.removeEventListener('change', updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('has-custom-cursor');
      return;
    }
    document.body.classList.add('has-custom-cursor');

    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, input, textarea, select, [role="button"]');
      setHovering(Boolean(interactive));
    };
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => setPos({ x: -100, y: -100 });

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        className="pointer-events-none fixed left-0 top-0 z-[9999] rounded-full border-2 border-[#B5FF3B] mix-blend-difference transition-[width,height,transform] duration-150 ease-out"
        style={{
          width: hovering ? 40 : 24,
          height: hovering ? 40 : 24,
          transform: `translate3d(${pos.x - (hovering ? 20 : 12)}px, ${pos.y - (hovering ? 20 : 12)}px, 0) scale(${pressed ? 0.85 : 1})`,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full bg-[#B5FF3B] mix-blend-difference"
        style={{
          transform: `translate3d(${pos.x - 4}px, ${pos.y - 4}px, 0)`,
        }}
        aria-hidden="true"
      />
    </>
  );
}
