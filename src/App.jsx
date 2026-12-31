import { useState, useMemo } from "react";
import { AlertTriangle, ArrowUpRight, Info } from "lucide-react";

import Header from "./components/Header";
import CompanyOverview from "./components/CompanyOverview";
import FinancialCharts from "./components/FinancialCharts";
import CompanyTimeline from "./components/CompanyTimeline";
import DataQuality from "./components/DataQuality";
import FilingExplorer from "./components/FilingExplorer";

import { processFilings } from "./utils/dataProcessor";
import { detectAnomalies } from "./utils/anomalyDetector";
import { formatCurrency } from "./utils/formatters";

import sampleData from "./data/filings.json";
import "./App.css";

function App() {
  const [dataset, setDataset] = useState(sampleData);
  const [source, setSource] = useState("filings.json");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  const data = useMemo(() => {
    return detectAnomalies(processFilings(dataset));
  }, [dataset]);

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    event.target.value = "";
    setError("");

    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Please upload a JSON file smaller than 5 MB.");
      }

      const text = await file.text();
      const parsed = JSON.parse(text);

      if (
        !parsed ||
        typeof parsed.company !== "string" ||
        !parsed.company.trim() ||
        !Array.isArray(parsed.filings)
      ) {
        throw new Error(
          "Invalid dataset. A company name and filings array are required."
        );
      }

      // Validate before replacing the current dataset
      detectAnomalies(processFilings(parsed));

      setDataset(parsed);
      setSource(file.name);
      setVersion((previous) => previous + 1);
    } catch (err) {
      setError(
        `Unable to load file: ${err.message}. ` +
        "The previous dataset has been retained."
      );
    }
  }

  function handleReset() {
    setDataset(sampleData);
    setSource("filings.json");
    setError("");
    setVersion((previous) => previous + 1);
  }

  const latest = data.latest;

  const highPriority = data.issues.filter(
    (issue) => issue.severity === "high"
  ).length;

  return (
    <div className="app">
      <Header
        onUpload={handleUpload}
        onReset={handleReset}
      />

      <nav className="navigation" aria-label="Dashboard navigation">
        <div className="navigation-inner">
          <a href="#overview">Overview</a>
          <a href="#financials">Financials</a>
          <a href="#timeline">Company Story</a>
          <a href="#quality">Data Quality</a>
          <a href="#filings">Filings</a>
        </div>
      </nav>

      <main className="dashboard">
        <div className="source-bar">
          <span>Source: {source}</span>
          <span>
            {data.totalRawFilings} records ·{" "}
            {data.totalCleanFilings} processed
          </span>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <AlertTriangle size={22} />
            <p>{error}</p>
          </div>
        )}

        {data.totalCleanFilings === 0 && (
          <div className="warning-banner">
            <Info size={20} />
            No usable filings are available in this dataset.
          </div>
        )}

        <div id="overview">
          <CompanyOverview data={data} />
        </div>

        <section className="story-summary">
          <div className="summary-icon">
            <ArrowUpRight size={28} />
          </div>

          <div>
            <span className="eyebrow">THE ONE-MINUTE STORY</span>

            <h2>Company at a glance</h2>

            <p>
              {data.company}{" "}
              {data.incorporation?.filed
                ? `was incorporated on ${data.incorporation.filed}.`
                : "has no verified incorporation date in this dataset."}

              {" "}

              {latest?.status === "available"
                ? `Its latest reported accounts for FY ${latest.year}
                   show revenue of ${formatCurrency(latest.revenue)}
                   and ${latest.profit < 0 ? "a loss" : "a profit"}
                   of ${formatCurrency(Math.abs(latest.profit))}.`
                : "Latest financial information is unavailable."}
            </p>

            {highPriority > 0 && (
              <a href="#quality" className="summary-link">
                <AlertTriangle size={16} />
                {highPriority} high-priority data findings require attention.
              </a>
            )}
          </div>
        </section>

        <FinancialCharts financials={data.financials} />

        <CompanyTimeline data={data} />

        <DataQuality
          key={`quality-${version}`}
          issues={data.issues}
        />

        <FilingExplorer
          key={`filings-${version}`}
          filings={data.filings}
        />

        <footer className="footer">
          <strong>CompanyLens</strong>

          <p>
            Transforming corporate filings into understandable insights.
          </p>

          <small>
            {dataset === sampleData
              ? "Demonstration using fictional company data provided by FileSure."
              : "Analysis based on the uploaded dataset. Source accuracy is not independently verified."}
          </small>
        </footer>
      </main>
    </div>
  );
}

export default App;