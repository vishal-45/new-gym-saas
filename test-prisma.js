import prisma from './src/lib/prisma.js';

async function test() {
    try {
        console.log('DietPlan model:', prisma.dietPlan);
        const count = await prisma.dietPlan.count();
        console.log('DietPlan count:', count);
    } catch (e) {
        console.error('Error accessing DietPlan:', e.message);
    } finally {
        process.exit(0);
    }
}

test();
