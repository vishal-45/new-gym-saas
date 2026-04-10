const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const pg = require('pg');

async function main() {
    const fullUrl = "postgres://postgres:Jaimatadi@5@127.0.0.1:5432/gym_saas?sslmode=disable";
    const pool = new pg.Pool({ connectionString: fullUrl });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    const email = 'murfrndhackerone@gmail.com';

    try {
        const staff = await prisma.staff.findUnique({ where: { email }, include: { gym: true } });
        if (staff) {
            console.log('RESULT:STAFF_FOUND');
            console.log(JSON.stringify(staff, null, 2));
        } else {
            const member = await prisma.member.findFirst({ where: { email }, include: { gym: true } });
            if (member) {
                console.log('RESULT:MEMBER_FOUND');
                console.log(JSON.stringify(member, null, 2));
            } else {
                console.log('RESULT:NOT_FOUND');
            }
        }
    } catch (err) {
        console.error(err);
    } finally {
        await prisma.$disconnect();
        await pool.end();
    }
}

main();
