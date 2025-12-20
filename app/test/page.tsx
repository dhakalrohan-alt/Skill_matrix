"use client";

import { useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function FirestoreTestPage() {
  useEffect(() => {
    async function testFirestore() {
      try {
        await getDocs(collection(db, "test"));
        console.log("✅ Firestore connected successfully");
      } catch (error) {
        console.error("❌ Firestore connection error:", error);
      }
    }

    testFirestore();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Firestore Test</h1>
      <p>Open browser console to see connection status.</p>
    </div>
  );
}
