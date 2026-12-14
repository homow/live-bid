import {applyDecorators} from "@nestjs/common";
import {Role} from "@app/gateway/common/decorators";
import {UserRoleEnum} from "@live-bid/contracts/enums";

export const GetMainUsersDecorators = () => applyDecorators(
  Role({
    requiredRole: UserRoleEnum.USER
  })
);

export const GetAdminUsersDecorators = () => applyDecorators(
  Role({
    requiredRole: UserRoleEnum.ADMIN
  })
);
