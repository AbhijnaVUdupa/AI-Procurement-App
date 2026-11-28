import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const navigate = useNavigate();
  const recordsPerPage = 10;

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/proposals/history");
        setHistory(response.data || []);
      } catch (err) {
        console.error("Error fetching history:", err);
        setError("Failed to load RFP history.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const totalPages = Math.ceil(history.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const currentRecords = history.slice(
    startIndex,
    startIndex + recordsPerPage
  );

  const openDetails = (rfpId) => {
    navigate(`/compare/${rfpId}`);
  };

  return (
    <div style={styles.page}>
      <main style={styles.main}>
        {/* Top Navigation Bar */}
        <div style={styles.topBar}>
          <Link to="/" style={styles.backLink}>
            ← Home
          </Link>

          <Link to="/create-rfp" style={styles.newRfpButton}>
            + Create New RFP
          </Link>
        </div>

        {/* Page Title */}
        <div style={styles.heading}>
          <p style={styles.eyebrow}>PROCUREMENT ARCHIVE</p>
          <h1 style={styles.title}>RFP History</h1>
          <p style={styles.subtitle}>
            View past procurement requests, invited vendors, and AI-recommended winners.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={styles.stateCard}>
            <p style={{ color: "#475569", margin: 0 }}>
              Loading RFP history...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div style={{ ...styles.stateCard, color: "#dc2626" }}>
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && history.length === 0 && (
          <div style={styles.stateCard}>
            <p style={{ color: "#475569", marginBottom: 16 }}>
              No RFP history available yet.
            </p>
            <Link to="/create-rfp" style={styles.primaryButtonLink}>
              Create Your First RFP →
            </Link>
          </div>
        )}

        {/* History Table Card */}
        {!loading && !error && history.length > 0 && (
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>Past Requests</h2>
              <span style={styles.countBadge}>
                {history.length} {history.length === 1 ? "Record" : "Records"}
              </span>
            </div>

            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.theadRow}>
                    <th style={styles.th}>RFP ID / Title</th>
                    <th style={styles.th}>Requested Date</th>
                    <th style={styles.th}>Vendors Invited</th>
                    <th style={styles.th}>Best Vendor</th>
                    <th style={{ ...styles.th, textAlign: "right" }}>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {currentRecords.map((rfp, index) => (
                    <tr
                      key={rfp.id}
                      style={{
                        background: index % 2 === 0 ? "#ffffff" : "#f8fafc",
                        borderBottom:
                          index === currentRecords.length - 1
                            ? "none"
                            : "1px solid #e2e8f0"
                      }}
                    >
                      <td style={styles.td}>
                        <span style={styles.rfpIdBadge}>#{rfp.id}</span>
                        <div style={styles.rfpTitleText}>
                          {rfp.title || "Untitled RFP"}
                        </div>
                      </td>

                      <td style={styles.td}>
                        {new Date(rfp.requestedDate).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric"
                        })}
                      </td>

                      <td style={styles.td}>{rfp.vendorsInvited}</td>

                      <td style={styles.td}>
                        {rfp.bestVendor ? (
                          <span style={styles.winnerBadge}>
                            {rfp.bestVendor}
                          </span>
                        ) : (
                          <span style={styles.pendingBadge}>
                            Not compared yet
                          </span>
                        )}
                      </td>

                      <td style={{ ...styles.td, textAlign: "right" }}>
                        <button
                          onClick={() => openDetails(rfp.id)}
                          style={styles.detailsButton}
                        >
                          Details →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={styles.pagination}>
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  style={{
                    ...styles.pageButton,
                    opacity: currentPage === 1 ? 0.5 : 1,
                    cursor: currentPage === 1 ? "not-allowed" : "pointer"
                  }}
                >
                  ← Previous
                </button>

                <span style={styles.pageInfo}>
                  Page <strong>{currentPage}</strong> of{" "}
                  <strong>{totalPages}</strong>
                </span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  style={{
                    ...styles.pageButton,
                    opacity: currentPage === totalPages ? 0.5 : 1,
                    cursor:
                      currentPage === totalPages ? "not-allowed" : "pointer"
                  }}
                >
                  Next →
                </button>
              </div>
            )}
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
    padding: "30px 4%",
    boxSizing: "border-box"
  },
  main: {
    maxWidth: 1100,
    margin: "0 auto"
  },
  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30
  },
  backLink: {
    color: "#1e3a8a",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: 14
  },
  newRfpButton: {
    background: "#1e3a8a",
    color: "#fff",
    textDecoration: "none",
    padding: "9px 16px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600
  },
  heading: {
    marginBottom: 25
  },
  eyebrow: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 1,
    margin: 0
  },
  title: {
    color: "#172554",
    margin: "5px 0"
  },
  subtitle: {
    color: "#64748b",
    margin: 0,
    fontSize: 14
  },
  stateCard: {
    background: "#fff",
    padding: 30,
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    textAlign: "center",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
  },
  primaryButtonLink: {
    display: "inline-block",
    background: "#1e3a8a",
    color: "#fff",
    textDecoration: "none",
    padding: "11px 20px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600
  },
  card: {
    background: "#fff",
    padding: 24,
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16
  },
  cardTitle: {
    color: "#172554",
    margin: 0,
    fontSize: 18
  },
  countBadge: {
    background: "#eff6ff",
    color: "#1e3a8a",
    fontSize: 12,
    fontWeight: 600,
    padding: "4px 10px",
    borderRadius: 999
  },
  tableWrapper: {
    overflowX: "auto",
    border: "1px solid #e2e8f0",
    borderRadius: 10
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    background: "#ffffff"
  },
  theadRow: {
    background: "#f8fafc",
    borderBottom: "1px solid #e2e8f0"
  },
  th: {
    padding: "14px 16px",
    color: "#475569",
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.4px"
  },
  td: {
    padding: "14px 16px",
    color: "#1e293b",
    fontSize: 14,
    verticalAlign: "middle"
  },
  rfpIdBadge: {
    display: "inline-block",
    background: "#f1f5f9",
    color: "#1e3a8a",
    fontWeight: 700,
    fontSize: 12,
    padding: "2px 8px",
    borderRadius: 5,
    marginBottom: 4
  },
  rfpTitleText: {
    color: "#0f172a",
    fontWeight: 600,
    fontSize: 14
  },
  winnerBadge: {
    display: "inline-block",
    background: "#dcfce7",
    color: "#15803d",
    fontWeight: 600,
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 999
  },
  pendingBadge: {
    display: "inline-block",
    background: "#f1f5f9",
    color: "#64748b",
    fontWeight: 600,
    fontSize: 12,
    padding: "4px 10px",
    borderRadius: 999
  },
  detailsButton: {
    background: "#eff6ff",
    color: "#1e3a8a",
    border: "1px solid #bfdbfe",
    borderRadius: 6,
    padding: "7px 14px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer"
  },
  pagination: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    paddingTop: 16,
    borderTop: "1px solid #e2e8f0"
  },
  pageButton: {
    background: "#fff",
    color: "#1e3a8a",
    border: "1px solid #cbd5e1",
    borderRadius: 6,
    padding: "8px 14px",
    fontSize: 13,
    fontWeight: 600
  },
  pageInfo: {
    color: "#475569",
    fontSize: 13
  }
};