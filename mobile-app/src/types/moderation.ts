export interface ModerationIssue {
  category: string;
  layer: string;
  field: string;
  fieldLabel: string;
  warning: string;
  solution: string;
}

export interface ModerationFeedback {
  riskScore?: number;
  status?: string;
  warnings: string[];
  solutions: string[];
  issues: ModerationIssue[];
}

export class ModerationBlockedError extends Error {
  feedback: ModerationFeedback;

  constructor(message: string, feedback: ModerationFeedback) {
    super(message);
    this.name = "ModerationBlockedError";
    this.feedback = feedback;
  }
}
