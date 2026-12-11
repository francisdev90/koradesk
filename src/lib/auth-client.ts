"use client";

import { createAuthClient } from "better-auth/react";
import type { createAuth } from "./auth";

export const authClient = createAuthClient<ReturnType<typeof createAuth>>();
