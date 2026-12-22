interface IconProps {
  className?: string;
  size?: number;
}

const baseProps = (size: number, className: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true,
});

export const SlotOsLogo = ({ size = 32, className = '' }: IconProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    className={className}
    role="img"
    aria-label="SlotOS logo"
  >
    <rect x="5" y="5" width="24" height="24" fill="#111111" />
    <rect x="3" y="3" width="24" height="24" fill="#ffffff" stroke="#111111" strokeWidth="2" />
    <rect x="7" y="7" width="16" height="4" fill="#111111" />
    <rect x="7" y="11" width="5" height="3" fill="#555552" />
    <rect x="7" y="13" width="16" height="4" fill="#059669" />
    <rect x="18" y="14" width="3" height="2" fill="#ecfdf5" />
    <rect x="18" y="17" width="5" height="3" fill="#555552" />
    <rect x="7" y="19" width="16" height="4" fill="#111111" />
  </svg>
);

export const IconCalendar = ({ size = 16, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

export const IconPlus = ({ size = 16, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconSparkles = ({ size = 16, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
  </svg>
);

export const IconCheck = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)} strokeWidth={2.5}>
    <path d="M5 13l4 4L19 7" />
  </svg>
);

export const IconLink = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
    <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
  </svg>
);

export const IconDownload = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" />
  </svg>
);

export const IconArrowRight = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

export const IconUsers = ({ size = 16, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

export const IconUserPlus = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M19 8v6M22 11h-6" />
  </svg>
);

export const IconUserMinus = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 11h-6" />
  </svg>
);

export const IconCopy = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const IconTrash = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
  </svg>
);

export const IconUndo = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  </svg>
);

export const IconRedo = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M21 7v6h-6" />
    <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" />
  </svg>
);

export const IconClose = ({ size = 16, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

export const IconLock = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export const IconUpload = ({ size = 20, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
  </svg>
);

export const IconInfo = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

export const IconClock = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

export const IconFlag = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7" />
  </svg>
);

export const IconLab = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" />
  </svg>
);

export const IconLecture = ({ size = 14, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

export const IconEdit = ({ size = 13, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </svg>
);

export const IconGrid = ({ size = 15, className = '' }: IconProps) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);
