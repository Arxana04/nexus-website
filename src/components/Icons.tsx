import type { SVGProps } from 'react'

function icon(path: string) {
  return function Icon({ size = 24, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
    return (
      <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d={path} />
      </svg>
    )
  }
}

export const ArrowUpRight = icon('M5 19 19 5M6 5H19V18')
export const MoveUpRight = ArrowUpRight
export const ArrowRight = icon('M3 12H21M14 5L21 12 14 19')
export const ArrowDown = icon('M12 3V21M5 14L12 21 19 14')
export const ArrowUp = icon('M12 21V3M5 10L12 3 19 10')
export const Menu = icon('M3 5H21M3 12H21M3 19H21')
export const X = icon('M5 5L19 19M19 5L5 19')
export const Rows3 = icon('M3 3H21V21H3ZM3 9H21M3 15H21')
export const Network = icon('M9 2H15V8H9ZM2 16H8V22H2ZM16 16H22V22H16ZM12 8V12M5 16V12H19V16')
export const UserRound = icon('M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0')
export const Crosshair = icon('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M1 12H7M17 12H23M12 1V7M12 17V23')
export const CircleAlert = icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7V13M12 17h.01')
export const Radio = icon('M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M8 7Q3 12 8 17M16 7Q21 12 16 17M5 4Q-2 12 5 20M19 4Q26 12 19 20')
export const Send = icon('M2 10L22 2 14 22 11 13ZM11 13 22 2')
export const AudioLines = icon('M2 10V14M6 6V18M10 3V21M14 8V16M18 5V19M22 10V14')
export const CalendarDays = icon('M3 5H21V21H3ZM7 2V7M17 2V7M3 10H21M8 14h.2M12 14h.2M16 14h.2M8 17h.2M12 17h.2')
export const MapPin = icon('M12 22Q4 14 4 10a8 8 0 1 1 16 0Q20 14 12 22ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0')
export const CodeXml = icon('M7 6L1 12 7 18M17 6L23 12 17 18M15 2 9 22')
export const Handshake = icon('M2 6L7 4 12 6 16 4 22 7 20 15 17 17 12 21 4 15ZM12 6 8 10Q10 13 14 10L20 15M10 15 14 19M13 13 17 17')
export const Megaphone = icon('M2 9H8L20 4V20L8 15H2ZM8 9V15M5 15 7 21H11L9 16')
export const MessagesSquare = icon('M2 3H16V14H7L2 18ZM16 8H22V22L17 18H10V14')
export const Orbit = icon('M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M8 21a10 10 0 0 0 13-13M16 3a10 10 0 0 0-13 13M21 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0')
export const PenTool = icon('M3 3 18 7 19 13 13 19 7 18ZM3 3 10 10M13 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0M13 19 16 22 22 16 19 13')
export const Telescope = icon('M2 12 16 4 20 11 5 16ZM8 14 12 21M10 14 6 22M16 4 19 2 23 10 20 11')
export const Truck = icon('M3 17H2V5H15V17H8M15 9H19L22 13V17H21M15 17H16M8 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M21 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0')
export const Wallet = icon('M21 9V6H5a2 2 0 0 1 0-4H18V6M3 4V18Q3 21 6 21H21V16M22 10H17a3 3 0 1 0 0 6H22Z')
