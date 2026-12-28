export interface StudentProfileUpdatePayload {
  id: number;
  firstName: string;
  lastName: string;
  gender?: "MALE" | "FEMALE";
  day?: number;
  month?: number;
  year?: number;
  photo: string;
}

export interface ChangeEmailRequest {
  currentEmailCode: string;
  newEmailCode: string;
}
