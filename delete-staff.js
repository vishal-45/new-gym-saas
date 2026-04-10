const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function deleteStaff() {
    try {
        const result = await prisma.staff.deleteMany({
            where: { email: 'murfrndhackerone@gmail.com' }
        });
        console.log(`✅ Deleted ${result.count} staff member(s) with email: murfrndhackerone@gmail.com`);
    } catch (error) {
        console.error('❌ Error deleting staff:', error);
    } finally {
        await prisma.$disconnect();
    }
}

deleteStaff();
