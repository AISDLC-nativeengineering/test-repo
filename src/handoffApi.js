const DEMO_DECISIONS = [
  {
    id: 'decision-1',
    description: 'Use the employee wellness platform specification as the formal handoff baseline.',
    timestamp: '2026-12-03T09:30:00.000Z',
  },
];

const DEMO_QUESTIONS = [
  {
    id: 'question-1',
    description: 'Confirm the final data-retention period.',
    status: 'Unresolved',
    timestamp: '2026-12-03T10:15:00.000Z',
  },
];

export const fetchHandoffSummary = async (specificationIdOrPayload) => {
  const payload = typeof specificationIdOrPayload === 'object'
    ? specificationIdOrPayload
    : { specificationId: specificationIdOrPayload };
  const normalizedId = typeof payload.specificationId === 'string' && payload.specificationId.trim()
    ? payload.specificationId.trim()
    : 'employee-wellness-platform';
  const recordedDecisions = Array.isArray(payload.recordedDecisions)
    ? payload.recordedDecisions
    : DEMO_DECISIONS;
  const questionSource = Array.isArray(payload.questions)
    ? payload.questions
    : Array.isArray(payload.unresolvedQuestions)
      ? payload.unresolvedQuestions
      : DEMO_QUESTIONS;
  const unresolvedQuestions = questionSource.filter((question) =>
    question.status
      ? ['unresolved', 'open'].includes(question.status.toLowerCase())
      : true,
  );

  return {
    specificationId: normalizedId,
    recordedDecisions: recordedDecisions.map((decision) => ({ ...decision })),
    unresolvedQuestions: unresolvedQuestions.map((question) => ({ ...question })),
  };
};

export const validateHandoffReadiness = async (payload) => {
  const specificationId = typeof payload === 'string'
    ? payload
    : payload?.specificationId;

  if (!specificationId?.trim()) {
    return {
      isReady: false,
      reasons: ['A specification ID is required before handoff readiness can be validated.'],
    };
  }

  const summary = await fetchHandoffSummary({
    specificationId,
    recordedDecisions: payload?.recordedDecisions,
    unresolvedQuestions: payload?.unresolvedQuestions,
    questions: payload?.questions,
  });
  if (summary.unresolvedQuestions.length > 0) {
    return {
      isReady: false,
      reasons: [
        'Resolve all unresolved questions before attempting a formal handoff.',
        `${summary.unresolvedQuestions.length} unresolved question${summary.unresolvedQuestions.length === 1 ? '' : 's'} remain.`,
      ],
    };
  }

  return {
    isReady: true,
    reasons: [],
  };
};
