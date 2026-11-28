import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api";
import "../Styles/CreateRfp.css";

export default function CompareRfp() {
  const [rfpId, setRfpId] = useState("");
  const [proposals, setProposals] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { rfpId: routeRfpId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const selectedRfpId =
      routeRfpId || localStorage.getItem("selectedRfpId");

    if (selectedRfpId) {
      setRfpId(selectedRfpId);
    } else {
      setError("No RFP selected. Please complete the Send RFP step first.");
    }
  }, [routeRfpId]);

  useEffect(() => {
    if (rfpId) {
      loadComparison();
    }
  }, [rfpId]);

  const loadComparison = async () => {
    setLoading(true);
    setError("");
    setProposals([]);
    setComparison(null);

    try {
      const proposalResponse = await api.get(
        `/proposals/by-rfp/${rfpId}`
      );

      const proposalData = proposalResponse.data || [];
      setProposals(proposalData);

      if (proposalData.length === 0) {
        setError(
          "No proposals available for this RFP. Please simulate proposals first."
        );
        return;
      }

      const comparisonResponse = await api.get(
        `/proposals/compare/${rfpId}`
      );

      let result = comparisonResponse.data;

      if (typeof result === "string") {
        try {
          result = JSON.parse(result);
        } catch {
          result = { recommendation: result };
        }
      } else if (result.text && !result.summaries) {
        try {
          result = JSON.parse(result.text);
        } catch {
          result = { recommendation: result.text };
        }
      }

      setComparison(result);
    } catch (err) {
      console.error("Error loading comparison:", err);

      setError(
        err.response?.data?.error ||
        "Failed to load proposals or generate comparison."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#f5f7fb",
        color: "#1f2937",
        padding: "30px 4%",
        boxSizing: "border-box"
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 30
          }}
        >
          <Link
            to="/"
            style={{
              color: "#1e3a8a",
              textDecoration: "none",
              fontWeight: 600
            }}
          >
            ← Home
          </Link>

          <span style={{ color: "#64748b", fontSize: 14 }}>
            STEP 4 OF 4
          </span>
        </div>

        {/* Page Title */}
        <div style={{ marginBottom: 25 }}>
          <p
            style={{
              color: "#64748b",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 1
            }}
          >
            NEW PROCUREMENT
          </p>

          <h1 style={{ color: "#172554", margin: "5px 0" }}>
            Compare Proposals
          </h1>

          <p style={{ color: "#64748b", margin: 0 }}>
            Review vendor proposals and get an AI-powered recommendation.
          </p>
        </div>

        {/* RFP Details */}
        <section
          style={{
            background: "#fff",
            color: "#1f2937",
            padding: 24,
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            marginBottom: 20,
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
          }}
        >
          <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
            PROCUREMENT REQUEST
          </p>

          <h3 style={{ color: "#172554", margin: "6px 0 0" }}>
            RFP #{rfpId}
          </h3>
        </section>

        {/* Loading */}
        {loading && (
          <div
            style={{
              background: "#fff",
              padding: 30,
              borderRadius: 12,
              textAlign: "center",
              color: "#475569"
            }}
          >
            Loading proposals and generating AI comparison...
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div
            style={{
              background: "#fff",
              padding: 20,
              borderRadius: 12,
              color: "#dc2626",
              marginBottom: 20
            }}
          >
            {error}
          </div>
        )}

        {/* Proposals */}
        {!loading && proposals.length > 0 && (
          <>
            <section
              style={{
                background: "#fff",
                color: "#1f2937",
                padding: 24,
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                marginBottom: 20,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16
                }}
              >
                <h2 style={{ color: "#172554", margin: 0 }}>
                  Proposals Received
                </h2>
                <span
                  style={{
                    background: "#eff6ff",
                    color: "#1e3a8a",
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "4px 10px",
                    borderRadius: 999
                  }}
                >
                  {proposals.length}{" "}
                  {proposals.length === 1 ? "Proposal" : "Proposals"}
                </span>
              </div>

              <div
                style={{
                  overflowX: "auto",
                  border: "1px solid #e2e8f0",
                  borderRadius: 10
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                    background: "#ffffff"
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: "#f8fafc",
                        borderBottom: "1px solid #e2e8f0"
                      }}
                    >
                      {[
                        "Vendor",
                        "Total Price",
                        "Payment Terms",
                        "Warranty"
                      ].map((heading) => (
                        <th
                          key={heading}
                          style={{
                            padding: "14px 16px",
                            color: "#475569",
                            fontSize: 12,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.4px"
                          }}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {proposals.map((p, index) => (
                      <tr
                        key={p.id || index}
                        style={{
                          background: index % 2 === 0 ? "#ffffff" : "#f8fafc",
                          borderBottom:
                            index === proposals.length - 1
                              ? "none"
                              : "1px solid #e2e8f0"
                        }}
                      >
                        <td
                          style={{
                            padding: "14px 16px",
                            color: "#0f172a",
                            fontWeight: 600,
                            fontSize: 14
                          }}
                        >
                          {p.vendorName}
                        </td>
                        <td
                          style={{
                            padding: "14px 16px",
                            color: "#1e3a8a",
                            fontWeight: 700,
                            fontSize: 14
                          }}
                        >
                          ₹{Number(p.totalPrice).toLocaleString("en-IN")}
                        </td>
                        <td
                          style={{
                            padding: "14px 16px",
                            color: "#334155",
                            fontSize: 14
                          }}
                        >
                          {p.paymentTerms}
                        </td>
                        <td
                          style={{
                            padding: "14px 16px",
                            color: "#334155",
                            fontSize: 14
                          }}
                        >
                          {p.warranty}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* AI Comparison */}
            <section
              style={{
                background: "#fff",
                color: "#1f2937",
                padding: 24,
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                marginBottom: 25,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
              }}
            >
              <h2 style={{ color: "#172554", marginTop: 0 }}>
                AI Evaluation & Recommendation
              </h2>

              {comparison?.summaries?.length > 0 && (
                <div style={{ display: "grid", gap: 15 }}>
                  {comparison.summaries.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        padding: 18,
                        background: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: 10
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 10,
                          flexWrap: "wrap"
                        }}
                      >
                        <h3 style={{ margin: 0, color: "#0f172a" }}>
                          {item.vendor}
                        </h3>

                        <span
                          style={{
                            color: "#1e3a8a",
                            fontWeight: 700
                          }}
                        >
                          Score: {item.score}/100
                        </span>
                      </div>

                      <p style={{ color: "#334155", marginBottom: 0 }}>
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {comparison?.recommendedVendor && (
                <div
                  style={{
                    marginTop: 22,
                    padding: 20,
                    background: "#eff6ff",
                    borderRadius: 10,
                    borderLeft: "4px solid #1e3a8a"
                  }}
                >
                  <p
                    style={{
                      color: "#1e3a8a",
                      fontSize: 13,
                      fontWeight: 700,
                      margin: "0 0 6px"
                    }}
                  >
                    RECOMMENDED VENDOR
                  </p>

                  <h3 style={{ color: "#172554", margin: "0 0 10px" }}>
                    {comparison.recommendedVendor}
                  </h3>

                  <p style={{ color: "#1e293b", margin: 0 }}>
                    {comparison.recommendation}
                  </p>
                </div>
              )}

              {!comparison?.summaries?.length &&
                !comparison?.recommendation && (
                  <p style={{ color: "#475569" }}>
                    No AI comparison details are available.
                  </p>
                )}
            </section>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => navigate("/history")}
                style={{
                  background: "#1e3a8a",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "13px 24px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                View RFP History →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}