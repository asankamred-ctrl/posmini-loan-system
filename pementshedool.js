import { db } from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.x/firebase-firestore.js";
import { calculateLoan } from './calculation.js';

window.handleLoanSubmission = async function() {
    try {
        // 1. HTML එකෙන් දත්ත ලබා ගැනීම
        const name = document.getElementById('custName').value;
        const nic = document.getElementById('nic').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const rate = parseFloat(document.getElementById('rate').value);
        const months = parseInt(document.getElementById('months').value);

        // 2. දත්ත වල නිවැරදිභාවය පරීක්ෂා කිරීම (Validation)
        if (!name || !nic || isNaN(amount) || isNaN(rate) || isNaN(months)) {
            alert("කරුණාකර සියලුම විස්තර නිවැරදිව ඇතුළත් කරන්න.");
            return;
        }

        // 3. ණය වාරික ගණනය කිරීම (calculation.js එකෙන්)
        const results = calculateLoan(amount, rate, months);
        
        // 4. වාරික ගෙවිය යුතු දින ලැයිස්තුව (Repayment Schedule) සැකසීම
        const schedule = [];
        let currentDate = new Date();
        
        for (let i = 1; i <= months; i++) {
            // මාසයෙන් මාසයට දිනය ඉදිරියට ගෙන යාම
            currentDate.setMonth(currentDate.getMonth() + 1);
            schedule.push({
                installmentNo: i,
                dueDate: currentDate.toISOString().split('T')[0], // YYYY-MM-DD ආකෘතියට
                amount: results.monthlyInstallment,
                status: "pending"
            });
        }

       // pementshedool.js ගොනුවේ 5 වන පියවර (loanData object) මේ ආකාරයට වෙනස් කරන්න:

const loanData = {
    customerName: name,
    nic: nic,
    principalAmount: amount,
    interestRate: rate,
    duration: months,
    totalPayable: results.totalPayable,
    monthlyInstallment: results.monthlyInstallment,
    balance: results.totalPayable, // අලුතින් එකතු කළ කොටස
    paidAmount: 0,                 // අලුතින් එකතු කළ කොටස
    repaymentSchedule: schedule,
    status: "pending", 
    createdAt: serverTimestamp(),
    createdBy: "Pos Mini IT Solutions"
        };

        // 6. දත්ත සමුදායට (Firestore) ඇතුළත් කිරීම
        await saveLoanToDb(loanData);

    } catch (error) {
        console.error("Error in handleLoanSubmission:", error);
        alert("දත්ත ඇතුළත් කිරීමේදී දෝෂයක් සිදු විය. කරුණාකර නැවත උත්සාහ කරන්න.");
    }
}

// දත්ත Firestore එකට Save කරන Function එක
async function saveLoanToDb(loanData) {
    try {
        const docRef = await addDoc(collection(db, "loans"), loanData);
        alert(`සාර්ථකයි! \nණය අයදුම්පත ඇතුළත් කළා. \nවාරිකය: රු. ${loanData.monthlyInstallment}`);
        
        // Form එක clear කිරීම (අවශ්‍ය නම්)
        document.getElementById('custName').value = "";
        document.getElementById('nic').value = "";
        document.getElementById('amount').value = "";
        document.getElementById('rate').value = "";
        document.getElementById('months').value = "";
        
    } catch (e) {
        console.error("Error adding document: ", e);
        throw e;
    }
}