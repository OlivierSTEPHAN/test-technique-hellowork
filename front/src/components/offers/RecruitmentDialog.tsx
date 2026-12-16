import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { Button } from '../ui/Button';

const OPEN_DELAY_MS = 60_000;
const VIEWPORT_MARGIN = 12;

type Position = { left: number; top: number };

export function RecruitmentDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const questionId = useId();
  const [declinePosition, setDeclinePosition] = useState<Position>();

  useEffect(() => {
    const timer = window.setTimeout(() => dialog.current?.showModal(), OPEN_DELAY_MS);
    const resetPosition = () => setDeclinePosition(undefined);
    window.addEventListener('resize', resetPosition);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', resetPosition);
    };
  }, []);

  function moveDecline(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const panel = dialog.current?.getBoundingClientRect();
    const { clientX, clientY, currentTarget } = event;
    const { width, height } = currentTarget.getBoundingClientRect();
    const margin = VIEWPORT_MARGIN;
    const maxLeft = document.documentElement.clientWidth - width - margin;
    const maxTop = document.documentElement.clientHeight - height - margin;

    if (!panel || maxLeft < margin || maxTop < margin) {
      return;
    }

    const candidates = [
      ...Array.from({ length: 12 }, () => ({
        left: margin + Math.random() * (maxLeft - margin),
        top: margin + Math.random() * (maxTop - margin),
      })),
      { left: margin, top: margin },
      { left: maxLeft, top: maxTop },
      { left: margin, top: maxTop },
      { left: maxLeft, top: margin },
    ];
    const position = candidates.find(({ left, top }) => {
      const overlapsPanel = left < panel.right + margin && left + width > panel.left - margin &&
        top < panel.bottom + margin && top + height > panel.top - margin;
      const distanceFromPointer = Math.hypot(left + width / 2 - clientX, top + height / 2 - clientY);
      return !overlapsPanel && distanceFromPointer > width;
    });

    if (position) {
      setDeclinePosition(position);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={questionId}
      onClose={() => setDeclinePosition(undefined)}
      className="fixed inset-0 m-auto h-fit w-[calc(100%_-_2rem)] max-w-md overflow-visible rounded-panel border border-line bg-surface p-6 text-ink shadow-lg backdrop:bg-ink/45 sm:p-8"
    >
      <form method="dialog">
        <h2 id={questionId} className="pr-12 text-lg leading-snug font-semibold sm:text-xl">
          Acceptez-vous de prendre comme employé Mr Olivier STEPHAN ?
        </h2>
        <div className="mt-6 flex justify-end gap-3">
          <Button type="submit" value="oui" variant="primary" className="w-24">
            Oui
          </Button>
          <div className="min-h-11 w-24">
            <Button
              type="submit"
              value="non"
              className={declinePosition ? 'fixed z-10 w-24 shadow-card' : 'w-24'}
              style={declinePosition}
              onPointerEnter={moveDecline}
            >
              Non
            </Button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
