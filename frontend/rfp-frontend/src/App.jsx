import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import CreateRfp from "./Pages/CreateRfp";
import CompareRfp from "./Pages/Compare";
import SendRfp from "./Pages/SendRfp";
import SimulateProposal from "./Pages/SimulateProposal";
import Navbar from "./Components/Navbar";
import History from "./Pages/History";
import Home from "./Pages/Home";
import { useState } from "react";
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
     <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create-rfp" element={<CreateRfp />} />
        <Route path="/send-rfp" element={<SendRfp />} />
        <Route path="/compare" element={<CompareRfp />} />
<Route path="/compare/:rfpId" element={<CompareRfp />} />
        <Route path="/simulate" element={<SimulateProposal/>}/>

        <Route path="/history" element={<History />} />
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
