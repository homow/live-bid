import {CreateCommentResponseWP} from "../../../wordpress";

export type CreateCommentResponseService = NonNullable<
  CreateCommentResponseWP['data']
>['createComment'];
