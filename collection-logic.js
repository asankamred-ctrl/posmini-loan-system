import { db } from './firebase-config.js';
import { collection, query, where, getDocs, doc, updateDoc, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.x/firebase-firestore.js";

let currentLoanId = null;
let currentBalance = 0;
let totalPaid = 0;

// NIC අංකය මගින් ණය තොරතුරු සෙවීම
window.searchLoan = async function() {
    const nic = document.getElementById('searchNic').value.trim();
    if (!nic) {
        alert("කරුණාකර NIC අංකය ඇතුලත් කරන්න.");
        return;
    }

    try {
        const q = query(collection(db, "loans"), where("nic", "==", nic), where("status", "==", "approved"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            alert("මෙම NIC අංකයට අදාළ අනුමත කළ ණය මුදලක් පද්ධතියේ නොමැත.");
            document.getElementById('loanDetailsCard').classList.add('hidden');
            return;
        }

        querySnapshot.forEach((documentSnapshot) => {
            const data = documentSnapshot.data();
            currentLoanId = documentSnapshot.id;
            
            // පරණ දත්ත වල balance නැත්නම් totalPayable එක balance ලෙස ගනී
            currentBalance = data.balance !== undefined ? data.balance : data.totalPayable;
            totalPaid = data.paidAmount !== undefined ? data.paidAmount : 0;

            // UI එකට දත්ත ඇතුලත් කිරීම
            document.getElementById('displayName').innerText = data.customerName;
            document.getElementById('displayEmi').innerText = "Rs. " + data.monthlyInstallment.toLocaleString();
            document.getElementById('displayTotal').innerText = "Rs. " + data.totalPayable.toLocaleString();
            document.getElementById('displayBalance').innerText = "Rs. " + currentBalance.toLocaleString();
            
            // Default වශයෙන් ගෙවන මුදලට මාසික වාරිකයම දමා තැබීම
            document.getElementById('payAmount').value = data.monthlyInstallment;

            document.getElementById('loanDetailsCard').classList.remove('hidden');
        });

    } catch (error) {
        console.error("Error searching loan:", error);
        alert("දත්ත සෙවීමේදී දෝෂයක් ඇතිවිය.");
    }
}

// ණය මුදල ගෙවීම සහ Database එක Update කිරීම
window.makePayment = async function() {
    const payAmount = parseFloat(document.getElementById('payAmount').value);

    if (isNaN(payAmount) || payAmount <= 0) {
        alert("කරුණාකර නිවැරදි මුදලක් ඇතුලත් කරන්න.");
        return;
    }

    if (payAmount > currentBalance) {
        alert("ගෙවන මුදල ඉතිරි ණය මුදලට වඩා වැඩියි. කරුණාකර නිවැරදි මුදල ඇතුලත් කරන්න.");
        return;
    }

    if (confirm(`Rs. ${payAmount.toLocaleString()} ක මුදලක් ගෙවීම තහවුරු කරනවාද?`)) {
        try {
            const newBalance = currentBalance - payAmount;
            const newTotalPaid = totalPaid + payAmount;
            const loanRef = doc(db, "loans", currentLoanId);

            // 1. Loans Collection එකේ Balance එක අඩු කිරීම
            await updateDoc(loanRef, {
                balance: newBalance,
                paidAmount: newTotalPaid,
                lastPaymentDate: serverTimestamp(),
                // ණය සම්පුර්ණයෙන් ගෙවා නිම කලා නම් status එක වෙනස් කිරීම
                status: newBalance === 0 ? "completed" : "approved" 
            });

            // 2. අනාගතයේ රිපෝට් හදන්න ලේසි වෙන්න වෙනම Payments Collection එකකටත් විස්තරේ යැවීම (Optional but Recommended)
            await addDoc(collection(db, "payments"), {
                loanId: currentLoanId,
                amount: payAmount,
                date: serverTimestamp(),
                collectedBy: "Pos Mini IT Solutions Admin"
            });

            alert(`ගෙවීම සාර්ථකයි! \nනව ඉතිරි ණය මුදල: Rs. ${newBalance.toLocaleString()}`);
            
            // Card එක නැවත සැඟවීම හා Form එක Clear කිරීම
            document.getElementById('loanDetailsCard').classList.add('hidden');
            document.getElementById('searchNic').value = '';

        } catch (error) {
            console.error("Error updating payment:", error);
            alert("ගෙවීම යාවත්කාලීන කිරීමේදී දෝෂයක් සිදුවිය.");
        }
    }
}