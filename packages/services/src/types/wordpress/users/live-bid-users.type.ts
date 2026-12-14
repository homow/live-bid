export interface LiveBidUserWP {
  id: number;
  livebid_user_id: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type UpdateLiveBidUserInputWP = Partial<
  Pick<LiveBidUserWP, 'display_name' | 'avatar_url'>
> & Pick<LiveBidUserWP, 'livebid_user_id'>;
