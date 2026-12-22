import type { ReactNode } from 'react';

interface OsWindowProps {
  title: string;
  icon?: ReactNode;
  active?: boolean;
  rightSlot?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

export function OsWindow({
  title,
  icon,
  active = true,
  rightSlot,
  className = '',
  bodyClassName = '',
  children,
}: OsWindowProps) {
  return (
    <section className={`pixel-window flex flex-col overflow-hidden ${className}`}>
      <header
        className={`flex items-center justify-between gap-2 px-3 py-2 border-b-[3px] border-[#1A1A1F] select-none ${
          active ? 'bg-[#2B5B84] text-[#FFFDF7]' : 'bg-[#E4DCC8] text-[#1A1A1F]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon ? <span className="shrink-0 flex items-center">{icon}</span> : null}
          <h2 className="font-pixel text-[11px] sm:text-xs tracking-wide uppercase truncate">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {rightSlot}
          <span
            aria-hidden="true"
            className="hidden sm:inline-block w-2.5 h-2.5 border-2 border-current opacity-80"
          />
          <span
            aria-hidden="true"
            className="hidden sm:inline-block w-2.5 h-2.5 bg-current opacity-80"
          />
        </div>
      </header>
      <div className={`flex-1 min-h-0 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
