import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles.css";

export default function Otp() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [time, setTime] = useState(300);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attemptsLeft, setAttemptsLeft] = useState(null);

  const inputsRef = useRef([]);

  // redirect if no phone
  useEffect(() => {
    if (!state?.phone) navigate("/");
  }, []);

  // timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError("");

    if (value && index < 3) {
      inputsRef.current[index + 1].focus();
    }
  };

  const verifyOtp = async () => {
    const finalOtp = otp.join("");

    if (finalOtp.length < 4) {
      setError("Enter complete OTP");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAttemptsLeft(null);

      const res = await api.post("/auth/validate-otp", null, {
        params: { phone: state.phone, otp: finalOtp },
      });

      const data = res.data;

      if (data.status === 200) {
        localStorage.setItem("token", data.access_token);

        setTimeout(() => {
          navigate("/home");
        }, 150);
      } else {
        setError(data.message);
      }

    } catch (err) {
      const data = err.response?.data;

      if (data) {
        setError(data.message);

        if (data.attempts_left !== undefined) {
          setAttemptsLeft(data.attempts_left);
        }

        // 🔥 Max attempts → redirect to login
        if (data.status === 429) {
          setTimeout(() => {
            navigate("/", {
              state: { error: data.message },
            });
          }, 1500);
        }

      } else {
        setError("Server error. Try again.");
      }

    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (time > 0) return;

    try {
      setError("");

      const res = await api.post("/auth/send-otp", null, {
        params: { phone: state.phone },
      });

      const data = res.data;

      if (data.status === 200) {
        setTime(300);
        setOtp(["", "", "", ""]);
        setAttemptsLeft(null);
      } else {
        setError(data.message);
      }

    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || "Failed to resend OTP");
    }
  };

  const formatTime = () => {
    const m = Math.floor(time / 60);
    const s = time % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="container page">

      <h1 className="title">Verify OTP</h1>
      <p className="subtitle">Sent to {state?.phone}</p>

      <div className="card" style={{ marginTop: 30 }}>

        {/* OTP Inputs */}
        <div style={{ display: "flex", gap: 10 }}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              maxLength={1}
              className="input"
              style={{ textAlign: "center", fontSize: 20 }}
            />
          ))}
        </div>

        {/* Error */}
        {error && (
          <p style={{ color: "#ff4d4f", fontSize: 13, marginTop: 8 }}>
            {error}
          </p>
        )}

        {/* Attempts */}
        {attemptsLeft !== null && (
          <p style={{ fontSize: 12, color: "#777" }}>
            Attempts left: {attemptsLeft}
          </p>
        )}

        {/* Timer */}
        <p className="subtitle" style={{ marginTop: 10 }}>
          {time > 0 ? `Expires in ${formatTime()}` : "OTP expired"}
        </p>

        {/* Resend */}
        <p
          className="subtitle"
          style={{
            color: time > 0 ? "#aaa" : "#ff4d4f",
            cursor: time > 0 ? "not-allowed" : "pointer",
          }}
          onClick={resendOtp}
        >
          Resend OTP
        </p>

        {/* Button */}
        <button
          className="button"
          onClick={verifyOtp}
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify"}
        </button>

      </div>
    </div>
  );
}