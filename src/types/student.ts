export interface StudentProfileUpdatePayload {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  gender?: "MALE" | "FEMALE";
  day?: number;
  month?: number;
  year?: number;
  photo: string;
  password: string;
}
