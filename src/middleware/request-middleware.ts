// file: middleware/requestLogger.ts
import { v4 as uuid } from "uuid";
import { log } from "../config/logger";
import { requestContext } from "../helpers/request-helper";
import type { Context, MiddlewareHandler, Next } from "hono";

export const requestLogger: MiddlewareHandler = async (
	c: Context,
	next: Next
): Promise<void> => {
	const id: string = uuid();
	const start: number = Date.now();
	const method: string = c.req.method;

	const headers = {
		url: c.req.url ?? "unknown",
		host: c.req.header("host") ?? "unknown",
		type: c.req.header("content-type") ?? "-",
		ip:
			c.req.header("x-forwarded-for") ??
			c.req.header("cf-connecting-ip") ??
			c.req.header("x-real-ip") ??
			"unknown",
	};

	return requestContext.run({ requestId: id }, async (): Promise<void> => {
		c.set("requestId", id);
		c.header("x-request-id", id);

		log.debug(
			`==> REQUEST: ${method} ${headers.url} from ${headers.ip} | Content-Type: ${headers.type}`
		);

		try {
			await next();
		} finally {
			const duration: number = Date.now() - start;
			const status: number = c.res.status;
			log.info(
				`<== RESPONSE: ${method} ${headers.url} ${status} - ${duration}ms`
			);
		}
	});
};
