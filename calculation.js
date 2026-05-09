// වාරික ගණනය කිරීමේ Function එක
export function calculateLoan(principal, annualRate, months) {
    const totalInterest = (principal * annualRate * months) / (100 * 12);
    const totalPayable = (principal + totalInterest).toFixed(2);
    const monthlyInstallment = (totalPayable / months).toFixed(2);

    return {
        totalPayable: parseFloat(totalPayable),
        monthlyInstallment: parseFloat(monthlyInstallment)
    };
}

// උදාහරණයක්: 100,000 ක ණය මුදලක්, 24% වාර්ෂික පොලිය, මාස 10 කට
// Result: Total = 120,000 | Monthly = 12,000