# CompanyLens — From Filings to Insights

CompanyLens is a responsive company intelligence dashboard that transforms raw corporate filing data into meaningful, structured and interactive business insights.

## Key Features

- **Company Overview:** Displays company information, revenue, profit, profit margin and filing statistics.
- **Financial Analytics:** Interactive revenue and profit charts across financial years.
- **Company Story:** Chronological timeline of significant corporate events.
- **Data Quality Centre:** Identifies duplicate filings, missing financial years, financial anomalies and inconsistent loan records.
- **Filing Explorer:** Searchable, filterable and expandable filing records with pagination.
- **Data Normalization:** Converts different financial units into standardized Indian currency values.
- **Revised Accounts Handling:** Prioritizes revised financial statements for financial analysis while preserving filing history.
- **JSON Upload:** Supports importing external filing datasets.
- **Error Handling:** Rejects invalid JSON files while retaining the previous valid dataset.
- **Responsive Design:** Supports desktop and mobile devices.

## Technology Stack

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Recharts
- Lucide React
- JSON

## Data Processing Workflow

Raw JSON Data → Validation → Duplicate Removal → Financial Normalization → Revised Accounts Handling → Anomaly Detection → Interactive Dashboard

## Dataset Insights

The provided dataset contains corporate filings for Tarangini Packaging Private Limited.

- Raw records: 19
- Unique processed records: 18
- Latest financial year: 2024–25
- Latest revenue: ₹11.25 Cr
- Latest profit: ₹1.02 Cr
- Latest profit margin: 9.10%
- High-priority findings: 3
- Warnings: 2
- Processing notes: 9

## Running the Project Locally

Install dependencies:

`npm install`

Start the development server:

`npm run dev`

Create a production build:

`npm run build`

Preview the production build:

`npm run preview`

## Design Approach

CompanyLens focuses on data transparency, accuracy, usability and meaningful visualization. Potential data inconsistencies are highlighted rather than silently corrected, allowing users to inspect the original filing information and understand the processing decisions.

## Future Enhancements

- Multi-company comparison
- Downloadable financial reports
- Advanced financial trend analysis
- Corporate filing API integration

## Developer

**Aditee Pradeep Dhondge**

B.Tech Computer Engineering  
MIT ADT University, Pune

Developed as part of the FileSure technical assignment.