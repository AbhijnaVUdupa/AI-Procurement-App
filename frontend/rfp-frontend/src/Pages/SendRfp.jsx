
import React, { useEffect, useState } from "react";
import api from "../api";
import { Link, useNavigate } from "react-router-dom";
import "../Styles/CreateRfp.css";

export default function SendRfp() {

    const navigate = useNavigate();
    
  const [rfp, setRfp] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [selected, setSelected] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const latestId = localStorage.getItem("latestRfpId");

        if (!latestId) {
          setStatus("No RFP found. Please create an RFP first.");
          return;
        }

        const [vendorRes, rfpRes] = await Promise.all([
          api.get("/vendors"),
          api.get("/rfps")
        ]);

        const currentRfp = rfpRes.data.find(
          r => String(r.id) === String(latestId)
        );

        if (!currentRfp) {
          setStatus("Current RFP not found. Please create an RFP again.");
          return;
        }

        setRfp(currentRfp);
        setVendors(vendorRes.data || []);
      } catch (err) {
        console.error("Error loading data:", err);
        setStatus("Failed to load RFP or vendors.");
      }
    };

    loadData();
  }, []);

  const send = async () => {
    if (!rfp) {
      setStatus("No current RFP available.");
      return;
    }

    if (selected.length === 0) {
      setStatus("Please select at least one vendor.");
      return;
    }

    setLoading(true);
    setStatus("");

    try {
      const res = await api.post("/proposals/send-rfp", {
        rfpId: rfp.id,
        vendorIds: selected
      });

      localStorage.setItem("selectedRfpId", String(rfp.id));

     alert(
  `RFP successfully recorded for ${selected.length} selected vendors!`
);

navigate("/simulate");
    } catch (err) {
      console.error(err);
      setStatus(
        err.response?.data?.error || "Failed to send RFP."
      );
    } finally {
      setLoading(false);
    }
  };



  const toggleVendor = (vendorId) => {
    setSelected(prev =>
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  return (
    <div style={styles.page}>
      <main style={styles.main}>
        <div style={styles.topBar}>
          <Link to="/" style={styles.backLink}>← Home</Link>
          <span style={styles.stepLabel}>STEP 2 OF 4</span>
        </div>

        <section style={styles.heading}>
          <p style={styles.eyebrow}>NEW PROCUREMENT</p>
          <h1>Send RFP to Vendors</h1>
          <p style={styles.subtitle}>
            Review your procurement request and select vendors
            to invite for submitting proposals.
          </p>
        </section>

        {rfp ? (
          <>
            <section style={styles.card}>
  <div style={styles.sectionHeading}>
    <div>
      <p style={styles.eyebrow}>PROCUREMENT REQUEST</p>
      <h2>{rfp.title || "Untitled RFP"}</h2>
    </div>

    <span style={styles.rfpTag}>RFP #{rfp.id}</span>
  </div>
</section>

            <section style={styles.card}>
              <div style={styles.sectionHeading}>
                <div>
                  <p style={styles.eyebrow}>VENDOR SELECTION</p>
                  <h2>Select Vendors</h2>
                  <p style={styles.helper}>
                    Choose the vendors who should receive this RFP.
                  </p>
                </div>

                <span style={styles.countTag}>
                  {selected.length} Selected
                </span>
              </div>

              {vendors.length > 0 ? (
                <div style={styles.vendorList}>
                  {vendors.map(v => (
                    <label
                      key={v.id}
                      style={{
                        ...styles.vendorItem,
                        opacity: !v.email ? 0.55 : 1,
                        cursor: !v.email || loading ? "not-allowed" : "pointer"
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(v.id)}
                        disabled={!v.email || loading}
                        onChange={() => toggleVendor(v.id)}
                        style={styles.checkbox}
                      />

                      <div>
                        <p style={styles.vendorName}>{v.vendorName}</p>
                        <p style={styles.vendorEmail}>
                          {v.email || "No email available"}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <p style={styles.emptyMessage}>
                  No vendors are available.
                </p>
              )}

              <div style={styles.actionRow}>
                <span style={styles.characterHint}>
                  Select at least one vendor to proceed.
                </span>

                <button
                  onClick={send}
                  disabled={loading || selected.length === 0}
                  style={{
                    ...styles.primaryButton,
                    opacity: loading || selected.length === 0 ? 0.6 : 1
                  }}
                >
                  {loading ? "Processing..." : "Send RFP →"}
                </button>
              </div>

              {status && (
                <div style={styles.status}>
                  {status}
                </div>
              )}
            </section>
          </>
        ) : (
          <section style={styles.card}>
            <p style={styles.emptyMessage}>
              {status || "Create an RFP first to continue."}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "#f5f7fb",
    color: "#1f2937",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box"
  },
  main: {
    width: "100%",
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "25px 4%",
    boxSizing: "border-box"
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px"
  },
  backLink: {
    color: "#1e3a8a",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 600
  },
  stepLabel: {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 700
  },
  heading: {
    marginBottom: "22px"
  },
  eyebrow: {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1px",
    marginBottom: "8px"
  },
  subtitle: {
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.6
  },
  card: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "24px",
    marginBottom: "22px"
  },
  sectionHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "18px"
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px"
  },
  detailBox: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "12px 14px"
  },
  rfpTag: {
    background: "#eff6ff",
    color: "#1e3a8a",
    borderRadius: "20px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: 600
  },
  countTag: {
    background: "#eff6ff",
    color: "#1e3a8a",
    borderRadius: "20px",
    padding: "6px 12px",
    fontSize: "12px",
    fontWeight: 600
  },
  helper: {
    color: "#64748b",
    fontSize: "13px",
    lineHeight: 1.6,
    marginTop: "8px"
  },
  vendorList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  vendorItem: {
    display: "flex",
    alignItems: "center",
    gap: "13px",
    padding: "14px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    background: "#f8fafc"
  },
  checkbox: {
    width: "16px",
    height: "16px",
    accentColor: "#1e3a8a",
    cursor: "pointer"
  },
  vendorName: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#1f2937",
    margin: "0 0 5px"
  },
  vendorEmail: {
    fontSize: "12px",
    color: "#64748b",
    margin: 0
  },
  actionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginTop: "20px"
  },
  characterHint: {
    color: "#94a3b8",
    fontSize: "12px"
  },
  primaryButton: {
    background: "#1e3a8a",
    color: "#fff",
    border: "none",
    padding: "11px 18px",
    borderRadius: "6px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer"
  },
  status: {
    marginTop: "18px",
    padding: "12px 14px",
    background: "#eff6ff",
    color: "#1e40af",
    border: "1px solid #bfdbfe",
    borderRadius: "7px",
    fontSize: "13px",
    lineHeight: 1.6
  },
  emptyMessage: {
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.6
  }
};
