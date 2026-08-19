import { z } from "zod/v4";
import { route } from "../../_lib/define.js";
import { CompanyInputs } from "../inputs.js";
import { CompanyEntity } from "../entities.js";

export const memberRoutes = {
  addMember: route({
    method: "POST",
    path: "/company/{companyId}/member",
    input: CompanyInputs.addMemberInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  listMembers: route({
    method: "GET",
    path: "/company/{companyId}/member",
    input: CompanyInputs.listMembersInput,
    output: z.array(CompanyEntity),
    tags: ["Company"],
  }),
  updateMember: route({
    method: "PATCH",
    path: "/company/{companyId}/member/{userId}",
    input: CompanyInputs.updateMemberInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  removeMember: route({
    method: "DELETE",
    path: "/company/{companyId}/member/{userId}",
    input: CompanyInputs.removeMemberInput,
    output: z.void(),
    tags: ["Company"],
  }),
} as const;
