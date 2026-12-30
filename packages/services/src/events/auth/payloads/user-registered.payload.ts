import type {NormalizeClientInfoType} from "../../../types";

export interface UserRegisteredPayload {
  userId: string;
  userEmail: string;
  clientInfo: NormalizeClientInfoType;
}
