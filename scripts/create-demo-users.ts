import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth";
import { DEMO_ACCOUNTS } from "../src/lib/auth-errors";

const ACCOUNTS = [
  { ...DEMO_ACCOUNTS.customer, name: "Nusrat Jahan", role: "customer", phone: "01711000001", address: "House 12, Road 4, Dhanmondi, Dhaka" },
  { ...DEMO_ACCOUNTS.owner, name: "Farhan Kabir", role: "owner", phone: "01811000002", address: "Kabir Decorators, Section 10, Mirpur, Dhaka" },
  {
    email: process.env.ADMIN_EMAIL ?? "admin@ayojon.app",
    password: process.env.ADMIN_PASSWORD ?? "",
    name: "Ayojon Admin",
    role: "admin",
    phone: null,
    address: "Dhaka",
  },
];

async function main() {
  const client = new MongoClient(process.env.MONGODB_URI!);
  await client.connect();
  const users = client.db(process.env.DB_NAME ?? "ayojon").collection("user");

  for (const account of ACCOUNTS) {
    if (!account.password) {
      console.log(`skipped ${account.email}: no password set`);
      continue;
    }
    try {
      await auth.api.signUpEmail({ body: { name: account.name, email: account.email, password: account.password } });
      console.log(`created ${account.email}`);
    } catch (error) {
      console.log(`exists ${account.email}: ${(error as Error).message}`);
    }
    await users.updateOne(
      { email: account.email },
      {
        $set: {
          role: account.role,
          phone: account.phone,
          address: account.address,
          ...(account.role === "owner"
            ? { ownerVerification: { status: "verified", documentUrl: null, note: "Verified during setup" } }
            : {}),
        },
      },
    );
  }
  await client.close();
  process.exit(0);
}

main();
