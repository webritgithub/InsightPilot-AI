import { useEffect, useState } from "react";
import { getDashboardStats } from "../services/api";
import {
  IndianRupee,
  ShoppingCart,
  Package,
  MapPin,
  ArrowUpRight,
  Sparkles
} from "lucide-react";

import "./Dashboard.css";


function Dashboard() {

  // Store the statistics received from the backend
  const [stats, setStats] = useState(null);

  // Track whether the API request is in progress
  const [loading, setLoading] = useState(true);

  // Store an error if the API request fails
  const [error, setError] = useState("");


  // Fetch dashboard statistics when the page loads
  useEffect(() => {

    async function loadDashboardStats() {

      try {

        const data = await getDashboardStats();

        setStats(data);

      } catch (err) {

        setError("Unable to load dashboard statistics. Please check the backend server.");

      } finally {

        setLoading(false);

      }

    }

    loadDashboardStats();

  }, []);


  // Show loading message while fetching data
  if (loading) {
    return (
      <div className="dashboard">
        <h2>Loading dashboard statistics...</h2>
      </div>
    );
  }


  // Show an error if the API request fails
  if (error) {
    return (
      <div className="dashboard">
        <h2>{error}</h2>
      </div>
    );
  }


  // Format revenue using Indian number formatting
  const formattedRevenue =
    `₹${Number(stats.total_revenue).toLocaleString("en-IN")}`;


  // Create cards using actual backend values
  const dashboardStats = [
    {
      title: "Total Revenue",
      value: formattedRevenue,
      description: "Across all regions",
      icon: IndianRupee
    },
    {
      title: "Total Orders",
      value: stats.total_orders,
      description: "Sales records",
      icon: ShoppingCart
    },
    {
      title: "Products Sold",
      value: stats.products_sold,
      description: "Total quantity",
      icon: Package
    },
    {
      title: "Active Regions",
      value: stats.active_regions,
      description: "Regions with sales",
      icon: MapPin
    }
  ];


  return (
    <div className="dashboard">

      <section className="dashboard-welcome">
        <div>
          <h1>Business Overview</h1>
          <p>
            Monitor your business performance
            and discover insights with AI.
          </p>
        </div>

        <div className="dashboard-date">
          <Sparkles size={16} />
          Powered by InsightPilot AI
        </div>
      </section>


      <section className="stats-grid">

        {dashboardStats.map((stat) => {

          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>

              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="stat-arrow"
                />
              </div>

              <p className="stat-title">
                {stat.title}
              </p>

              <h2>{stat.value}</h2>

              <p className="stat-description">
                {stat.description}
              </p>

            </div>
          );

        })}

      </section>


      <section className="insights-section">

        <div className="section-heading">
          <div>
            <h2>AI Business Insights</h2>
            <p>
              Explore your business data using
              natural language.
            </p>
          </div>
        </div>


        <div className="insights-card">

          <div className="insights-icon">
            <Sparkles size={23} />
          </div>

          <div className="insights-content">
            <h3>Your AI Business Assistant</h3>

            <p>
              Ask questions about revenue, sales,
              products and regional performance.
              InsightPilot AI can analyze your data
              and generate interactive charts.
            </p>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Dashboard;
