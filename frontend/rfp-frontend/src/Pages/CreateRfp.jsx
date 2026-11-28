import React, { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";
import "../Styles/CreateRfp.css";

export default function CreateRfp() {
  const navigate = useNavigate();

  const [nl, setNl] = useState("");
  const [aiJson, setAiJson] = useState(null);
  const [loading, setLoading] = useState(false);

  const parseNl = async () => {
    if (!nl.trim()) {
      alert("Please enter your procurement requirements.");
      return;
    }

    setLoading(true);
    setAiJson(null);

    try {
      const res = await api.post("/rfps/create-from-nl", {
        nlText: nl
      });

      setAiJson(JSON.parse(res.data.aiResult));
    } catch (err) {
      console.error("Error parsing NL:", err);
      alert("Failed to generate RFP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getMissingDetails = (rfp) => {
    const missing = [];

    if (!rfp.title?.trim()) missing.push("RFP Title");
    if (!rfp.description?.trim()) missing.push("Description");
    if (!rfp.budget || rfp.budget <= 0) missing.push("Budget");
    if (!rfp.deliveryDays || rfp.deliveryDays <= 0)
      missing.push("Delivery Timeline");
    if (!rfp.paymentTerms?.trim()) missing.push("Payment Terms");
    if (!rfp.warranty?.trim()) missing.push("Warranty");

    if (!rfp.items || rfp.items.length === 0) {
      missing.push("Items to Procure");
    } else {
      rfp.items.forEach((item, index) => {
        if (!item.name?.trim()) missing.push(`Item ${index + 1}: Name`);
        if (!item.quantity || item.quantity <= 0)
          missing.push(`Item ${index + 1}: Quantity`);
        if (!item.unitPrice || item.unitPrice <= 0)
          missing.push(`Item ${index + 1}: Unit Price`);
      });
    }

    return missing;
  };

  const saveRfp = async () => {
    if (!aiJson) return alert("No RFP generated yet!");

    try {
      const res = await api.post("/rfps/save", {
        aiResult: JSON.stringify(aiJson)
      });

      const newId = res.data.rfpId;
      localStorage.setItem("latestRfpId", newId);

      alert("Your request is saved. Reference ID: " + newId);
      navigate("/send-rfp");
    } catch (err) {
      console.error("Error saving RFP:", err);
      alert("Failed to save RFP.");
    }
  };

  const missingDetails = aiJson ? getMissingDetails(aiJson) : [];

  return (
    <div style={styles.page}>
      <main style={styles.main}>
        <div style={styles.topBar}>
          <Link to="/" style={styles.backLink}>← Home</Link>
          <span style={styles.stepLabel}>STEP 1 OF 4</span>
        </div>

        <section style={styles.heading}>
          <p style={styles.eyebrow}>NEW PROCUREMENT</p>
          <h1>Create RFP</h1>
          <p style={styles.subtitle}>
            Describe your procurement requirements and let AI
            convert them into a structured Request for Proposal.
          </p>
        </section>

        <section style={styles.card}>
          <h2>Procurement Requirements</h2>
          <p style={styles.helper}>
            Enter your requirements in simple language. Include items,
            quantities, budget, delivery timeline and other details.
          </p>

          <textarea
            value={nl}
            onChange={(e) => setNl(e.target.value)}
            placeholder="Example: We need 50 laptops for our office with 16GB RAM, 512GB SSD, within a budget of ₹30,00,000. Delivery should be completed within 30 days..."
            style={styles.textarea}
          />

          <div style={styles.actionRow}>
            <span style={styles.characterHint}>
              Describe your requirements clearly for better results.
            </span>

            <button
              onClick={parseNl}
              disabled={loading || !nl.trim()}
              style={{
                ...styles.primaryButton,
                opacity: loading || !nl.trim() ? 0.6 : 1
              }}
            >
              {loading ? "Generating..." : "Generate RFP →"}
            </button>
          </div>
        </section>

        {loading && (
          <p style={styles.loading}>AI is processing your requirements...</p>
        )}

        {aiJson && (
          <section style={styles.resultCard}>
            <div style={styles.resultHeading}>
              <div>
                <p style={styles.eyebrow}>AI GENERATED RESULT</p>
                <h2>Structured RFP Preview</h2>
              </div>
              <span style={styles.generatedTag}>Generated</span>
            </div>

            {missingDetails.length > 0 && (
              <div style={styles.warning}>
                <h3>⚠ Missing or Incomplete Details</h3>
                <p>
                  Some details are missing or incomplete. Adding them
                  may help vendors provide more accurate proposals. You can add
                  more details with these in the request field above and
                  regenerate if needed.
                </p>
                <ul>
                  {missingDetails.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
                <p>
                  You can still proceed with saving the RFP.
                </p>
              </div>
            )}

            <div style={styles.rfpDetails} className="rfpDetails">
              <h3>RFP Details</h3>

              <div style={styles.detailsGrid}>
                <div style={styles.detailBox}>
                  <label>RFP Title</label>
                  <p>{aiJson.title || "Not specified"}</p>
                </div>

                <div style={styles.detailBox}>
                  <label>Budget</label>
                  <p>
                    {aiJson.budget > 0
                      ? `₹${Number(aiJson.budget).toLocaleString("en-IN")}`
                      : "Not specified"}
                  </p>
                </div>

                <div style={styles.detailBox}>
                  <label>Delivery Timeline</label>
                  <p>
                    {aiJson.deliveryDays > 0
                      ? `${aiJson.deliveryDays} days`
                      : "Not specified"}
                  </p>
                </div>

                <div style={styles.detailBox}>
                  <label>Payment Terms</label>
                  <p>{aiJson.paymentTerms || "Not specified"}</p>
                </div>

                <div style={styles.detailBox}>
                  <label>Warranty</label>
                  <p>{aiJson.warranty || "Not specified"}</p>
                </div>

                <div style={{ ...styles.detailBox, gridColumn: "1 / -1" }}>
                  <label>Description</label>
                  <p>{aiJson.description || "Not specified"}</p>
                </div>
              </div>

              <h3 style={{ marginTop: "24px" }}>Items to Procure</h3>

              <div style={styles.tableBox}>
                <table style={styles.itemsTable}>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aiJson.items?.map((item, index) => (
                      <tr key={index}>
                        <td>{item.name || "Not specified"}</td>
                        <td>{item.quantity || "Not specified"}</td>
                        <td>
                          {item.unitPrice > 0
                            ? `₹${Number(item.unitPrice).toLocaleString("en-IN")}`
                            : "Not specified"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={styles.saveRow}>
              <button onClick={saveRfp} style={styles.primaryButton}>
                Save RFP and Proceed →
              </button>
            </div>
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
  helper: {
    color: "#64748b",
    fontSize: "13px",
    lineHeight: 1.6,
    marginBottom: "18px"
  },
  textarea: {
    width: "100%",
    minHeight: "150px",
    padding: "14px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    fontSize: "14px",
    lineHeight: 1.6,
    resize: "vertical",
    boxSizing: "border-box",
    outlineColor: "#1e3a8a",
    fontFamily: "inherit"
  },
  actionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginTop: "16px"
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
  loading: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "14px"
  },
  resultCard: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "24px"
  },
  resultHeading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
    paddingBottom: "14px",
    borderBottom: "1px solid #e5e7eb"
  },
  generatedTag: {
    background: "#dcfce7",
    color: "#15803d",
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "11px",
    fontWeight: 600
  },
  warning: {
    background: "#fffbeb",
    color: "#92400e",
    border: "1px solid #fde68a",
    borderRadius: "8px",
    padding: "15px",
    marginBottom: "20px",
    fontSize: "13px",
    lineHeight: 1.6
  },
  saveRow: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "20px"
  },
  rfpDetails: {
    color: "#1f2937"
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
    marginTop: "14px"
  },
  detailBox: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "12px 14px"
  },
  tableBox: {
    overflowX: "auto",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    marginTop: "12px"
  },
  itemsTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px"
  }
};