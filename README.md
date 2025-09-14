<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# WMS Pro - Warehouse Management System

This repository contains the source code for WMS Pro, a web-based warehouse management system built with React, TypeScript, and Firebase.

## Run Locally

To run this application on your local machine, you'll need Node.js and a Firebase project.

**Prerequisites:**
*   [Node.js](https://nodejs.org/)
*   A [Firebase](https://firebase.google.com/) project

### 1. Install Dependencies
Navigate to the project directory in your terminal and run:
```bash
npm install
```

### 2. Configure Firebase
The application connects to a Firebase backend to store and retrieve data. You need to provide your own Firebase project credentials.

1.  Create a file named `credentials.ts` inside the `firebase/` directory.
2.  Go to your Firebase project console, navigate to **Project settings** > **General**, and copy the `firebaseConfig` object from your web app.
3.  Paste the `firebaseConfig` object into `firebase/credentials.ts` and export it. It should look like this:

    ```typescript
    // firebase/credentials.ts
    export const firebaseConfig = {
      apiKey: "AIza....",
      authDomain: "your-project-id.firebaseapp.com",
      projectId: "your-project-id",
      storageBucket: "your-project-id.appspot.com",
      messagingSenderId: "...",
      appId: "1:..."
    };
    ```

### 3. Run the App
Once the dependencies are installed and Firebase is configured, run the development server:
```bash
npm run dev
```
