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
function App() {
  const [count, setCount] = useState(0)

  return (
    <>
     <BrowserRouter>
          <Navbar />

      <Routes>
        <Route path="/create-rfp" element={<CreateRfp />} />
        <Route path="/send-rfp" element={<SendRfp />} />
        <Route path="/compare" element={<CompareRfp />} />
        <Route path="/simulate" element={<SimulateProposal/>}/>
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
