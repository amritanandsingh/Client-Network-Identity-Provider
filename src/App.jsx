import React from "react";
import "./App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";
import DataExplorer from "./DataExplorer";
import Transaction from "./Transaction";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="dx-header">
          <h1 className="dx-title">Network IDP Tools</h1>
          <nav className="dx-nav">
            <NavLink to="/browse" className="dx-navlink">
              Browse JSON
            </NavLink>
            <NavLink to="/transaction" className="dx-navlink">
              Transaction
            </NavLink>
          </nav>
        </header>

        <main className="dx-main">
          <Routes>
            <Route path="/" element={<Navigate to="/browse" replace />} />
            <Route path="/browse" element={<DataExplorer />} />
            <Route path="/transaction" element={<Transaction />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
