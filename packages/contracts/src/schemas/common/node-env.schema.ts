import {z} from "zod";
import {NodeEnvEnum} from "../../enums";

export const NodeEnvSchema = z.enum(NodeEnvEnum);
