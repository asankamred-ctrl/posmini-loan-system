import { db } from './firebase-config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.x/firebase-firestore.js";

async function loadDashboardData() {
    try {
        // Loans collection එකෙන් සියලුම දත්ත ලබා ගැනීම
        const loansSnapshot = await getDocs(collection(db, "loans"));
        
        let totalLoansCount = 0;
        let pendingCount = 0;
        let totalCollectedAmount = 0;
        let totalBalanceAmount = 0;
        
        const allLoans = [];

        loansSnapshot.forEach((doc) => {
            const data = doc.data();
            totalLoansCount++;
            
            // 1. Pending ගණන සෙවීම
            if (data.status === 'pending') {
                pendingCount++;
            }
            
            // 2. එකතු කළ මුළු මුදල ගණනය කිරීම (paidAmount)
            if (data.paidAmount) {
                totalCollectedAmount += data.paidAmount;
            }
            
            // 3. අය වීමට ඇති ඉතිරි මුදල (Balance) ගණනය කිරීම (අනුමත වූ ණය සඳහා පමණි)
            if (data.status === 'approved' || data.status === 'completed') {
                if (data.balance !== undefined) {
                    totalBalanceAmount += data.balance;
                } else if (data.status === 'approved' && data.totalPayable) {
                    // පරණ දත්ත වල balance නැත්නම් totalPayable එකම එකතු කිරීම
                    totalBalanceAmount += data.totalPayable; 
                }
            }

            // වගුව සඳහා දත්ත Array එකකට එකතු කිරීම
            allLoans.push({ id: doc.id, ...data });
        });

        // 4. HTML Cards වලට සැබෑ දත්ත ඇතුළත් කිරීම
        document.getElementById('dashTotalLoans').innerText = totalLoansCount;
        document.getElementById('dashPendingLoans').innerText = pendingCount;
        document.getElementById('dashTotalCollected').innerText = totalCollectedAmount.toLocaleString(undefined, {minimumFractionDigits: 2});
        document.getElementById('dashTotalBalance').innerText = totalBalanceAmount.toLocaleString(undefined, {minimumFractionDigits: 2});

        // 5. මෑත කාලීන ගනුදෙනු වගුවට දත්ත ඇතුළත් කිරීම
        // අලුත්ම දත්ත මුලින් එන සේ සකස් කිරීම (createdAt අනුව)
        allLoans.sort((a, b) => {
            const dateA = a.createdAt ? a.createdAt.toMillis() : 0;
            const dateB = b.createdAt ? b.createdAt.toMillis() : 0;
            return dateB - dateA; // Descending order
        });

        const tableBody = document.getElementById('recentActivityTable');
        tableBody.innerHTML = ''; // පරණ 'දත්ත පූරණය වෙමින් පවතී' අකුරු මැකීම

        // පළමු වාර්තා 5 පමණක් ගැනීම
        const top5Loans = allLoans.slice(0, 5);
        
        if (top5Loans.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" class="p-4 text-center text-gray-500">දත්ත කිසිවක් පද්ධතියේ නොමැත</td></tr>';
        } else {
            top5Loans.forEach(loan => {
                // තත්ත්වය අනුව වර්ණ වෙනස් කිරීම
                let statusBadge = '';
                if (loan.status === 'pending') {
                    statusBadge = '<span class="px-2 py-1 text-xs font-semibold rounded-full text-yellow-700 bg-yellow-100">PENDING</span>';
                } else if (loan.status === 'approved') {
                    statusBadge = '<span class="px-2 py-1 text-xs font-semibold rounded-full text-green-700 bg-green-100">APPROVED</span>';
                } else if (loan.status === 'completed') {
                    statusBadge = '<span class="px-2 py-1 text-xs font-semibold rounded-full text-blue-700 bg-blue-100">COMPLETED</span>';
                } else {
                    statusBadge = `<span class="px-2 py-1 text-xs font-semibold rounded-full text-gray-700 bg-gray-100">${loan.status.toUpperCase()}</span>`;
                }
                
                tableBody.innerHTML += `
                    <tr class="border-b hover:bg-gray-50 transition">
                        <td class="p-3">${loan.customerName}</td>
                        <td class="p-3">${loan.nic}</td>
                        <td class="p-3">Rs. ${loan.principalAmount.toLocaleString()}</td>
                        <td class="p-3">${statusBadge}</td>
                    </tr>
                `;
            });
        }

    } catch (error) {
        console.error("Dashboard දත්ත ලබා ගැනීමේදී දෝෂයක්:", error);
        alert("දත්ත ලබා ගැනීමේදී දෝෂයක් සිදුවිය. අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කරන්න.");
    }
}

// පිටුව Load වූ විගසම Function එක ක්‍රියාත්මක කිරීම
window.addEventListener('DOMContentLoaded', loadDashboardData);