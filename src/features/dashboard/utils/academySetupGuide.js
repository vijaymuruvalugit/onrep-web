/**
 * Launch-readiness checklist — frontend presentation + completion rules.
 * Backend returns facts only; routes live here.
 *
 * Order is a prerequisite chain: each step may use items above it, never below.
 * Places and students come before batches so a batch can pick a venue and roster.
 */

export const ACADEMY_SETUP_CORE_STEPS = Object.freeze([
  {
    id: 'academy_details',
    title: 'Complete academy details',
    haveReady: 'Have ready: academy name, primary contact, and academy timezone.',
    ctaLabel: 'Open academy settings',
    to: '/coach/account',
    required: true,
  },
  {
    id: 'enable_activity',
    title: 'Name your activity workspace',
    haveReady:
      'Have ready: a short name for your first class programme (for example Calisthenics). You can add more workspaces later; specialist tools stay optional.',
    ctaLabel: 'Open activities',
    to: '/coach/activities',
    required: true,
  },
  {
    id: 'create_places',
    title: 'Add venues',
    haveReady: 'Have ready: venue name and address or location. Batches and schedules use these later.',
    ctaLabel: 'Add a venue',
    to: '/coach/places',
    required: true,
  },
  {
    id: 'add_coaches',
    title: 'Add coaches',
    haveReady: 'Have ready: coach name, email or phone, and intended access.',
    ctaLabel: 'Open Coaches',
    to: '/coach/onboarding/coaches',
    required: true,
  },
  {
    id: 'create_batches',
    title: 'Create batches',
    haveReady: 'Have ready: batch name, activity, and a venue from Places. Students can join later by invitation.',
    ctaLabel: 'Open Batches',
    to: '/coach/batches',
    required: true,
  },
  {
    id: 'add_students',
    title: 'Invite students to enroll',
    haveReady:
      'Have ready: a parent or adult mobile number. They complete registration in the browser. Manual Add student remains available as an alternative.',
    ctaLabel: 'Invite to enroll',
    to: '/coach/enrollment-invites',
    required: true,
  },
  {
    id: 'enrol_students',
    title: 'Confirm batch rosters',
    haveReady:
      'Have ready: invited students and batches. Recipients can select a batch during enrollment; adjust roster here if needed.',
    ctaLabel: 'Open Batches',
    to: '/coach/batches',
    required: true,
  },
  {
    id: 'assign_coaches',
    title: 'Assign coaches',
    haveReady: 'Have ready: which coach from Coaches runs each batch.',
    ctaLabel: 'Assign coaches',
    to: '/coach/batches',
    required: true,
  },
  {
    id: 'first_schedule',
    title: 'Create the first schedule',
    haveReady:
      'Have ready: batch, assigned coach, venue, days, start time, academy timezone, recurrence, and start date.',
    ctaLabel: 'Open Schedule',
    to: '/coach/schedule',
    required: true,
  },
])

export const ACADEMY_SETUP_RECOMMENDED_STEPS = Object.freeze([
  {
    id: 'set_up_fees',
    title: 'Set up training plans and fees',
    haveReady:
      'Have ready: monthly amounts, optional multi-period billing options, registration fees, and UPI or bank payout details.',
    ctaLabel: 'Set up fees',
    to: '/coach/payments/settings',
    required: false,
  },
  {
    id: 'connect_guardians',
    title: 'Connect extra guardians (existing students)',
    haveReady:
      'For students already on the roster, open their profile and use Invite parent. New families should use Enrollment invites instead.',
    ctaLabel: 'Open students',
    to: '/coach/students',
    required: false,
  },
])

export const ACADEMY_SETUP_ALL_STEPS = Object.freeze([
  ...ACADEMY_SETUP_CORE_STEPS,
  ...ACADEMY_SETUP_RECOMMENDED_STEPS,
])

export function isStepComplete(stepId, facts = {}) {
  switch (stepId) {
    case 'academy_details':
      return facts.academyProfileComplete === true
    case 'enable_activity':
      return Number(facts.enabledActivityCount || 0) >= 1
    case 'create_places':
      return Number(facts.activePlaceCount || 0) >= 1
    case 'add_coaches':
      return Number(facts.activeCoachCount || 0) >= 1
    case 'add_students':
      return Number(facts.activeStudentCount || 0) >= 1
    case 'create_batches':
      return Number(facts.activeBatchCount || 0) >= 1
    case 'enrol_students':
      return Number(facts.enrolledStudentCount || 0) >= 1
    case 'assign_coaches':
      return (
        Number(facts.activeBatchCount || 0) >= 1 && Number(facts.unstaffedBatchCount || 0) === 0
      )
    case 'first_schedule':
      return Number(facts.upcomingSessionCount || 0) >= 1
    case 'set_up_fees':
      return facts.feePayoutConfigured === true || Number(facts.activeFeeAssignmentCount || 0) >= 1
    case 'connect_guardians':
      return Number(facts.approvedGuardianCount || 0) >= 1
    default:
      return false
  }
}

export function buildAcademySetupGuideModel(payload) {
  const facts = payload?.facts || {}
  const coreSteps = ACADEMY_SETUP_CORE_STEPS.map((step) => ({
    ...step,
    complete: isStepComplete(step.id, facts),
  }))
  const recommendedSteps = ACADEMY_SETUP_RECOMMENDED_STEPS.map((step) => ({
    ...step,
    complete: isStepComplete(step.id, facts),
  }))
  const coreCompleted = coreSteps.filter((s) => s.complete).length
  const coreTotal = coreSteps.length
  const nextCore = coreSteps.find((s) => !s.complete) || null
  const recommendedComplete = recommendedSteps.every((s) => s.complete)
  const readyToRun = payload?.readyToRun === true || (coreCompleted === coreTotal && coreTotal > 0)
  const allStepsComplete = readyToRun && recommendedComplete
  const noEnabledActivity = Number(facts.enabledActivityCount || 0) === 0

  return {
    academyId: payload?.academyId || null,
    activityId: payload?.activityId || null,
    facts,
    coreSteps,
    recommendedSteps,
    coreCompleted,
    coreTotal,
    nextCoreId: nextCore?.id || null,
    readyToRun,
    allStepsComplete,
    noEnabledActivity,
    generatedAt: payload?.generatedAt || null,
  }
}
