import { useEffect, useState } from "react";
import api from "../api/axios";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles.css";

export default function Slots() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [lockTime, setLockTime] = useState(300);
  const [visibleCount, setVisibleCount] = useState(6);
  const [success, setSuccess] = useState(false);
  const [showEvening, setShowEvening] = useState(false);

  const { state } = useLocation();
  const navigate = useNavigate();

  // ✅ SAFE DATE CHECK (NO TIMEZONE BUG)
  const today = new Date();
  const selectedDate = new Date(state?.date);

  const isToday =
    today.getFullYear() === selectedDate.getFullYear() &&
    today.getMonth() === selectedDate.getMonth() &&
    today.getDate() === selectedDate.getDate();

  useEffect(() => {
    if (!state?.doctor || !state?.date) {
      navigate("/");
      return;
    }

    api
      .get(`/slots/available-slots/${state.doctor.id}/${state.date}`)
      .then((res) => {
        console.log("API SLOTS:", res.data.available_slots); // 🔍 debug
        const filtered = filterFutureSlots(res.data.available_slots);
        setSlots(filtered);
      });
  }, []);

  // 🔹 TIMER
  useEffect(() => {
    if (!showForm) return;

    const timer = setInterval(() => {
      setLockTime((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          resetSelection();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [showForm]);

  const resetSelection = () => {
    setSelectedSlot(null);
    setShowForm(false);
    setLockTime(300);
  };

  // ✅ FILTER ONLY FOR TODAY
  const filterFutureSlots = (slots) => {
    if (!isToday) return slots;

    const now = new Date();

    return slots.filter((slot) => {
      const [h, m] = slot.start_time.split(":");
      const slotTime = new Date();
      slotTime.setHours(h, m, 0, 0);

      return slotTime > now;
    });
  };

  // 🔹 FORMAT TIME
  const formatTime = (time) => {
    const [h, m] = time.split(":");
    const d = new Date();
    d.setHours(h, m);

    return d.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatTimer = () => {
    const m = Math.floor(lockTime / 60);
    const s = lockTime % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // 🔹 GROUP SLOTS
  const groupSlots = () => {
    const am = [];
    const pm = [];

    slots.forEach((slot) => {
      const hour = parseInt(slot.start_time.split(":")[0]);
      if (hour < 12) am.push(slot);
      else pm.push(slot);
    });

    console.log("AM:", am);
    console.log("PM:", pm);

    return { am, pm };
  };

  const { am, pm } = groupSlots();

  // 🔥 FINAL VISIBILITY LOGIC
  let visibleMorning = [];
  let visibleEvening = [];
  let showMorning = true;
  let collapseEvening = false;

  const currentHour = new Date().getHours();

  if (isToday) {
    if (currentHour < 12) {
      // 🟢 Today Morning
      visibleMorning = am;
      visibleEvening = pm;
      collapseEvening = true;
    } else {
      // 🌆 Today Evening
      visibleMorning = [];
      visibleEvening = pm;
      showMorning = false;
      collapseEvening = false;
    }
  } else {
    // 📅 Tomorrow
    visibleMorning = am;
    visibleEvening = pm;
    collapseEvening = false;
  }

  // 🔹 SLOT CLICK
  const reserveSlot = async (slot) => {
    if (selectedSlot || slot.status !== "AVAILABLE") return;

    try {
      setLoading(true);

      await api.post("/slots/reserve", {
        slot_id: slot.id,
        user_id: 1,
      });

      setSelectedSlot(slot);
      setShowForm(true);
    } catch (err) {
      alert(err.response?.data?.message || "Slot already taken");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 CONFIRM BOOKING
  const confirmBooking = async () => {
    try {
      setLoading(true);

      await api.post("/slots/confirm", {
        slot_id: selectedSlot.id,
        user_id: 1,
        patient_name: document.getElementById("name").value,
        age: document.getElementById("age").value,
        problem: document.getElementById("problem").value,
      });

      setSuccess(true);

      setTimeout(() => navigate("/home"), 1500);
    } catch (err) {
      alert(err.response?.data?.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 SLOT STYLE
  const getSlotClass = (slot) => {
    if (slot.status === "BOOKED") return "slot booked";
    if (slot.status === "RESERVED") return "slot reserved";

    if (selectedSlot && selectedSlot.id !== slot.id)
      return "slot unavailable";

    if (selectedSlot?.id === slot.id) return "slot selected";

    return "slot available";
  };

  const getSlotLabel = (slot) => {
    if (slot.status === "BOOKED") return "Booked";
    if (slot.status === "RESERVED") return "Reserved";
    return formatTime(slot.start_time);
  };

  return (
    <div className="container page">
      <h1 className="title">Select Slot</h1>

      {/* 🔹 MORNING */}
      {showMorning && visibleMorning.length > 0 && (
        <>
          <h3>Morning</h3>
          <div className="grid">
            {visibleMorning.slice(0, visibleCount).map((slot) => (
              <div
                key={slot.id}
                className={getSlotClass(slot)}
                onClick={() => reserveSlot(slot)}
              >
                {getSlotLabel(slot)}
              </div>
            ))}
          </div>
        </>
      )}

      {/* 🔹 EVENING */}
      {visibleEvening.length > 0 && (
        <>
          <h3 style={{ marginTop: 20 }}>
            Evening{" "}
            {collapseEvening && (
              <span
                style={{ color: "#ff4d4f", cursor: "pointer", fontSize: 14 }}
                onClick={() => setShowEvening((prev) => !prev)}
              >
                {showEvening ? "Hide" : "View"}
              </span>
            )}
          </h3>

          {(!collapseEvening || showEvening) && (
            <div className="grid">
              {visibleEvening.slice(0, visibleCount).map((slot) => (
                <div
                  key={slot.id}
                  className={getSlotClass(slot)}
                  onClick={() => reserveSlot(slot)}
                >
                  {getSlotLabel(slot)}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* 🔹 MODAL */}
      {showForm && selectedSlot && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Complete Booking</h3>

            <p className="timer">Slot locked for {formatTimer()}</p>

            <p className="selected-slot">
              {formatTime(selectedSlot.start_time)}
            </p>

            <input id="name" className="input" placeholder="Patient Name" />
            <input id="age" className="input" placeholder="Age" />
            <input id="problem" className="input" placeholder="Problem" />

            <button className="button" onClick={confirmBooking}>
              Confirm Booking
            </button>

            <button className="cancel-btn" onClick={resetSelection}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="success-card">
          <h3>✅ Booking Confirmed</h3>
        </div>
      )}

      {loading && <p style={{ textAlign: "center" }}>Processing...</p>}
    </div>
  );
}