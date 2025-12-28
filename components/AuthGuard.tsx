"use client";

import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";

export default function AuthGuard({
  children,
  role,
}: {
  children: React.ReactNode;
  role: "lead" | "employee";
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/");
        return;
      }

      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (!userDoc.exists()) {
        router.replace("/");
        return;
      }

      if (userDoc.data().role !== role) {
        router.replace("/");
        return;
      }

      setLoading(false);
    });

    return () => unsub();
  }, [router, role]);

  if (loading) {
    return <div style={{ padding: "40px" }}>Loading...</div>;
  }

  return <>{children}</>;
}
