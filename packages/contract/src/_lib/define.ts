import { oc, type ContractProcedure } from "@orpc/contract";
import { type ZodType } from "zod";

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface RouteConfig<I extends ZodType, O extends ZodType> {
  method:   Method;
  path:     string;
  input?:   I;
  output?:  O;
  summary?: string;
  tags?:    string[];
}

export function route<I extends ZodType, O extends ZodType>(
  config: RouteConfig<I, O>,
): ContractProcedure<I, O, any, any> {
  let builder = oc as any;
  if (config.input)  builder = builder.input(config.input);
  if (config.output) builder = builder.output(config.output);
  return builder.route({
    method:  config.method,
    path:    config.path,
    summary: config.summary,
    tags:    config.tags,
  });
}

export function router<T extends Record<string, ContractProcedure<any, any, any, any>>>(
  routes: T,
) {
  return oc.router(routes);
}
