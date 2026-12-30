import type {NormalizeClientInfoType} from "../../../types";

export interface WelcomeEventPayload {
  userId: string;
  userEmail: string;
  clientInfo: NormalizeClientInfoType;
}
