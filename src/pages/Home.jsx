import "../styles.css";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  // 🔹 Static Data (replace with API later)
  const upcomingVisits = [
    {
      id: 1,
      doctor: "Dr. Poojitha",
      specialization: "General",
      date: "Today",
      time: "10:30 AM",
    },
  ];

  const historyVisits = [
    {
      id: 2,
      doctor: "Dr. Ramesh",
      specialization: "Cardiologist",
      date: "12 Apr",
      time: "5:00 PM",
    },
    {
      id: 3,
      doctor: "Dr. Kavya",
      specialization: "Dermatologist",
      date: "05 Apr",
      time: "11:15 AM",
    },
  ];

  return (
    <div className="container page">

      {/* Header */}
      <h1 className="title">Welcome to DocBook</h1>
      <p className="subtitle">Your health, our priority</p>

      {/* Book Appointment */}
      <div
        className="card card-hover"
        style={{ marginTop: 20, cursor: "pointer" }}
        onClick={() => navigate("/doctors")}
      >
        <div className="row">
          <div className="icon-circle">📅</div>

          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>Book Appointment</h3>
            <p style={{ margin: 0, color: "#777" }}>
              Schedule a visit with doctors
            </p>
          </div>

          <div style={{ fontSize: 18, color: "#999" }}>›</div>
        </div>
      </div>

      {/* 🔥 Upcoming Visits */}
      <h3 style={{ marginTop: 24 }}>Upcoming Visits</h3>

      {upcomingVisits.length === 0 ? (
        <p className="subtitle">No upcoming visits</p>
      ) : (
        upcomingVisits.map((visit) => (
          <div key={visit.id} className="card visit-card">
            <div className="row">
              <div className="icon-circle">🩺</div>

              <div style={{ flex: 1 }}>
                <h4 style={{ margin: 0 }}>{visit.doctor}</h4>
                <p style={{ margin: 0, color: "#777", fontSize: 13 }}>
                  {visit.specialization}
                </p>
                <p style={{ margin: 0, fontSize: 13 }}>
                  {visit.date} • {visit.time}
                </p>
              </div>

              <span className="badge">Upcoming</span>
            </div>
          </div>
        ))
      )}

      {/* 📜 History */}
      <h3 style={{ marginTop: 24 }}>History</h3>

      {historyVisits.length === 0 ? (
        <p className="subtitle">No past visits</p>
      ) : (
        historyVisits.map((visit) => (
          <div key={visit.id} className="card visit-card history">
            <div className="row">
              <div className="icon-circle" style={{ background: "#999" }}>
                🕘
              </div>

              <div style={{ flex: 1 }}>
                <h4 style={{ margin: 0 }}>{visit.doctor}</h4>
                <p style={{ margin: 0, color: "#777", fontSize: 13 }}>
                  {visit.specialization}
                </p>
                <p style={{ margin: 0, fontSize: 13 }}>
                  {visit.date} • {visit.time}
                </p>
              </div>

              <span className="badge grey">Completed</span>
            </div>
          </div>
        ))
      )}

    </div>
  );
}