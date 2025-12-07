import React, { useEffect, useState } from "react";
import api from "../api";

export default function SendRfp() {
  const [rfpId, setRfpId] = useState("");
  const [vendors, setVendors] = useState([]);
  const [selected, setSelected] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    api.get("/vendors").then((res) => setVendors(res.data));
  }, []);

  const send = async () => {
    // Only include vendors that have a valid email
    const validSelected = vendors
      .filter((v) => selected.includes(v.id) && v.email)
      .map((v) => v.id);

    if (validSelected.length === 0) {
      setStatus("No valid vendors selected with email.");
      return;
    }

    const payload = { rfpId: parseInt(rfpId), vendorIds: validSelected };

    try {
      const res = await api.post("/proposals/send-rfp", payload);
      setStatus(`RFP sent to ${res.data.emailsSent} vendor(s).`);
    } catch (err) {
      console.error(err);
      setStatus("Error sending RFP. Check console for details.");
    }
  };

  return (
    <div>
      <h2>Send RFP to Vendors</h2>

      <input
        placeholder="Enter RFP ID"
        value={rfpId}
        onChange={(e) => setRfpId(e.target.value)}
      />

      <h3>Vendors</h3>
      {vendors.map((v) => (
        <div key={v.id}>
          <input
            type="checkbox"
            value={v.id}
            onChange={(e) => {
              const id = parseInt(e.target.value);
              setSelected((prev) =>
                e.target.checked ? [...prev, id] : prev.filter((x) => x !== id)
              );
            }}
          />
          {v.vendorName} — {v.email || "No email available"}
        </div>
      ))}

      <button onClick={send}>Send</button>
      {status && <p>{status}</p>}
    </div>
  );
}
