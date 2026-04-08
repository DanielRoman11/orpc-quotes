import { z } from "zod";
import { oc } from "@orpc/contract";

export const PersonTypeSchema = z.enum(["Natural", "Juridica"]);

export const ClientSchema = z.object({
	id: z.number(),
	companyName: z.string(),
	email: z.string().nullish(),
	contact: z.string().nullish(),
	phoneNumber: z.string().nullish(),
	personType: PersonTypeSchema.default("Juridica"),
});
export type Client = z.infer<typeof ClientSchema>;

export const createClientContract = oc
	.input(
		ClientSchema.omit({ id: true }).extend({
			id: z.number().positive().optional(),
		}),
	)
	.route({
		method: "POST",
		path: "/client",
		summary: "Crea un nuevo cliente",
		tags: ["Client"],
	});

export const listClientContract = oc.route({
	method: "GET",
	path: "/client",
	summary: "Obtiene todos los clientes",
	tags: ["Client"],
});

export const suggestionsClientContract = oc
	.input(z.object({ companyName: z.string() }))
	.route({
		method: "GET",
		path: "/client/suggestions",
		summary: "Obtiene sugerencias de clientes por nombre de compañía",
		tags: ["Client"],
	});

export const findClientContract = oc
	.input(z.object({ id: z.coerce.number().int().min(1) }))
	.route({
		method: "GET",
		path: "/client/{id}",
		summary: "Obtiene un cliente por su ID",
		tags: ["Client"],
	});

export const updateClientContract = oc
	.input(
		ClientSchema.omit({ id: true })
			.partial()
			.extend({ id: z.coerce.number().int().min(1) }),
	)
	.route({
		method: "PATCH",
		path: "/client/{id}",
		summary: "Actualiza un cliente existente",
		tags: ["Client"],
	});

export const removeClientContract = oc
	.input(z.object({ id: z.coerce.number().int().min(1) }))
	.route({
		method: "DELETE",
		path: "/client/{id}",
		summary: "Elimina un cliente",
		tags: ["Client"],
	});

export const clientContractRouter = {
	list: listClientContract,
	create: createClientContract,
	suggestions: suggestionsClientContract,
	find: findClientContract,
	update: updateClientContract,
	remove: removeClientContract,
};
