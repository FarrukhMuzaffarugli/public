import { monotonicFactory } from "ulidx";

const ulid = monotonicFactory();

export const createId = (): string => ulid().toLowerCase();
