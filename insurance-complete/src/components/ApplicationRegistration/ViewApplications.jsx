import React, { useState, useEffect } from "react";
import ReactPaginate from "react-paginate";
import "./ViewApplications.css";
import "bootstrap/dist/css/bootstrap.min.css";

function ViewApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  useEffect(() => {
    setLoading(true);
    fetch("http://localhost:5053/api/ar/citizens")
      .then((res) => {
        if (!res.ok) throw new Error(`Error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setApplications(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to fetch applications. " + err.message);
        setLoading(false);
      });
  }, []);

  const pageCount = Math.ceil(applications.length / itemsPerPage);
  const offset = currentPage * itemsPerPage;
  const currentItems = applications.slice(offset, offset + itemsPerPage);

  const handlePageClick = ({ selected }) => setCurrentPage(selected);

  return (
    <div className="view-applications-wrapper mt-5 mx-3">
      <div className="container desktop-only view-applications">
        {/* Bootstrap container just like CreateApplication */}
        <h2 className="mb-4">View Applications</h2>
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : currentItems.length === 0 ? (
          <div>No applications found.</div>
        ) : (
          <>
            <table className="table table-striped table-bordered">
              <thead className="table-dark">
                <tr>
                  <th style={{ width: "5rem" }}>#</th>
                  <th style={{ width: "10rem" }}>Full Name</th>
                  <th style={{ width: "20%" }}>State</th>
                  <th style={{ width: "30rem" }}>Email</th>
                  <th style={{ width: "10rem" }}>Mobile</th>
                  <th style={{ width: "15%" }}>Gender</th>
                  <th style={{ width: "15%" }}>DOB</th>
                  <th style={{ width: "10rem" }}>SSN</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((app, index) => (
                  <tr key={app.citizenApplicationId}>
                    <td>{offset + index + 1}</td>
                    <td>{app.citizenName}</td>
                    <td>{app.citizenState}</td>
                    <td>{app.citizenEmail}</td>
                    <td>{app.citizenMobile}</td>
                    <td>{app.citizenGender}</td>
                    <td>{app.citizenDateOfBirth}</td>
                    <td>{app.citizenSsn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ReactPaginate
              breakLabel="..."
              nextLabel="Next >"
              onPageChange={handlePageClick}
              pageRangeDisplayed={3}
              pageCount={pageCount}
              previousLabel="< Prev"
              containerClassName="pagination justify-content-end"
              pageClassName="page-item"
              pageLinkClassName="page-link"
              previousClassName="page-item"
              previousLinkClassName="page-link"
              nextClassName="page-item"
              nextLinkClassName="page-link"
              activeClassName="active"
              forcePage={currentPage}
            />
          </>
        )}
      </div>
      <div className="mobile-warning text-center">
        <p>This page is available on desktop only.</p>
      </div>
    </div>
  );
}

export default ViewApplications;