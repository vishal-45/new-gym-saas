/**
 * Utility for gym billing calculations
 */

export interface ProRatedBilling {
    suggestedPrice: number;
    daysRemaining: number;
    totalDaysInMonth: number;
    billingCycleEnd: Date;
}

/**
 * Calculates pro-rated billing details for a member joining mid-month.
 * Targets alignment to the 1st of the next month.
 */
export function calculateProRatedBilling(fullPrice: number): ProRatedBilling {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed

    // Last day of the current month
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const totalDaysInMonth = lastDayOfMonth.getDate();

    // Days remaining including today
    const currentDay = now.getDate();
    const daysRemaining = totalDaysInMonth - currentDay + 1;

    // Calculation: (Price / Days in Month) * Days Left
    const pricePerDay = fullPrice / totalDaysInMonth;
    const suggestedPrice = Math.round(pricePerDay * daysRemaining);

    // Billing cycle ends at the very end of the last day
    const billingCycleEnd = new Date(lastDayOfMonth);
    billingCycleEnd.setHours(23, 59, 59, 999);

    return {
        suggestedPrice,
        daysRemaining,
        totalDaysInMonth,
        billingCycleEnd
    };
}
