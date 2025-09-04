// src/App.js
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import WeatherDashboard from "./components/pages/WeatherDashboard";


const App = () => {
  return (
    <Router>
      <Routes>
      
       
        <Route path="/weather" element={<WeatherDashboard />} />
         {/* <Route path="/course" element={<CoursePage />} /> */}
      </Routes>
    </Router>
  );
};

export default App;
