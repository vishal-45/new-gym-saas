const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSettings() {
    try {
        console.log('--- Checking Global Settings ---');
        const settings = await prisma.globalSettings.findUnique({
            where: { id: "1" }
        });

        if (!settings) {
            console.log('No global settings found. This is normal if they haven\'t been created yet.');
        } else {
            console.log('Current Settings:');
            console.log(JSON.stringify(settings, null, 2));
        }

        console.log('\n--- Simulation: Updating Platform Name ---');
        const updated = await prisma.globalSettings.upsert({
            where: { id: "1" },
            update: { platformName: 'GymFlow VERIFIED' },
            create: { id: "1", platformName: 'GymFlow VERIFIED' }
        });
        console.log('Update Successful. New Platform Name:', updated.platformName);

        // Revert back for safety or leave as is if the user wants to see it
        // await prisma.globalSettings.update({ where: { id: "1" }, data: { platformName: settings?.platformName || 'GymFlow Pro' } });

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

checkSettings();
