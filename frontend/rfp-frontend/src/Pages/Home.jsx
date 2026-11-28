
import React from "react";
import { Link } from "react-router-dom";

const steps = [
  "Create RFP",
  "Send to Vendors",
  "Simulate Proposals",
  "Compare Proposals"
];

export default function Home() {
  return (
    <div style={styles.page}>
      <main style={styles.main}>
        <section style={styles.welcome}>
          <h1>Welcome to Procurement Management</h1>
          <p>
            Manage your procurement requests from creation to
            AI-powered vendor evaluation.
          </p>
        </section>

        <section style={styles.newRequest}>
          <span style={styles.label}>NEW PROCUREMENT</span>
          <h2>Create a new request</h2>
          <p>Start a new procurement request.</p>

          <Link to="/create-rfp" style={styles.button}>
            <strong>Create RFP →</strong>
          </Link>
        </section>

        <section style={styles.workflow}>
          <h2>Procurement Workflow</h2>

          <div style={styles.steps}>
            {steps.map((step, index) => (
              <div key={step} style={styles.step}>
                <span style={{
                  ...styles.number,
                  background: index === 0 ? "#1e3a8a" : "#e5e7eb",
                  color: index === 0 ? "#fff" : "#64748b"
                }}>
                  {index + 1}
                </span>

                <span style={styles.stepTitle}>{step}</span>

                <span style={styles.status}>
                  {index === 0 ? "Available" : "Locked"}
                </span>
              </div>
            ))}
          </div>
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
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxSizing: "border-box"
},
 main: {
  width: "100%",
  maxWidth: "none",
  padding: "25px 4%",
  boxSizing: "border-box"
},
  welcome: {
    textAlign: "center",
    marginBottom: "25px"
  },
  newRequest: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "30px 20px",
    textAlign: "center",
    margin: "0 auto 25px",
    maxWidth: "480px"
  },
  label: {
    color: "#64748b",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1px"
  },
  button: {
    display: "inline-block",
    background: "#1e3a8a",
    color: "#fff",
    textDecoration: "none",
    padding: "11px 20px",
    borderRadius: "6px",
    fontSize: "13px",
    marginTop: "12px"
  },
  workflow: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "20px"
  },
  steps: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
    marginTop: "17px"
  },
  step: {
    border: "1px solid #e5e7eb",
    borderRadius: "7px",
    padding: "13px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap"
  },
  number: {
    width: "25px",
    height: "25px",
    borderRadius: "50%",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: 600,
    flexShrink: 0
  },
  stepTitle: {
    fontSize: "13px",
    fontWeight: 600,
    flex: 1
  },
  status: {
    width: "100%",
    color: "#64748b",
    fontSize: "11px",
    paddingLeft: "35px"
  }
};
