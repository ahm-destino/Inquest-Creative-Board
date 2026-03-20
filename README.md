# Marketing Copy Board

A shared team web app where a marketing team writes copy, pairs it with images, and team members access it via a shared URL to create flyers and shoot marketing videos.

## Setup Instructions

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Firestore** (production mode)
3. Enable **Firebase Storage**
4. Enable **Firebase Hosting**
5. Copy your Firebase config into `src/firebase.ts` (replace the placeholder values)
6. Run `npm install`
7. Run `npm run build`
8. Run `firebase deploy`
9. Share the hosting URL with your team!
