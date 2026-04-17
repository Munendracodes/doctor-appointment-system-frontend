import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import "../styles.css";

export default function Login() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(state?.error || "");

  const sendOtp = async () => {
    if (!/^[0-9]{10}$/.test(phone)) {
      setError("Enter valid 10-digit phone number");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/send-otp", null, {
        params: { phone },
      });

      if (res.data.status === 200) {
        setTimeout(() => {
          navigate("/otp", { state: { phone } });
        }, 150);
      } else {
        setError(res.data.message);
      }

    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || "Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page">

      <h1 className="title">DocBook</h1>
      <p className="subtitle">Book appointments with top doctors</p>

      <div className="card" style={{ marginTop: 30 }}>

        <label style={{ fontSize: 14, color: "#555" }}>
          Phone Number
        </label>

        <input
          className="input"
          placeholder="Enter 10-digit phone number"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError("");
          }}
          maxLength={10}
        />

        {/* Error */}
        {error && (
          <p style={{ color: "#ff4d4f", fontSize: 13, marginTop: 6 }}>
            {error}
          </p>
        )}

        <button
          className="button"
          disabled={phone.length < 10 || loading}
          onClick={sendOtp}
        >
          {loading ? "Sending OTP..." : "Continue"}
        </button>

      </div>
    </div>
  );
}