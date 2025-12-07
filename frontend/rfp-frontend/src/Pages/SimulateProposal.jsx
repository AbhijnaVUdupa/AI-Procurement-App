import React, { useState, useEffect } from "react";
import api from "../api";

export default function SimulateProposal() {
  const [rfpId, setRfpId] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [rfps, setRfps] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch RFPs and Vendors on load
  useEffect(() => {
    api.get("/rfps").then(res => setRfps(res.data));
    api.get("/vendors").then(res => setVendors(res.data));
  }, []);

  const simulate = async () => {
    if (!rfpId || !vendorId) return alert("Please select both RFP and Vendor");

    setLoading(true);
    setResult(null);

    try {
      const res = await api.post("/proposals/simulate-ai", {
        rfpId: parseInt(rfpId),
        vendorId: parseInt(vendorId),
      });

      setResult(res.data);
    } catch (err) {
      console.error(err);
      setResult({ error: err.response?.data?.error || "Simulation failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h2>AI-Simulated Vendor Proposal</h2>

      <div style={{ marginBottom: 10 }}>
        <label>RFP:</label>
        <select
          value={rfpId}
          onChange={e => setRfpId(e.target.value)}
          style={{ marginLeft: 10, width: "70%" }}
        >
          <option value="">-- Select RFP --</option>
          {rfps.map(r => (
            <option key={r.id} value={r.id}>
              {r.title} (ID: {r.id})
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label>Vendor:</label>
        <select
          value={vendorId}
          onChange={e => setVendorId(e.target.value)}
          style={{ marginLeft: 10, width: "70%" }}
        >
          <option value="">-- Select Vendor --</option>
          {vendors.map(v => (
            <option key={v.id} value={v.id}>
              {v.vendorName} (ID: {v.id})
            </option>
          ))}
        </select>
      </div>

      <button onClick={simulate} disabled={loading} style={{ marginTop: 10 }}>
        {loading ? "Simulating..." : "Simulate Proposal"}
      </button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>Simulation Result</h3>
          {result.error ? (
            <p style={{ color: "red" }}>{result.error}</p>
          ) : (
            <pre style={{ whiteSpace: "pre-wrap", background: "lightgray", padding: 10, color:"black"}}>
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
