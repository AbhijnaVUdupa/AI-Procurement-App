
import React, { useState, useEffect } from "react";
import api from "../api";
import { Link, useNavigate } from "react-router-dom";
import "../Styles/CreateRfp.css";

export default function SimulateProposal() {
  const navigate = useNavigate();

  const [rfpId, setRfpId] = useState("");
  const [vendors, setVendors] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const selectedRfpId = localStorage.getItem("selectedRfpId");

    if (selectedRfpId) {
      setRfpId(selectedRfpId);
    } else {
      setError("Please complete the Send RFP step first.");
    }
  }, []);

  useEffect(() => {
    if (!rfpId) return;

    const fetchDetails = async () => {
      try {
        const [vendorRes, proposalRes] = await Promise.all([
          api.get(`/proposals/invited-vendors/${rfpId}`),
          api.get(`/proposals/by-rfp/${rfpId}`)
        ]);

        setVendors(vendorRes.data || []);
        setProposals(proposalRes.data || []);
      } catch (err) {
        setError(
          err.response?.data?.error ||
          "Failed to load vendors or proposals."
        );
      }
    };

    fetchDetails();
  }, [rfpId]);

  const simulate = async () => {
    if (!rfpId || vendors.length === 0) {
      setError("No invited vendors available for this RFP.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary(null);

    try {
      const res = await api.post("/proposals/simulate-ai", {
        rfpId: Number(rfpId)
      });

      setSummary(res.data);
      setProposals(res.data.proposals || []);
    } catch (err) {
      setError(
        err.response?.data?.error || "Proposal simulation failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <main style={styles.main}>
        <div style={styles.topBar}>
          <Link to="/" style={styles.backLink}>← Home</Link>
          <span style={styles.stepLabel}>STEP 3 OF 4</span>
        </div>

        <section style={styles.heading}>
          <p style={styles.eyebrow}>NEW PROCUREMENT</p>
          <h1>Simulate Proposals</h1>
          <p style={styles.subtitle}>
            Generate AI-based vendor proposals for the vendors
            invited to your procurement request.
          </p>
        </section>

        {rfpId ? (
          <>
            <section style={styles.card}>
              <div style={styles.sectionHeading}>
                <div>
                  <p style={styles.eyebrow}>PROCUREMENT REQUEST</p>
                  <h2>RFP #{rfpId}</h2>
                </div>
                <span style={styles.rfpTag}>Current RFP</span>
              </div>
            </section>

            <section style={styles.card}>
              <div style={styles.sectionHeading}>
                <div>
                  <p style={styles.eyebrow}>VENDOR SELECTION</p>
                  <h2>Invited Vendors</h2>
                  <p style={styles.helper}>
                    These vendors have been invited to submit proposals.
                  </p>
                </div>

                <span style={styles.countTag}>
                  {vendors.length} Vendors
                </span>
              </div>

              {vendors.length > 0 ? (
                <div style={styles.vendorList}>
                  {vendors.map(v => (
                    <div key={v.id} style={styles.vendorItem}>
                      <div>
                        <p style={styles.vendorName}>{v.vendorName}</p>
                        <p style={styles.vendorEmail}>
                          {v.email || "No email available"}
                        </p>
                      </div>
                      <span style={styles.invitedTag}>Invited</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={styles.emptyMessage}>
                  No vendors have been invited to this RFP.
                </p>
              )}

              <div style={styles.actionRow}>
                <span style={styles.characterHint}>
                  Generate proposals for all invited vendors.
                </span>

                <button
                  onClick={simulate}
                  disabled={loading || vendors.length === 0}
                  style={{
                    ...styles.primaryButton,
                    opacity: loading || vendors.length === 0 ? 0.6 : 1
                  }}
                >
                  {loading ? "Generating..." : "Simulate Proposals →"}
                </button>
              </div>
            </section>
          </>
        ) : (
          <section style={styles.card}>
            <p style={styles.emptyMessage}>
              {error || "Please create and send an RFP first."}
            </p>
          </section>
        )}

        {error && rfpId && (
          <div style={styles.error}>{error}</div>
        )}

        {summary && (
          <section style={styles.card}>
            <p style={styles.eyebrow}>SIMULATION RESULT</p>
            <h2>Simulation Summary</h2>

            <div style={styles.summaryGrid}>
              <div style={styles.summaryBox}>
                <label>Total Invited</label>
                <h2>{summary.totalInvited}</h2>
              </div>

              <div style={styles.summaryBox}>
                <label>New Proposals Generated</label>
                <h2>{summary.generatedCount}</h2>
              </div>

              <div style={styles.summaryBox}>
                <label>Existing Proposals Skipped</label>
                <h2>{summary.skippedCount}</h2>
              </div>
            </div>

            {summary.errors?.length > 0 && (
              <div style={styles.error}>
                <strong>Generation Errors</strong>
                {summary.errors.map((e, index) => (
                  <p key={index}>{e}</p>
                ))}
              </div>
            )}
          </section>
        )}

        <section style={styles.card}>
          <div style={styles.sectionHeading}>
            <div>
              <p style={styles.eyebrow}>GENERATED RESULTS</p>
              <h2>Vendor Proposals</h2>
            </div>

            <span style={styles.countTag}>
              {proposals.length} Proposals
            </span>
          </div>

          {proposals.length === 0 ? (
            <p style={styles.emptyMessage}>
              No proposals available for this RFP yet.
            </p>
          ) : (
            <div style={styles.proposalList}>
              {proposals.map(proposal => (
                <div key={proposal.id} style={styles.proposalCard}>
                  <h3>{proposal.vendorName}</h3>

                  <div style={styles.proposalGrid}>
                    <div style={styles.proposalDetail}>
                      <label>Total Price</label>
                      <p>
                        {proposal.totalPrice != null
                          ? `₹${Number(proposal.totalPrice).toLocaleString("en-IN")}`
                          : "Not specified"}
                      </p>
                    </div>

                    <div style={styles.proposalDetail}>
                      <label>Payment Terms</label>
                      <p>{proposal.paymentTerms || "Not specified"}</p>
                    </div>

                    <div style={styles.proposalDetail}>
                      <label>Warranty</label>
                      <p>{proposal.warranty || "Not specified"}</p>
                    </div>
                  </div>

                  <h4 style={styles.itemsHeading}>Proposed Items</h4>

                  <div style={styles.tableBox}>
                    <table style={styles.itemsTable}>
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {proposal.items?.map((item, index) => (
                          <tr key={index}>
                            <td>{item.itemName || item.name || "Not specified"}</td>
                            <td>
                              {item.price != null
                                ? `₹${Number(item.price).toLocaleString("en-IN")}`
                                : "Not specified"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {proposals.length > 0 && (
            <div style={styles.nextRow}>
              <button
                onClick={() => navigate("/compare")}
                style={styles.primaryButton}
              >
                Compare Proposals →
              </button>
            </div>
          )}
        </section>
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
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "14px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    background: "#f8fafc"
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
  invitedTag: {
    background: "#dcfce7",
    color: "#15803d",
    borderRadius: "20px",
    padding: "5px 10px",
    fontSize: "11px",
    fontWeight: 600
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
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    marginTop: "18px"
  },
  summaryBox: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "16px"
  },
  error: {
    marginTop: "18px",
    padding: "14px",
    background: "#fef2f2",
    color: "#b91c1c",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    fontSize: "13px",
    lineHeight: 1.6
  },
  proposalList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  proposalCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    padding: "18px",
    background: "#fff"
  },
  proposalGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
    marginTop: "16px"
  },
  proposalDetail: {
    background: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "7px",
    padding: "12px"
  },
  itemsHeading: {
    marginTop: "20px",
    marginBottom: "10px",
    fontSize: "14px"
  },
  tableBox: {
    overflowX: "auto",
    border: "1px solid #e5e7eb",
    borderRadius: "8px"
  },
  itemsTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px"
  },
  emptyMessage: {
    color: "#64748b",
    fontSize: "14px",
    lineHeight: 1.6
  },
  nextRow: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "20px"
  }
};
