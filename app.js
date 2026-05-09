import { db } from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.x/firebase-firestore.js";

// බටන් එකට සම්බන්ධ වීමට window. පාවිච්චි කරන්න
window.handleLoanSubmission = async function() {
    try {
        const name = document.getElementById('custName').value;
        const nic = document.getElementById('nic').value;
        const amount = parseFloat(document.getElementById('amount').value);
        const rate = parseFloat(document.getElementById('rate').value);
        const months = parseInt(document.getElementById('months').value);

        if(!name || isNaN(amount) || isNaN(rate) || isNaN(months)) {
            alert("කරුණාකර සියලුම විස්තර නිවැරදිව ඇතුළත් කරන්න.");
            return;
        }

        // calculation.js හි ඇති function එක කැඳවීම
        const results = calculateLoan(amount, rate, months);
        
        const loanData = {
            customerName: name,
            nic: nic,
            principalAmount: amount,
            interestRate: rate,
            duration: months,
            totalPayable: results.totalPayable,
            monthlyInstallment: results.monthlyInstallment,
            status: "pending",
            createdAt: serverTimestamp(),
            company: "Pos Mini IT Solutions"
        };

        await saveLoanToDb(loanData);
        
    } catch (error) {
        console.error("Error:", error);
        alert("දෝෂයක් සිදුවුණා. Console එක පරීක්ෂා කරන්න.");
    }
}

async function saveLoanToDb(loanData) {
    try {
        const docRef = await addDoc(collection(db, "loans"), loanData);
        alert("සාර්ථකයි! මාසික වාරිකය: රු. " + loanData.monthlyInstallment);
        console.log("ID: ", docRef.id);
    } catch (e) {
        alert("Firebase දෝෂයක්: " + e.message);
    }
}