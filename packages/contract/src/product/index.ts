import { oc } from "@orpc/contract";
import { z } from "zod";

export const ProductSchema = z.object({
	id: z.number(),
	description: z.string(),
	unit: z.string(),
});
export type Product = z.infer<typeof ProductSchema>;

export const suggestionsProductContract = oc
	.input(
		z.object({
			description: z.string(),
		}),
	)
	.route({
		method: "GET",
		path: "/product/suggestions",
		summary: "Obtiene sugerencias de productos por descripción",
		tags: ["Product"],
	});

export const findProductContract = oc
	.input(
		z.object({
			id: z.number(),
		}),
	)
	.route({
		method: "GET",
		path: "/product/:id",
		summary: "Obtiene un producto por id",
		tags: ["Product"],
	});

export const listProductContract = oc
	.input(
		z.object({
			search: z.string().optional(),
			page: z.number().optional(),
			limit: z.number().optional(),
		}),
	)
	.route({
		method: "GET",
		path: "/product",
		summary: "Obtiene sugerencias de productos por descripción",
		tags: ["Product"],
	});

export const createProductContract = oc
	.input(
		z.object({
			description: z.string(),
			unit: z.string(),
		}),
	)
	.route({
		method: "POST",
		path: "/product",
		summary: "Crea un nuevo producto",
		tags: ["Product"],
	});

export const updateProductContract = oc
	.input(
		z.object({
			id: z.number(),
			description: z.string(),
			unit: z.string(),
		}),
	)
	.route({
		method: "PUT",
		path: "/product/:id",
		summary: "Actualiza un producto",
		tags: ["Product"],
	});

export const deleteProductContract = oc
	.input(
		z.object({
			id: z.number(),
		}),
	)
	.route({
		method: "DELETE",
		path: "/product/:id",
		summary: "Elimina un producto",
		tags: ["Product"],
	});

export const productContractRouter = {
	suggestions: suggestionsProductContract,
	find: findProductContract,
	list: listProductContract,
	create: createProductContract,
	update: updateProductContract,
	delete: deleteProductContract,
};
