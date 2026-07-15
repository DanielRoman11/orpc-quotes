import { writeFileSync, mkdirSync, existsSync, readFileSync } from "fs";
import { join } from "path";

const domain = process.argv[2];

if (!domain) {
  console.error("Usage: pnpm scaffold <domain>");
  process.exit(1);
}

const domainCap = domain.charAt(0).toUpperCase() + domain.slice(1);
const base = join("src", domain);

if (existsSync(base)) {
  console.error(`Domain "${domain}" already exists.`);
  process.exit(1);
}

mkdirSync(base, { recursive: true });

writeFileSync(
  join(base, "inputs.ts"),
  `import { z } from "zod";

export const ${domainCap}Inputs = {
  find:    z.object({ id: z.number() }),
  findAll: z.object({ page: z.number().default(1) }),
  create:  z.object({}),
  update:  z.object({ id: z.number() }),
  remove:  z.object({ id: z.number() }),
} as const;
`,
);

writeFileSync(
  join(base, "entities.ts"),
  `import { z } from "zod";

export const ${domainCap}Entity = z.object({
  id:        z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ${domainCap}Entity = z.infer<typeof ${domainCap}Entity>;
`,
);

writeFileSync(
  join(base, "index.ts"),
  `import { z } from "zod";
import { route, router }            from "../_lib/define.js";
import { ${domainCap}Inputs }       from "./inputs.js";
import { ${domainCap}Entity }       from "./entities.js";

export const ${domain}Router = router({
  list:   route({ method: "GET",    path: "/${domain}",      input: ${domainCap}Inputs.findAll, output: z.array(${domainCap}Entity), tags: ["${domainCap}"] }),
  find:   route({ method: "GET",    path: "/${domain}/{id}", input: ${domainCap}Inputs.find,    output: ${domainCap}Entity,          tags: ["${domainCap}"] }),
  create: route({ method: "POST",   path: "/${domain}",      input: ${domainCap}Inputs.create,  output: ${domainCap}Entity,          tags: ["${domainCap}"] }),
  update: route({ method: "PATCH",  path: "/${domain}/{id}", input: ${domainCap}Inputs.update,  output: ${domainCap}Entity,          tags: ["${domainCap}"] }),
  remove: route({ method: "DELETE", path: "/${domain}/{id}", input: ${domainCap}Inputs.remove,  output: z.void(),                    tags: ["${domainCap}"] }),
});
`,
);

// Auto-patch index.ts
const indexPath = join("src", "index.ts");
let index = readFileSync(indexPath, "utf-8");

index = index.replace(
  "// [imports]",
  `import { ${domain}Router } from "./${domain}/index.js";\n// [imports]`,
);

index = index.replace(
  "// [routes]",
  `  ${domain}: ${domain}Router,\n  // [routes]`,
);

index = index.replace(
  "// [exports]",
  `export * from "./${domain}/inputs.js";\nexport * from "./${domain}/entities.js";\n// [exports]`,
);

writeFileSync(indexPath, index);

console.log(`
✓ src/${domain}/inputs.ts
✓ src/${domain}/entities.ts
✓ src/${domain}/index.ts
✓ src/index.ts patched

Next: fill in schemas in inputs.ts and entities.ts
`);
