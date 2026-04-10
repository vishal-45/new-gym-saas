import prisma from "./src/lib/prisma";

async function main() {
    console.log("Keys on Prisma client:", Object.keys(prisma));
    // @ts-ignore
    console.log("SupportTicket model:", prisma.supportTicket);
}

main().catch(console.error);
