import { Building2, Upload, RotateCcw } from "lucide-react";

export default function Header({ onUpload, onReset }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon">
          <Building2 size={25} />
        </div>

        <div>
          <h1>CompanyLens</h1>
          <p>From filings to insights</p>
        </div>
      </div>

      <div className="header-actions">
        <button className="secondary-btn" onClick={onReset}>
          <RotateCcw size={16} />
          Reset
        </button>

        <label className="primary-btn">
          <Upload size={17} />
          Upload JSON

          <input
            type="file"
            accept=".json,application/json"
            onChange={onUpload}
            hidden
          />
        </label>
      </div>
    </header>
  );
}