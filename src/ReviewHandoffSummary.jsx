import React, { useEffect, useState } from 'react';
import { fetchHandoffSummary, validateHandoffReadiness } from './handoffApi';
import './ReviewHandoffSummary.css';

const formatTimestamp = (timestamp) =>
  new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(timestamp));

const ReviewHandoffSummary = ({ specificationId = 'employee-wellness-platform' }) => {
  const [summary, setSummary] = useState({
    recordedDecisions: [],
    unresolvedQuestions: [],
  });
  const [readiness, setReadiness] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchHandoffSummary(specificationId)
      .then((loadedSummary) => {
        if (!cancelled) setSummary(loadedSummary);
      })
      .catch(() => {
        if (!cancelled) setErrorMessage('Unable to load the handoff summary.');
      });
    return () => {
      cancelled = true;
    };
  }, [specificationId]);

  const validateReadiness = async () => {
    setErrorMessage('');
    const result = await validateHandoffReadiness({ specificationId });
    setReadiness(result);
  };

  return (
    <section className="review-handoff" aria-labelledby="handoff-summary-heading">
      <h1 id="handoff-summary-heading">Review Handoff Summary</h1>
      <p>Assess recorded decisions and outstanding questions before formal handoff.</p>

      {errorMessage && <div role="alert">{errorMessage}</div>}

      <div className="handoff-summary-grid">
        <section className="handoff-panel" aria-labelledby="recorded-decisions-heading">
          <h2 id="recorded-decisions-heading">Recorded decisions</h2>
          {summary.recordedDecisions.length === 0 ? (
            <p>No recorded decisions.</p>
          ) : (
            <ul className="handoff-list">
              {summary.recordedDecisions.map((decision) => (
                <li key={decision.id}>
                  <p>{decision.description}</p>
                  <time dateTime={decision.timestamp}>{formatTimestamp(decision.timestamp)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="handoff-panel" aria-labelledby="unresolved-questions-heading">
          <h2 id="unresolved-questions-heading">Unresolved questions</h2>
          {summary.unresolvedQuestions.length === 0 ? (
            <p className="readiness-success">No unresolved questions. No further action is needed.</p>
          ) : (
            <ul className="handoff-list unresolved-list" aria-label="Unresolved question alerts">
              {summary.unresolvedQuestions.map((question) => (
                <li key={question.id}>
                  <span className="question-status">{question.status}</span>
                  <p>{question.description}</p>
                  <time dateTime={question.timestamp}>{formatTimestamp(question.timestamp)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="handoff-readiness">
        <button type="button" onClick={validateReadiness}>Validate handoff readiness</button>
        {readiness && (
          <div
            className={readiness.isReady ? 'readiness-success' : 'readiness-blocked'}
            role={readiness.isReady ? 'status' : 'alert'}
          >
            <strong>{readiness.isReady ? 'Ready for handoff' : 'Handoff is not ready'}</strong>
            {readiness.reasons.length > 0 && (
              <ul>
                {readiness.reasons.map((reason) => <li key={reason}>{reason}</li>)}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReviewHandoffSummary;
