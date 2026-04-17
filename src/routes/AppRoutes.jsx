import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Otp from "../pages/Otp";
import Home from "../pages/Home";
import Doctors from "../pages/Doctors";
import Dates from "../pages/Dates";
import Slots from "../pages/Slots";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/otp" element={<Otp />} />
        <Route path="/home" element={<Home />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/dates" element={<Dates />} />
        <Route path="/slots" element={<Slots />} />
      </Routes>
    </BrowserRouter>
  );
}