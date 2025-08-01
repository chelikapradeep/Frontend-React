import React, { useState, useEffect } from 'react';
import { Search, Download, FileText, Users, Calendar, Filter } from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './Reports.css';

const API_BASE = 'http://localhost:5050';

const Reports = () => {
  const [searchParams, setSearchParams] = useState({
    planName: '',
    planStatus: '',
    planStartDate: '',
    planEndDate: '',
  });
  const [searchResults, setSearchResults] = useState([]);
  const [planNames, setPlanNames] = useState([]);
  const [planStatuses, setPlanStatuses] = useState([]);
  const [activeAction, setActiveAction] = useState(null); // 'search', 'excel', 'pdf', or null
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPlansAndStatuses() {
      try {
        console.log('Fetching plan names and statuses...');
        const [namesRes, statusesRes] = await Promise.all([
          fetch(`${API_BASE}/api/reports/plans`),
          fetch(`${API_BASE}/api/reports/plan-statuses`),
        ]);
        
        console.log('Plan names response status:', namesRes.status);
        console.log('Plan statuses response status:', statusesRes.status);
        
        if (!namesRes.ok || !statusesRes.ok) {
          throw new Error(`HTTP error! Plans: ${namesRes.status}, Statuses: ${statusesRes.status}`);
        }
        
        const planNamesData = await namesRes.json();
        const planStatusesData = await statusesRes.json();
        
        console.log('Plan names data:', planNamesData);
        console.log('Plan statuses data:', planStatusesData);
        
        setPlanNames(Array.isArray(planNamesData) ? planNamesData : []);
        setPlanStatuses(Array.isArray(planStatusesData) ? planStatusesData : []);
      } catch (e) {
        console.error('Error fetching plans and statuses:', e);
        setPlanNames([]);
        setPlanStatuses([]);
        setError(`Error fetching plan names/statuses: ${e.message}`);
      }
    }
    
    fetchPlansAndStatuses();
    searchRecords({});
    // eslint-disable-next-line
  }, []);

  async function searchRecords(params) {
    setActiveAction('search');
    setError(null);
    try {
      const url = new URL(`${API_BASE}/api/reports/search`);
      
      // Add parameters directly to URL as per API spec
      Object.entries(params).forEach(([key, val]) => {
        if (val) url.searchParams.set(key, val);
      });
      
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setSearchResults(Array.isArray(data) ? data : []);
      setCurrentPage(1);
    } catch (e) {
      setError('Failed to fetch report data.');
      setSearchResults([]);
    } finally {
      setActiveAction(null);
    }
  }

  const handleInputChange = (field, value) => {
    setSearchParams((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSearch = () => {
    searchRecords(searchParams);
  };

  async function handleDownload(format) {
    setActiveAction(format);
    setError(null);
    try {
      const endpoint =
        format === 'excel'
          ? '/api/reports/download/excel'
          : '/api/reports/download/pdf';
      
      // Create request body according to SearchRequest schema
      const requestBody = {
        planName: searchParams.planName || undefined,
        planStatus: searchParams.planStatus || undefined,
        planStartDate: searchParams.planStartDate || undefined,
        planEndDate: searchParams.planEndDate || undefined
      };
      
      // Remove undefined values
      Object.keys(requestBody).forEach(key => 
        requestBody[key] === undefined && delete requestBody[key]
      );
      
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const filename = `insurance-report.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
      a.remove();
    } catch (e) {
      setError(`Failed to download report.`);
    } finally {
      setActiveAction(null);
    }
  }

  // Updated filtering to match API response structure
  const filteredResults = searchResults.filter(
    (item) =>
      !searchTerm ||
      item?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item?.planName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item?.planStatus?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item?.ssn?.toString().includes(searchTerm)
  );
  const totalEntries = filteredResults.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / entriesPerPage));
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const currentEntries = filteredResults.slice(startIndex, endIndex);

  return (
    <div
      className="container-fluid py-4 bg-light min-vh-100 rounded-4 reports-container"
      style={{ minWidth: '1200px', overflowX: 'auto' }}
    >
      <div className="mx-auto" style={{ maxWidth: '1600px' }}>
        <h1 className="fs-2 fw-bold text-dark mb-4">Reports</h1>
        {!!error && <div className="alert alert-danger">{error}</div>}

        {/* Search Filters */}
        <div className="bg-white rounded shadow-sm p-4 mb-4">
          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <label className="form-label fw-medium">Plan Name</label>
              <select
                value={searchParams.planName}
                onChange={(e) => handleInputChange('planName', e.target.value)}
                className="form-select"
              >
                <option value="">-Plan Name-</option>
                {planNames.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label fw-medium">Plan Status</label>
              <select
                value={searchParams.planStatus}
                onChange={(e) => handleInputChange('planStatus', e.target.value)}
                className="form-select"
              >
                <option value="">-Plan Status-</option>
                {planStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label fw-medium">Start Date</label>
              <input
                type="date"
                value={searchParams.planStartDate}
                onChange={(e) =>
                  handleInputChange('planStartDate', e.target.value)
                }
                className="form-control"
                placeholder="yyyy-mm-dd"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label fw-medium">End Date</label>
              <input
                type="date"
                value={searchParams.planEndDate}
                onChange={(e) =>
                  handleInputChange('planEndDate', e.target.value)
                }
                className="form-control"
                placeholder="yyyy-mm-dd"
              />
            </div>
          </div>
          <button
            onClick={handleSearch}
            disabled={activeAction === 'search'}
            className="btn btn-primary d-inline-flex align-items-center gap-2 fw-medium"
          >
            {activeAction === 'search' ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Searching...
              </>
            ) : (
              <>
                <Search size={16} className="me-2" />
                Search
              </>
            )}
          </button>
        </div>

        {/* Results Table */}
        <div className="bg-white rounded shadow-sm mb-4">
          {/* Table Controls */}
          <div className="p-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="text-secondary small">Show</span>
              <select
                value={entriesPerPage}
                onChange={(e) => setEntriesPerPage(Number(e.target.value))}
                className="form-select form-select-sm w-auto"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-secondary small">entries</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="text-secondary small">Search:</span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-control form-control-sm w-auto"
                placeholder="Search..."
              />
            </div>
          </div>
          {/* Table - Updated to match API response structure */}
          <div className="table-responsive">
            <table className="table table-hover table-bordered mb-0 align-middle">
              <thead className="table-light">
                <tr>
                  <th>S.NO</th>
                  <th>Name</th>
                  <th>SSN</th>
                  <th>Plan Name</th>
                  <th>Plan Status</th>
                </tr>
              </thead>
              <tbody>
                {currentEntries.map((entry, index) => (
                  <tr key={index}>
                    <td>{startIndex + index + 1}</td>
                    <td>{entry.name || 'N/A'}</td>
                    <td>{entry.ssn || 'N/A'}</td>
                    <td>{entry.planName || 'N/A'}</td>
                    <td>
                      <span className={`badge ${
                        entry.planStatus === 'Active' ? 'bg-success' :
                        entry.planStatus === 'Inactive' ? 'bg-danger' :
                        entry.planStatus === 'Pending' ? 'bg-warning' :
                        'bg-secondary'
                      }`}>
                        {entry.planStatus || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
                {currentEntries.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-3">
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {/* Table Footer */}
          <div className="p-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="small text-secondary">
              Showing {totalEntries === 0 ? 0 : startIndex + 1} to{' '}
              {Math.min(endIndex, totalEntries)} of {totalEntries} entries
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="btn btn-outline-secondary btn-sm"
              >
                Previous
              </button>
              <span className="btn btn-primary btn-sm disabled">
                {currentPage}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="btn btn-outline-secondary btn-sm"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Download Buttons */}
        <div className="my-4 d-flex gap-3 flex-wrap">
          <button
            onClick={() => handleDownload('excel')}
            disabled={activeAction === 'excel'}
            className="btn btn-success d-inline-flex align-items-center gap-2 fw-medium"
          >
            {activeAction === 'excel' ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Downloading...
              </>
            ) : (
              <>
                <Download size={18} />
                Download Excel
              </>
            )}
          </button>
          <button
            onClick={() => handleDownload('pdf')}
            disabled={activeAction === 'pdf'}
            className="btn btn-danger d-inline-flex align-items-center gap-2 fw-medium"
          >
            {activeAction === 'pdf' ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Downloading...
              </>
            ) : (
              <>
                <FileText size={18} />
                Download PDF
              </>
            )}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="row g-4 my-3">
          <div className="col-md-4">
            <div className="bg-white rounded shadow-sm p-4 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-primary bg-opacity-10 rounded-circle p-3">
                  <Users size={28} className="text-primary" />
                </div>
                <div>
                  <div className="fw-semibold text-dark">Total Records</div>
                  <div className="fs-4 fw-bold text-primary">
                    {totalEntries}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-white rounded shadow-sm p-4 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-success bg-opacity-10 rounded-circle p-3">
                  <Filter size={28} className="text-success" />
                </div>
                <div>
                  <div className="fw-semibold text-dark">Active Filters</div>
                  <div className="fs-4 fw-bold text-success">
                    {Object.values(searchParams).filter((v) => v).length}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-white rounded shadow-sm p-4 h-100">
              <div className="d-flex align-items-center gap-3">
                <div className="bg-secondary bg-opacity-10 rounded-circle p-3">
                  <Calendar size={28} style={{ color: '#8b5cf6' }} />
                </div>
                <div>
                  <div className="fw-semibold text-dark">Last Updated</div>
                  <div className="small text-secondary">Just now</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;