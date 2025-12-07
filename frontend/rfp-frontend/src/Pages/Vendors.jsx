import React, { useEffect, useState } from "react";
import api from "../api";

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const load = async () => {
    const res = await api.get("/vendors");
    setVendors(res.data);
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    await api.post("/vendors", { vendorName: name, email });
    setName(""); setEmail("");
    load();
  };

  return (
    <div>
      <h2>Vendors</h2>
      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <button onClick={add}>Add</button>
      <ul>{vendors.map(v => <li key={v.id}>{v.vendorName} — {v.email}</li>)}</ul>
    </div>
  );
}
