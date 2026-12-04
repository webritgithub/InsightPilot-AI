
import { Search, Bell } from "lucide-react";
import { useLocation } from "react-router-dom";

import "./Header.css";


function Header() {

  const location = useLocation();

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/assistant": "AI Assistant",
    "/data-explorer": "Data Explorer",
    "/history": "Query History",
    "/settings": "Settings"
  };

  const currentTitle =
    pageTitles[location.pathname] || "Dashboard";

  return (
    <header className="header">

      {/* Page Information */}
      <div>
        <div className="header-title">
          {currentTitle}
        </div>

        <div className="header-subtitle">
          Welcome to InsightPilot AI
        </div>
      </div>


      {/* Header Actions */}
      <div className="header-actions">

        <div className="header-search">
          <Search size={17} color="#9ca3af" />

          <input
            type="text"
            placeholder="Search anything..."
          />
        </div>

        <button
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="header-profile">
          <div className="header-avatar">
            U
          </div>
        </div>

      </div>

    </header>
  );

}

export default Header;
