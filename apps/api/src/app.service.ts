import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';

@Injectable()
export class AppService {
  constructor(private entitiyManager: EntityManager) {}

  async getWidgetStats() {
    const result = await this.entitiyManager.query(
      `
			SELECT
	'Current Month' dateQuery,
	r.*,
	r.totalOrders * 100 / CASE WHEN r.totalQuotes = 0 THEN 1 ELSE r.totalQuotes END 	success,
	r.quotedCOP + (r.quotedUSD * 4000) + (r.quotedEUR * 4500) 												revenue
FROM (
        SELECT
            count(q.id) as 																												totalQuotes,
						count(c.id) as 																												totalClients,
						count(o.id) as 																												totalOrders,
						sum(CASE WHEN q.currency = 'COP' THEN q."totalPrice" ELSE 0 END) 			quotedCOP,
						sum(CASE WHEN q.currency = 'USD' THEN q."totalPrice" ELSE 0 END)			quotedUSD,
						sum(CASE WHEN q.currency = 'EUR' THEN q."totalPrice" ELSE 0 END) 			quotedEUR
        FROM quote as q
            LEFT JOIN client as c ON c.id = q."clientId"
            LEFT JOIN "order" as o ON o."quoteId" = q.id
        WHERE
					date_part('MONTH', q."createdAt"::TIMESTAMP) = date_part('MONTH', current_timestamp)
    ) as r
UNION ALL
SELECT
	'Last Month' dateQuery,
	r.*,
	r.totalOrders * 100 / CASE WHEN r.totalQuotes = 0 THEN 1 ELSE r.totalQuotes END 	success,
	r.quotedCOP + (r.quotedUSD * 4000) + (r.quotedEUR * 4500) 												revenue
FROM (
        SELECT
            count(q.id) as 																												totalQuotes,
						count(c.id) as 																												totalClients,
						count(o.id) as 																												totalOrders,
						sum(CASE WHEN q.currency = 'COP' THEN q."totalPrice" ELSE 0 END) 			quotedCOP,
						sum(CASE WHEN q.currency = 'USD' THEN q."totalPrice" ELSE 0 END)			quotedUSD,
						sum(CASE WHEN q.currency = 'EUR' THEN q."totalPrice" ELSE 0 END) 			quotedEUR
        FROM quote as q
            LEFT JOIN client as c ON c.id = q."clientId"
            LEFT JOIN "order" as o ON o."quoteId" = q.id
        WHERE
					date_part('MONTH', q."createdAt"::TIMESTAMP) = date_part('MONTH', current_timestamp) - 1
    ) as r
			`.trim(),
    );
    return result;
  }
}
