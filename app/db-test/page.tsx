"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function DBTestPage() {
  const [status, setStatus] = useState("Checking...");
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    async function testDB() {
      try {
        const snapshot = await getDocs(collection(db, "users"));
        setCount(snapshot.size);
        setStatus("Connected");
      } catch (err) {
        console.error(err);
        setStatus("Error connecting");
      }
    }

    testDB();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>Firestore Test</h1>
      <p>Status: {status}</p>
      <p>Users count: {count ?? "N/A"}</p>
    </div>
  );
}
