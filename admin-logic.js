import { db } from './firebase-config.js';
import { collection, getDocs, updateDoc, doc } from "https://www.gstatic.com/firebasejs/10.x/firebase-firestore.js";

// 1. Firebase එකෙන් දත්ත ගෙනවිත් පෙන්වීම
async function loadLoans() {
    const querySnapshot = await getDocs(collection(db, "loans"));
    const tableBody = document.getElementById('loanTableBody');
    tableBody.innerHTML = ""; 
    let count = 0;

    querySnapshot.forEach((documentSnapshot) => {
        const data = documentSnapshot.data();
        const id = documentSnapshot.id;
        count++;

        const row = `
            <tr>
                <td>${data.customerName}</td>
                <td>Rs. ${data.principalAmount}</td>
                <td>Rs. ${data.monthlyInstallment}</td>
                <td class="status-${data.status}">${data.status.toUpperCase()}</td>
                <td>
                    ${data.status === 'pending' ? 
                    `<button class="btn-approve" onclick="approveLoan('${id}')">Approve</button>` : 
                    'N/A'}
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
    document.getElementById('totalLoans').innerText = count;
}

// 2. ණය අනුමත කිරීමේ Function එක
window.approveLoan = async function(loanId) {
    if(confirm("මෙම ණය මුදල අනුමත කිරීමට ඔබට විශ්වාසද?")) {
        const loanRef = doc(db, "loans", loanId);
        await updateDoc(loanRef, {
            status: "approved"
        });
        alert("ණය මුදල සාර්ථකව අනුමත කළා!");
        loadLoans(); // Table එක Refresh කිරීම
    }
}

// පිටුව Load වන විට දත්ත පෙන්වීම
loadLoans();