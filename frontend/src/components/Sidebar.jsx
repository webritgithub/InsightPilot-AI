
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Bot,
  Database,
  History,
  Settings
} from "lucide-react";

import "./Sidebar.css";


function Sidebar() {

  const navigationItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "AI Assistant",
      path: "/assistant",
      icon: Bot
    },
    {
      name: "Data Explorer",
      path: "/data-explorer",
      icon: Database
    },
    {
      name: "Query History",
      path: "/history",
      icon: History
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings
    }
  ];

  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="sidebar-brand">

        <div className="brand-icon">
          I
        </div>

        <div>
          <div className="brand-name">
            InsightPilot AI
          </div>

          <div className="brand-subtitle">
            Intelligent Business Insights
          </div>
        </div>

      </div>


      {/* Navigation */}
      <div className="sidebar-section-title">
        WORKSPACE
      </div>

      <nav className="sidebar-nav">

        {navigationItems.map((item) => {

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >

              <Icon size={19} />

              <span>{item.name}</span>

            </NavLink>
          );

        })}

      </nav>


      {/* User Profile */}
      <div className="sidebar-footer">

        <div className="sidebar-user">

          <div className="user-avatar">
            U
          </div>

          <div>
            <div className="user-name">
              User
            </div>

            <div className="user-role">
              Business Analyst
            </div>
          </div>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;
