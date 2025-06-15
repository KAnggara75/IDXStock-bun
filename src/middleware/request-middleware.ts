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
	const pathname: string = c.req.path;
	const method: string = c.req.method;
	const host: string = c.req.header("host") || "unknown";
	const contentType: string = c.req.header("content-type") ?? "-";
	const contentLength: string = c.req.header("content-length") ?? "-";
	const protocol: string = c.req.header("x-forwarded-proto") ?? "http";

	const ip: string =
		c.req.header("x-forwarded-for") ||
		c.req.header("cf-connecting-ip") ||
		c.req.header("x-real-ip") ||
		"unknown";

	return requestContext.run({ requestId: id }, async (): Promise<void> => {
		c.set("requestId", id);
		c.header("x-request-id", id);
		log.debug(`==> REQUEST RECEIVE from ${ip}`);
		log.debug(`==> ${method} ${pathname} ${host} ${protocol.toUpperCase()}`);
		log.debug(`==> Host: ${host}`);
		log.debug(`==> Content-Type: ${contentType}`);
		log.debug(`==> Content-Length: ${contentLength}`);

		try {
			await next();
		} finally {
			const duration: number = Date.now() - start;
			const status: number = c.res.status;
			log.info(
				`<== REQUEST FINISH ${method} ${pathname} ${status} - ${duration}ms`
			);
		}
	});
};
