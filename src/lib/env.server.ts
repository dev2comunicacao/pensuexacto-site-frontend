import 'server-only';

import { z } from 'zod';

const schema = z.object({ API_URL: z.url() });

export const serverEnv = schema.parse({ API_URL: process.env.API_URL });
