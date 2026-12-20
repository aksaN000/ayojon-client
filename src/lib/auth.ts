import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient, ObjectId } from "mongodb";
import { DEMO_ACCOUNTS } from "./auth-errors";

const cache = globalThis as typeof globalThis & { ayojonAuthMongo?: MongoClient };
const client = (cache.ayojonAuthMongo ??= new MongoClient(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017", { maxPoolSize: 5, maxIdleTimeMS: 30_000 }));
const db = client.db(process.env.DB_NAME ?? "ayojon");
const siteUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const DEMO_EMAILS: string[] = Object.values(DEMO_ACCOUNTS).map((account) => account.email);

export function connectAuthDb() {
  return client.connect();
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  session: {
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      accountType: { type: "string", required: false, input: true },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = String((ctx.body as { password?: unknown } | undefined)?.password ?? "");
      if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        throw new APIError("BAD_REQUEST", { message: "Password must be at least 6 characters with an uppercase and a lowercase letter" });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          const wantsOwner = context?.path === "/sign-up/email" && user.accountType === "owner";
          return { data: { ...user, role: wantsOwner ? "owner" : "customer", accountType: undefined } };
        },
      },
      update: {
        before: async (user) => {
          const { accountType, role, ...rest } = user;
          return { data: rest };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = ObjectId.isValid(session.userId)
            ? await db.collection("user").findOne({ _id: new ObjectId(session.userId) }, { projection: { disabled: 1, email: 1 } })
            : null;
          if (user?.disabled) {
            throw new APIError("FORBIDDEN", { message: "Your account has been suspended. Contact support for help." });
          }
          if (DEMO_EMAILS.includes(String(user?.email ?? "").toLowerCase())) {
            const mode = await db.collection<{ _id: string; mode: string }>("meta").findOne({ _id: "site-mode" });
            if (mode?.mode === "live") throw new APIError("FORBIDDEN", { message: "Demo accounts are closed now that Ayojon is live. Create your own account to continue." });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: siteUrl,
        audience: siteUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          name: user.name,
          email: user.email,
          image: user.image ?? null,
          role: (user as { role?: string }).role ?? "customer",
        }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
