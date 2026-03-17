import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { knex } from "../database";
import { checkSessionIdExists } from "../middlewares/check-session-id-exists";
//sessionId=9a63f7ae-447e-4e1c-b5c2-b3186e679d5b; Path=/; Expires=Tue, 24 Mar 2026 12:53:16 GMT;
export function transactionsRoutes(app: FastifyInstance) {
    /*
    app.addHook('preHandler', async (request, reply) => {
        const sessionId = request.cookies.sessionId;
        console.log(`[${request.method}] ${request.url} ${sessionId ? 'Session: ' + sessionId : ''}`);
    });

    app.addHook('onSend', async (request, reply) => {
        console.log(`[${request.method}] ${request.url} - Response status: ${reply.statusCode}`);
    });
    */

    app.get('/', {
        preHandler: [checkSessionIdExists],
    }, async (request, reply) => {
        const { sessionId } = request.cookies;
        const transactions = await knex('transactions')
            .where('session_id', sessionId)
            .select();

        return { transactions };
    });

    app.get('/:id', {
        preHandler: [checkSessionIdExists],
    }, async (request, reply) => {
        const sessionId = request.cookies.sessionId!;
        const getTransactionParamsSchema = z.object({
            id: z.string().uuid(),
        });

        const { id } = getTransactionParamsSchema.parse(request.params);

        const transaction = await knex('transactions')
            .where({
                session_id: sessionId,
                id
            })
            .first();

        return { transaction };
    });

    app.get('/summary', {
        preHandler: [checkSessionIdExists],
    }, async (request, reply) => {
        const { sessionId } = request.cookies;
        const summary = await knex('transactions')
            .where('session_id', sessionId)
            .sum('amount', { as: 'amount' })
            .first();

        return summary;
    });

    app.post('/', async (request, reply) => {
        // request.body  { title, amount, type: credit or debit} 
        const createTransactionBodySchema = z.object({
            title: z.string(),
            amount: z.number(),
            type: z.enum(['credit', 'debit']),
        });

        const { title, amount, type } = createTransactionBodySchema.parse(request.body);

        let sessionId = request.cookies.sessionId;
        if (!sessionId) {
            sessionId = randomUUID()

            reply.cookie('sessionId', sessionId, {
                path: '/',
                maxAge: 60 * 60 * 24 * 7, // 7 days
                //expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 days
            });
        }

        await knex('transactions')
            .insert({
                id: randomUUID(),
                title,
                amount: type === 'credit' ? amount : (amount * -1),
                session_id: sessionId,
            });

        return reply.status(201).send();
    });
}