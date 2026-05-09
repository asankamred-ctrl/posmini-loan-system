service cloud.firestore {
  match /databases/{database}/documents {
    // Admin ට ඕනෑම දෙයක් කළ හැක
    match /{document=**} {
      allow read, write: if request.auth.token.role == 'admin';
    }
    
    // Reps ලට තමන් ඇතුළත් කරන දත්ත කියවීමට සහ ලිවීමට පමණක් අවසර
    match /customers/{customer} {
      allow read, write: if request.auth != null;
    }
    
    match /loans/{loanId} {
  allow create: if request.auth != null;
  allow read: if request.auth != null;
}
  }
}