const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        const gyms = await prisma.gym.findMany()
        console.log('Gyms in DB:', gyms.map(g => ({ id: g.id, name: g.name })))

        const staff = await prisma.staff.findMany()
        console.log('Staff in DB:', staff.map(s => ({ id: s.id, email: s.email, gymId: s.gymId })))
    } catch (err) {
        console.error('Error querying DB:', err)
    } finally {
        await prisma.$disconnect()
    }
}

main()
