export interface TwoStepStatus {
  enabled: boolean;
}

/** The API returns it only once, when a setup starts. */
export interface TwoStepSetup {
  /** The key for typing it into the app, without spaces. */
  secret: string;
  otpauthUri: string;
}

export interface TurnOffTwoStepRequest {
  currentPassword: string;
  code: string;
}
