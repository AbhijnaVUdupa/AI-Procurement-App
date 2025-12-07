import React, { useState } from "react";
import api from "../api";

export default function CreateRfp() {
  const [nl, setNl] = useState("");
  const [aiJson, setAiJson] = useState(null);
  const [loading, setLoading] = useState(false);

  const parseNl = async () => {
    setLoading(true);
    try {
      const res = await api.post("/rfps/create-from-nl", { nlText: nl });
      setAiJson(JSON.parse(res.data.aiResult)); // convert string JSON to object
    } catch (err) {
      console.error("Error parsing NL:", err);
      alert("Failed to parse RFP from text.");
    }
    setLoading(false);
  };

  const saveRfp = async () => {
    if (!aiJson) return alert("No RFP generated yet!");

    try {
      const res = await api.post("/rfps/save", { aiResult: JSON.stringify(aiJson) });
      const newId = res.data.rfpId;

      // Store in local storage
      localStorage.setItem("latestRfpId", newId);

      alert("RFP Saved. ID: " +newId);
    } catch (err) {
      console.error("Error saving RFP:", err);
      alert("Failed to save RFP.");
    }
  };

  return (
    <div>
      <h2>Create RFP</h2>

      <textarea
        value={nl}
        onChange={(e) => setNl(e.target.value)}
        style={{ width: "100%", height: "120px" }}
        placeholder="Enter natural language description for your RFP"
      />

      <button onClick={parseNl}>Generate RFP</button>

      {loading && <p>Processing...</p>}

      {aiJson && (
        <div style={{ marginTop: 20 }}>
          <h3>AI Parsed Structured RFP</h3>
          <pre>{JSON.stringify(aiJson, null, 2)}</pre>
          <button onClick={saveRfp}>Save RFP</button>
        </div>
      )}
    </div>
  );
}
