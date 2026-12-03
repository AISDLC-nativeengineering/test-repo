// src/decisionRecording.js

/**
 * Decision Recording API Interface
 * Handles resolving, reopening questions, and validating handoff eligibility
 */

class DecisionRecorder {
    constructor() {
        this.questions = []; // Mock data for question states
    }

    // Record a decision and resolve a question
    resolveQuestion(questionId, decisionDetails) {
        const question = this.questions.find(q => q.id === questionId);
        if (question) {
            question.status = 'Resolved';
            question.details = decisionDetails;
            console.log(`Question ${questionId} resolved.`);
        } else {
            console.error("Question not found.");
        }
    }

    // Reopen a resolved question
    reopenQuestion(questionId) {
        const question = this.questions.find(q => q.id === questionId);
        if (question && question.status === 'Resolved') {
            question.status = 'Open';
            question.details = null;
            console.log(`Question ${questionId} reopened.`);
        } else {
            console.error("Invalid operation. Either question not found or not resolved.");
        }
    }

    // Prevent handoff if unresolved questions exist
    validateHandoff() {
        const hasUnresolved = this.questions.some(q => q.status !== 'Resolved');
        if (hasUnresolved) {
            console.log("Handoff blocked: Unresolved questions exist.");
            return false;
        }
        console.log("Handoff permitted: All questions resolved.");
        return true;
    }
}

// Example usage
const recorder = new DecisionRecorder();

recorder.questions.push({ id: 1, status: 'Open', details: null });
recorder.resolveQuestion(1, "Decision rationale here");
recorder.reopenQuestion(1);
recorder.validateHandoff();

module.exports = DecisionRecorder;