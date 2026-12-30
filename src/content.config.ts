import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

// Extra frontmatter on top of Starlight's (from the Nota manual this site started from):
//   since    — the version the feature first shipped in (Nota versions before XONE Studio 0.1.0)
//   updated  — the version this page was last checked against the code
//   sources  — paths in the app repo (Xone-Studio-Desktop) the page is written from; the docs
//              skill finds pages to update by them
//   status   — todo (stub) | draft | done
export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        since: z.string().optional(),
        updated: z.string().optional(),
        sources: z.array(z.string()).default([]),
        status: z.enum(['todo', 'draft', 'done']).default('done'),
      }),
    }),
  }),
};
