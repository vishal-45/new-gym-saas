import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    const email = 'murfrndhackerone@gmail.com'
    const user = await prisma.staff.findUnique({
        where: { email },
        include: { gym: true }
    })

    if (user) {
        console.log('USER_FOUND')
        console.log(JSON.stringify(user, null, 2))
    } else {
        console.log('USER_NOT_FOUND')
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect())
