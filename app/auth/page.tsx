"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checkPin = async (enteredPin: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: enteredPin }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("studentId", data.studentId.toString());
        localStorage.setItem("studentName", data.studentName);
        localStorage.setItem("studentPin", enteredPin);
        const isCoach = data.studentName === "Coach";
        localStorage.setItem("isCoach", isCoach ? "true" : "false");
        if (isCoach) {
          localStorage.setItem("coachPin", enteredPin);
        } else {
          localStorage.removeItem("coachPin");
        }
        router.push("/dashboard/videos");
      } else {
        setError("Invalid PIN. Try again.");
        setPin("");
      }
    } catch (err) {
      setError("Something went wrong. Try again.");
      setPin("");
    }
    setLoading(false);
  };

  const handlePinClick = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError("");
      if (newPin.length === 4) {
        checkPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError("");
  };

  const pinDigits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "delete"];

  return (
    <main className="min-h-screen bg-[#171717] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#C65A24]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#A34717]/10 rounded-full blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-10">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-16 h-16 bg-gradient-to-br from-[#C65A24] to-[#A34717] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#C65A24]/25"
          >
            <span className="text-2xl">🏀</span>
          </motion.div>
          <h1 className="text-3xl font-extrabold text-[#E9DFC9]">413 Basketball Academy</h1>
          <p className="text-[#E9DFC9]/70 text-sm mt-2">Enter your 4-digit PIN to access training</p>
        </div>

        <div className="bg-[#E9DFC9]/[0.03] backdrop-blur-xl border border-[#E9DFC9]/[0.08] rounded-2xl p-8 mb-6">
          <div className="flex justify-center gap-4 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <motion.div
                key={i}
                animate={{
                  scale: pin.length > i ? 1 : 0.8,
                  opacity: pin.length > i ? 1 : 0.3,
                }}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  pin.length > i
                    ? "bg-[#C65A24] border-[#C65A24] shadow-lg shadow-[#C65A24]/50"
                    : "border-[#E9DFC9]/20"
                }`}
              />
            ))}
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-sm text-center mb-4 bg-[#C65A24]/10 py-2 rounded-lg"
            >
              {error}
            </motion.p>
          )}

          {loading && (
            <div className="flex justify-center">
              <svg className="animate-spin h-6 w-6 text-[#E07B3C]" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {pinDigits.map((digit, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (digit === "delete") handleDelete();
                else if (digit !== "") handlePinClick(digit);
              }}
              className={`aspect-square rounded-2xl flex items-center justify-center text-2xl font-bold transition-all ${
                digit === ""
                  ? "bg-transparent cursor-default"
                  : digit === "delete"
                  ? "bg-[#E9DFC9]/5 border border-[#E9DFC9]/10 text-[#E9DFC9]/70 hover:bg-[#E9DFC9]/10"
                  : "bg-[#E9DFC9]/[0.03] border border-[#E9DFC9]/[0.08] text-[#E9DFC9] hover:bg-[#E9DFC9]/[0.06]"
              }`}
              disabled={digit === "" || loading}
            >
              {digit === "delete" ? (
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414-6.414A2 2 0 0110.828 5H19a2 2 0 012 2v10a2 2 0 01-2 2h-8.172a2 2 0 01-1.414-.586L3 12z" />
                </svg>
              ) : (
                digit
              )}
            </motion.button>
          ))}
        </div>

        <div className="text-center mt-8">
          <a href="/" className="text-sm text-[#E9DFC9]/55 hover:text-[#E9DFC9]/85 transition-colors">
            ← Back to home
          </a>
        </div>
      </motion.div>
    </main>
  );
}