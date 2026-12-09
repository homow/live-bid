import {Public} from "@app/gateway/common/decorators";
import {RefreshGuard} from "@app/gateway/common/guards";
import {applyDecorators, UseGuards} from "@nestjs/common";

export const MainAuthDecorator = () => applyDecorators(
  Public()
);

export const RefreshDecorators = () => applyDecorators(
  Public(),
  UseGuards(RefreshGuard),
);
