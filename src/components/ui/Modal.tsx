import { useEffect, type ReactNode } from 'react';
import { IconClose } from './Icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidthClass = 'max-w-xl',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} bg-[#FFFFFF] border-2 border-[#111111] shadow-[6px_6px_0_#111111] rounded-[6px] flex flex-col max-h-[88vh] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-3 px-4 py-3 border-b-2 border-[#111111] bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon ? (
              <span className="w-8 h-8 rounded-[5px] border-2 border-[#111111] bg-[#FFFFFF] flex items-center justify-center shrink-0">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h3 className="font-display text-sm sm:text-base font-bold leading-tight truncate">
                {title}
              </h3>
              {subtitle ? (
                <p className="text-[11px] text-[#555552] truncate mt-0.5">{subtitle}</p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="nb-btn p-1.5 shrink-0"
          >
            <IconClose size={14} />
          </button>
        </header>

        <div className="p-4 overflow-y-auto nb-scroll flex-1">{children}</div>
      </div>
    </div>
  );
}
