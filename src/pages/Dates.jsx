import { useEffect, useState } from "react";
import api from "../api/axios";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles.css";

export default function Dates() {
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  const { state } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!state?.doctor) {
      navigate("/");
      return;
    }

    api
      .get(`/slots/available-dates/${state.doctor.id}`)
      .then((res) => setDates(res.data.available_dates));
  }, []);

  const getLabel = (date) => {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000)
      .toISOString()
      .split("T")[0];

    if (date === today) return "Today";
    if (date === tomorrow) return "Tomorrow";
    return new Date(date).toDateString().slice(0, 10);
  };

  return (
    <div className="container page">
      <h1 className="title">Select Date</h1>

      {/* Horizontal scroll date picker */}
      <div className="date-scroll">

        {dates.map((date) => (
          <div
            key={date}
            className={`date-card ${
              selectedDate === date ? "selected" : ""
            }`}
            onClick={() => setSelectedDate(date)}
          >
            <p className="date-label">{getLabel(date)}</p>
            <p className="date-value">
              {new Date(date).getDate()}
            </p>
          </div>
        ))}

      </div>

      {/* Continue Button */}
      <button
        className="button"
        disabled={!selectedDate}
        onClick={() =>
          navigate("/slots", {
            state: { doctor: state.doctor, date: selectedDate },
          })
        }
      >
        Continue
      </button>
    </div>
  );
}