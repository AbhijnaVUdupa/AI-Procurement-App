import React, { useState } from "react";
import api from "../api";

export default function CompareRfp() {
  const [rfpId, setRfpId] = useState("");
  const [proposals, setProposals] = useState([]);
  const [aiText, setAiText] = useState("");

  const load = async () => {
    if (!rfpId) return alert("Please enter RFP ID");

    try {
      // Load proposals for the RFP
      const p = await api.get(`/proposals/by-rfp/${rfpId}`);
      setProposals(p.data);

      // Load AI comparison
      const cmp = await api.get(`/proposals/compare/${rfpId}`);
      console.log("AI comparison response:", cmp.data);

      // Handle JSON, string, or object safely
      if (typeof cmp.data === "string") {
        setAiText(cmp.data);
      } else if (cmp.data.text) {
        setAiText(cmp.data.text); // fallback from backend
      } else {
        setAiText(JSON.stringify(cmp.data, null, 2)); // object → pretty JSON
      }
    } catch (err) {
      console.error("Error loading proposals:", err);
      alert("Failed to load proposals or comparison");
    }
  };

  // Render AI evaluation nicely if possible
  const renderAiEvaluation = () => {
    if (!aiText) return null;

    let parsed;
    try {
      parsed = JSON.parse(aiText);
    } catch {
      parsed = null;
    }

    if (parsed && parsed.summaries && parsed.recommendation) {
      return (
        <div>
          <h4>Summaries:</h4>
          <ul>
            {parsed.summaries.map((s, idx) => (
              <li key={idx}>
                <strong>{s.vendor}</strong> (Score: {s.score}): {s.summary}
              </li>
            ))}
          </ul>
          <h4>Recommendation:</h4>
          <p>{parsed.recommendation}</p>
        </div>
      );
    }

    // fallback: display raw AI text
    return <pre style={{ whiteSpace: "pre-wrap" }}>{aiText}</pre>;
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <h2>Compare Proposals</h2>

      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Enter RFP ID"
          value={rfpId}
          onChange={(e) => setRfpId(e.target.value)}
          style={{ marginRight: 10 }}
        />
        <button onClick={load}>Load</button>
      </div>

      {proposals.length > 0 && (
        <>
          <h3>Proposals Received</h3>
          <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", marginLeft:"150px" }}>
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Total Price</th>
                <th>Payment Terms</th>
                <th>Warranty</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((p) => (
                <tr key={p.id}>
                  <td>{p.vendorName}</td>
                  <td>{p.totalPrice}</td>
                  <td>{p.paymentTerms}</td>
                  <td>{p.warranty}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>AI Evaluation & Recommendation</h3>
          {renderAiEvaluation()}
        </>
      )}
    </div>
  );
}
