// Line icons for station snapshots (camera, picture, stamp, share, download, party, switch
// camera, timer), drawn inline like the shell's icons so they follow the text color.
// Station snapshots feature. Owner: stream 4 (moments, sharing and offline).
import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.6" />
    </Icon>
  );
}

export function PictureIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m3.5 17 5-4.5 4 3.5 3-2.5 5 4" />
    </Icon>
  );
}

export function StampIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="6" strokeDasharray="2 2" />
      <path d="m9.2 12.2 2 2 3.8-4" />
    </Icon>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 15V3.5" />
      <path d="m7.5 8 4.5-4.5L16.5 8" />
      <path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7" />
    </Icon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.5V15" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </Icon>
  );
}

export function PartyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m4 20 4.5-12 7.5 7.5L4 20Z" />
      <path d="M14 4.5c.5 1.5 0 2.5-1 3.5M19.5 10c-1.5-.5-2.5 0-3.5 1" />
      <path d="M17 3.5v2M20.5 7h-2M15.5 8.5l1-1" />
    </Icon>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21c3.6 0 6-2.4 6-5.8 0-3.7-3-5.9-3.6-9.7-1.9 1.3-2.9 3.2-2.9 5.2-1-.6-1.7-1.7-1.9-2.9C7.6 9.4 6 11.6 6 15.2 6 18.6 8.4 21 12 21Z" />
    </Icon>
  );
}

export function SwitchCameraIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <path d="M9 12.5a3 3 0 0 1 5.2-1.6M15 14a3 3 0 0 1-5.2 1.6" />
      <path d="M14.6 9.6v1.6H13M9.4 17v-1.6H11" />
    </Icon>
  );
}

export function TimerIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 10v3.5l2.2 1.6M10 3h4M18.4 6.6l1.3-1.3" />
    </Icon>
  );
}
