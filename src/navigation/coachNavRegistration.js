/**
 * Coach sidebar metadata — icons resolved in coachNav.jsx (avoids duplicating CNavItem boilerplate per row).
 */
import {
  cilCalendar,
  cilCalendarCheck,
  cilChatBubble,
  cilDollar,
  cilLayers,
  cilLocationPin,
  cilHistory,
  cilMediaPlay,
  cilPeople,
  cilPuzzle,
  cilSend,
  cilSettings,
  cilSpeedometer,
  cilUser,
} from '@coreui/icons'

/** @type {ReadonlyArray<{ name: string, to: string, icon: string[] | Record<string, unknown> }>} */
export const COACH_NAV_REGISTRATION = Object.freeze([
  { name: 'Home', to: '/coach/dashboard', icon: cilSpeedometer },
  /** Plain path (no ?session=) — day board overview; open a session from a card. */
  { name: 'Live sessions', to: { pathname: '/coach/skating', search: '' }, icon: cilMediaPlay },
  { name: 'History', to: '/coach/history', icon: cilHistory },
  { name: 'Batches', to: '/coach/batches', icon: cilLayers },
  { name: 'Places', to: '/coach/places', icon: cilLocationPin },
  { name: 'Schedule', to: '/coach/schedule', icon: cilCalendar },
  { name: 'Students', to: '/coach/students', icon: cilPeople },
  { name: 'Enrollment invites', to: '/coach/enrollment-invites', icon: cilSend },
  { name: 'Parents', to: '/coach/parents', icon: cilUser },
  { name: 'Academy activities', to: '/coach/activities', icon: cilPuzzle },
  { name: 'Events', to: '/coach/events', icon: cilCalendarCheck },
  { name: 'Communications', to: '/coach/communications', icon: cilChatBubble },
  { name: 'Payments', to: '/coach/payments', icon: cilDollar },
  { name: 'Account', to: '/coach/account', icon: cilSettings },
])
