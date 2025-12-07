import React from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav style={{ padding: "15px", borderBottom: "1px solid #ccc", marginBottom: "20px" }}>
      <Link style={{ marginRight: 20 }} to="/create-rfp">Create RFP</Link>
      <Link style={{ marginRight: 20 }} to="/send-rfp">Send RFP</Link>
       <Link style={{ marginRight: 20 }} to="/simulate">Simulate</Link>
      <Link to="/compare">Compare Proposals</Link>
    </nav>
  );
}
