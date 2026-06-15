import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Homepage from "./page/Homepage";
import Registerpage from "./page/Registerpage";
import Loginpage from "./page/Loginpage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/home" element={<Homepage />} />
        <Route path="/register" element={<Registerpage/>} />
        <Route path="/login" element={<Loginpage />} />
      </Routes>
      </Router>
  );
}

export default App;