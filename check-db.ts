import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    const gyms = await prisma.gym.findMany()
    console.log('Gyms in DB:', gyms)

    const staff = await prisma.staff.findMany()
    console.log('Staff in DB:', staff)
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
