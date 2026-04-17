import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import "../styles.css";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/doctors/").then((res) => {
      setDoctors(res.data.doctors);
    });
  }, []);

  return (
    <div className="container page">
      <h1 className="title">Select Doctor</h1>

      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 16 }}>
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className="card doctor-card"
            onClick={() => navigate("/dates", { state: { doctor: doc } })}
          >
            {/* Image + Info */}
            <div className="row">

              {/* Doctor Image (static fallback) */}
              <img
                src="https://cdn-icons-png.flaticon.com/512/3774/3774299.png"
                alt="doctor"
                className="doctor-img"
              />

              {/* Info */}
              <div style={{ flex: 1 }}>
                <h3 className="doctor-name">{doc.name}</h3>
                <p className="doctor-spec">{doc.specialization}</p>

                {/* Rating (static for now) */}
                <p className="doctor-rating">⭐ 4.5 • 120 reviews</p>
              </div>

              {/* Availability */}
              <div
                className={`status ${
                  doc.is_active ? "active" : "inactive"
                }`}
              >
                {doc.is_active ? "Available" : "Offline"}
              </div>
            </div>

            {/* Divider */}
            <div className="divider" />

            {/* Bottom section */}
            <div className="row" style={{ justifyContent: "space-between" }}>
              <p className="consult-text">Consultation Fee</p>
              <p className="consult-price">₹500</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}