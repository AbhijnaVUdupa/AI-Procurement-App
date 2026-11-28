import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import CreateRfp from "/src/pages/CreateRfp";
import Vendors from "/src/pages/Vendors";
import CompareRfp from "/src/pages/Compare";
import SendRfp from "/src/pages/SendRfp";
import SimulateProposal from "/src/pages/SimulateProposal";
import Navbar from "/src/Components/Navbar"
import History from "./Pages/History";
import Home from "./Pages/Home";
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
