/**
 * Single registration list for lazy dashboard pages — builds DASHBOARD_PAGES map.
 */
import React from 'react'
import { withSuperAdminGuard } from '../features/superAdmin/utils/withSuperAdminGuard'

const CoachAreaDashboardPage = React.lazy(
  () => import('../features/coach/pages/CoachAreaDashboardPage'),
)
const ParentHomePage = React.lazy(() => import('../features/parent/pages/ParentHomePage'))
const ParentSchedulePage = React.lazy(() => import('../features/parent/pages/ParentSchedulePage'))
const ParentAttendancePage = React.lazy(
  () => import('../features/parent/pages/ParentAttendancePage'),
)
const ParentFeesPage = React.lazy(() => import('../features/parent/pages/ParentFeesPage'))
const ParentPaymentHistoryPage = React.lazy(
  () => import('../features/payments/pages/ParentPaymentHistoryPage'),
)
const PaymentsHubPage = React.lazy(() => import('../features/payments/pages/PaymentsHubPage'))
const CoachPaymentsPage = React.lazy(() => import('../features/payments/pages/CoachPaymentsPage'))
const CommunicationsPage = React.lazy(() => import('../features/communications/pages/CommunicationsPage'))
const BillingPage = React.lazy(() => import('../features/payments/pages/BillingPage'))
const PaywallPage = React.lazy(() => import('../features/payments/pages/PaywallPage'))
const PaymentSettingsPage = React.lazy(
  () => import('../features/payments/pages/PaymentSettingsPage'),
)
const PayoutDetailsPage = React.lazy(() => import('../features/payments/pages/PayoutDetailsPage'))
const OpsWebhooksPage = React.lazy(() => import('../features/payments/pages/OpsWebhooksPage'))
const OpsCollectionsPage = React.lazy(() => import('../features/payments/pages/OpsCollectionsPage'))
const OpsSettlementsPage = React.lazy(() => import('../features/payments/pages/OpsSettlementsPage'))
const ParentNotificationsPage = React.lazy(
  () => import('../features/parent/pages/ParentNotificationsPage'),
)
const ParentProfilePage = React.lazy(() => import('../features/parent/pages/ParentProfilePage'))
const ParentEventsPage = React.lazy(
  () => import('../features/events/pages/ParentEventsPage'),
)
const ParentEventDetailPage = React.lazy(
  () => import('../features/events/pages/ParentEventDetailPage'),
)
const EventsListPage = React.lazy(
  () => import('../features/events/pages/EventsListPage'),
)
const EventDetailPage = React.lazy(
  () => import('../features/events/pages/EventDetailPage'),
)
const StudentDashboard = React.lazy(() => import('../views/dashboard/onrep/StudentDashboard'))
const StudentSchedulePage = React.lazy(
  () => import('../features/student/pages/StudentSchedulePage'),
)
const StudentAttendancePage = React.lazy(
  () => import('../features/student/pages/StudentAttendancePage'),
)
const ParentProgressPage = React.lazy(() => import('../features/parent/pages/ParentProgressPage'))
const StudentsListPage = React.lazy(() => import('../features/students/pages/StudentsListPage'))
const StudentCreatePage = React.lazy(() => import('../features/students/pages/StudentCreatePage'))
const StudentImportPage = React.lazy(() => import('../features/students/pages/StudentImportPage'))
const StudentDetailPage = React.lazy(() => import('../features/students/pages/StudentDetailPage'))
const EnrollmentInvitesPage = React.lazy(
  () => import('../features/enrollment/pages/EnrollmentInvitesPage')
)
const StudentEditPage = React.lazy(() => import('../features/students/pages/StudentEditPage'))
const BatchesListPage = React.lazy(() => import('../features/batches/pages/BatchesListPage'))
const BatchWorkspacePage = React.lazy(() => import('../features/batches/pages/BatchWorkspacePage'))
const SchedulePage = React.lazy(() => import('../features/schedule/pages/SchedulePage'))
const UpcomingClassesPage = React.lazy(
  () => import('../features/classes/pages/UpcomingClassesPage'),
)
/** @deprecated compatibility routes — silent redirect into live session workspace */
const CoachAttendanceCompatRedirectPage = React.lazy(
  () => import('../features/participation/routes/CoachAttendanceCompatRedirectPage'),
)
const CoachAttendanceClassCompatRedirectPage = React.lazy(
  () => import('../features/participation/routes/CoachAttendanceClassCompatRedirectPage'),
)
const PlacesListPage = React.lazy(() => import('../features/places/pages/PlacesListPage'))
const PlaceCreatePage = React.lazy(() => import('../features/places/pages/PlaceCreatePage'))
const PlaceDetailPage = React.lazy(() => import('../features/places/pages/PlaceDetailPage'))
const PlaceEditPage = React.lazy(() => import('../features/places/pages/PlaceEditPage'))
const ParentsOverviewPage = React.lazy(() => import('../features/coach/pages/ParentsOverviewPage'))
const CoachInvitesPage = React.lazy(() => import('../features/onboarding/pages/CoachInvitesPage'))
const AccountSettingsPage = React.lazy(
  () => import('../features/auth/pages/AccountSettingsPage'),
)
const OnboardingSetupPage = React.lazy(
  () => import('../features/onboarding/pages/OnboardingSetupPage'),
)
const OnboardingCompletePage = React.lazy(
  () => import('../features/onboarding/pages/OnboardingCompletePage'),
)
const ManageActivitiesPage = React.lazy(
  () => import('../features/activities/pages/ManageActivitiesPage'),
)
const SpecialistHistoryPage = React.lazy(
  () => import('../features/history/pages/SpecialistHistoryPage'),
)
const SkatingOpsPage = React.lazy(() => import('../features/skating/pages/SkatingOpsPage'))
const SkatingIntelligenceSettingsPage = React.lazy(
  () => import('../features/skating/pages/SkatingIntelligenceSettingsPage'),
)
const CoachOpsSessionRedirectPage = React.lazy(
  () => import('../features/skating/pages/CoachOpsSessionRedirectPage'),
)
const SuperAdminDashboard = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminDashboard'),
)
const SuperAdminAcademiesPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminAcademiesPage'),
)
const SuperAdminUsersPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminUsersPage'),
)
const SuperAdminSubscriptionsPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminSubscriptionsPage'),
)
const SuperAdminAnalyticsPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminAnalyticsPage'),
)
const CoachAnalyticsPage = React.lazy(
  () => import('../features/analytics/pages/CoachAnalyticsPage'),
)
const AcademyAnalyticsPage = React.lazy(
  () => import('../features/analytics/pages/AcademyAnalyticsPage'),
)
const SuperAdminPresetsPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminPresetsPage'),
)
const SuperAdminSupportPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminSupportPage'),
)
const SuperAdminFeatureFlagsPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminFeatureFlagsPage'),
)
const SuperAdminSystemHealthPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminSystemHealthPage'),
)
const SuperAdminAuditLogsPage = React.lazy(
  () => import('../features/superAdmin/pages/SuperAdminAuditLogsPage'),
)

/** @type {ReadonlyArray<{ path: string, component: React.LazyExoticComponent<React.ComponentType<any>> }>} */
export const DASHBOARD_PAGE_REGISTRATION = Object.freeze([
  { path: '/coach/dashboard', component: CoachAreaDashboardPage },
  { path: '/coach/insights', component: CoachAnalyticsPage },
  { path: '/coach/academy/insights', component: AcademyAnalyticsPage },
  { path: '/coach/skating', component: SkatingOpsPage },
  { path: '/coach/history', component: SpecialistHistoryPage },
  { path: '/coach/skating/intelligence', component: SkatingIntelligenceSettingsPage },
  { path: '/coach/ops/sessions/:sessionId', component: CoachOpsSessionRedirectPage },
  { path: '/coach/batches', component: BatchesListPage },
  { path: '/coach/batches/:batchId', component: BatchWorkspacePage },
  { path: '/coach/schedule', component: SchedulePage },
  { path: '/coach/classes/upcoming', component: UpcomingClassesPage },
  { path: '/coach/attendance', component: CoachAttendanceCompatRedirectPage },
  { path: '/coach/attendance/class/:classId', component: CoachAttendanceClassCompatRedirectPage },
  { path: '/coach/students', component: StudentsListPage },
  { path: '/coach/students/import', component: StudentImportPage },
  { path: '/coach/students/new', component: StudentCreatePage },
  { path: '/coach/students/:studentId', component: StudentDetailPage },
  { path: '/coach/students/:studentId/edit', component: StudentEditPage },
  { path: '/coach/enrollment-invites', component: EnrollmentInvitesPage },
  { path: '/coach/places', component: PlacesListPage },
  { path: '/coach/places/new', component: PlaceCreatePage },
  { path: '/coach/places/:placeId', component: PlaceDetailPage },
  { path: '/coach/places/:placeId/edit', component: PlaceEditPage },
  { path: '/coach/parents', component: ParentsOverviewPage },
  { path: '/coach/activities', component: ManageActivitiesPage },
  { path: '/coach/communications', component: CommunicationsPage },
  { path: '/coach/payments', component: PaymentsHubPage },
  { path: '/coach/payments/settings', component: PaymentSettingsPage },
  { path: '/coach/payments/payout-details', component: PayoutDetailsPage },
  { path: '/coach/billing', component: BillingPage },
  { path: '/coach/billing/paywall', component: PaywallPage },
  { path: '/ops/webhooks', component: withSuperAdminGuard(OpsWebhooksPage) },
  { path: '/ops/collections', component: withSuperAdminGuard(OpsCollectionsPage) },
  { path: '/ops/settlements', component: withSuperAdminGuard(OpsSettlementsPage) },
  { path: '/super-admin/overview', component: withSuperAdminGuard(SuperAdminDashboard) },
  { path: '/super-admin/academies', component: withSuperAdminGuard(SuperAdminAcademiesPage) },
  { path: '/super-admin/users', component: withSuperAdminGuard(SuperAdminUsersPage) },
  {
    path: '/super-admin/subscriptions',
    component: withSuperAdminGuard(SuperAdminSubscriptionsPage),
  },
  { path: '/super-admin/analytics', component: withSuperAdminGuard(SuperAdminAnalyticsPage) },
  { path: '/super-admin/presets', component: withSuperAdminGuard(SuperAdminPresetsPage) },
  { path: '/super-admin/support', component: withSuperAdminGuard(SuperAdminSupportPage) },
  {
    path: '/super-admin/feature-flags',
    component: withSuperAdminGuard(SuperAdminFeatureFlagsPage),
  },
  {
    path: '/super-admin/system-health',
    component: withSuperAdminGuard(SuperAdminSystemHealthPage),
  },
  { path: '/super-admin/audit-logs', component: withSuperAdminGuard(SuperAdminAuditLogsPage) },
  { path: '/coach/onboarding/coaches', component: CoachInvitesPage },
  { path: '/coach/account', component: AccountSettingsPage },
  { path: '/onboarding/setup', component: OnboardingSetupPage },
  { path: '/onboarding/complete', component: OnboardingCompletePage },
  { path: '/parent/home', component: ParentHomePage },
  { path: '/parent/progress', component: ParentProgressPage },
  { path: '/parent/payments', component: PaymentsHubPage },
  { path: '/parent/schedule', component: ParentSchedulePage },
  { path: '/parent/attendance', component: ParentAttendancePage },
  { path: '/parent/fees', component: ParentFeesPage },
  { path: '/parent/payments/history', component: ParentPaymentHistoryPage },
  { path: '/parent/notifications', component: ParentNotificationsPage },
  { path: '/parent/profile', component: ParentProfilePage },
  { path: '/parent/events', component: ParentEventsPage },
  { path: '/parent/events/:eventId', component: ParentEventDetailPage },
  { path: '/coach/events', component: EventsListPage },
  { path: '/coach/events/:eventId', component: EventDetailPage },
  { path: '/student/home', component: StudentDashboard },
  { path: '/student/schedule', component: StudentSchedulePage },
  { path: '/student/attendance', component: StudentAttendancePage },
  { path: '/student/payments', component: PaymentsHubPage },
])

export const DASHBOARD_PAGES = Object.freeze(
  Object.fromEntries(DASHBOARD_PAGE_REGISTRATION.map(({ path, component }) => [path, component])),
)
