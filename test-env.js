console.log("CLERK_SECRET_KEY:", process.env.CLERK_SECRET_KEY ? "Present (Starts with " + process.env.CLERK_SECRET_KEY.substring(0, 8) + ")" : "Missing");
console.log("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:", process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? "Present" : "Missing");
console.log("DATABASE_URL Protocol:", process.env.DATABASE_URL ? process.env.DATABASE_URL.split(":")[0] : "Missing");
