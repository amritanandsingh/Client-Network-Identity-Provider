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
import StreamingApp from "./StreamingApp";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="dx-header">
          <h1 className="dx-title">Network Identity Provider</h1>
          <nav className="dx-nav">
            <NavLink to="/browse" className="dx-navlink">
              View Policy and User Data
            </NavLink>
            <NavLink to="/transaction" className="dx-navlink">
              Banking Application
            </NavLink>
            <NavLink to="/streaming" className="dx-navlink">
              Streaming Application
            </NavLink>
          </nav>
        </header>

        <main className="dx-main">
          <Routes>
            <Route path="/" element={<Navigate to="/browse" replace />} />
            <Route path="/browse" element={<DataExplorer />} />
            <Route path="/transaction" element={<Transaction />} />
            <Route path="/streaming" element={<StreamingApp />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
