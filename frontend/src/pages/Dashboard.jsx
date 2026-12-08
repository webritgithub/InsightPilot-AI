
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Plot from "react-plotly.js";

import { getDashboardStats } from "../services/api";

import {
  IndianRupee,
  ShoppingCart,
  Package,
  MapPin,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  BarChart3,
  Database,
  Activity,
  Zap,
  TrendingUp,
  CircleCheck,
  PieChart,
  CalendarDays
} from "lucide-react";

import "./Dashboard.css";


function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}


function formatCompactCurrency(value) {
  const amount = Number(value || 0);

  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }

  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }

  return `₹${amount.toLocaleString("en-IN")}`;
}


function formatMonth(month) {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) {
    return month || "Unknown";
  }

  const [year, monthNumber] = month.split("-");

  const date = new Date(
    Number(year),
    Number(monthNumber) - 1,
    1
  );

  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric"
  });
}


function EmptyChart({ message }) {
  return (
    <div className="dashboard-chart-empty">
      <BarChart3 size={27} />
      <p>{message || "No data available for this chart."}</p>
    </div>
  );
}


function DashboardChart({
  title,
  subtitle,
  icon: Icon,
  children,
  className = ""
}) {
  return (
    <article className={`dashboard-chart-card ${className}`}>
      <div className="dashboard-chart-header">
        <div className="dashboard-chart-heading">
          <div className="dashboard-chart-icon">
            <Icon size={18} />
          </div>

          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-chart-body">
        {children}
      </div>
    </article>
  );
}


function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    async function loadDashboardStats() {
      try {
        setLoading(true);
        setError("");

        const data = await getDashboardStats();

        setStats(data);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          "Unable to load dashboard statistics. Please check the backend server."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboardStats();
  }, []);


  const openAssistant = (question = "") => {
    navigate("/assistant", {
      state: question
        ? { initialQuestion: question }
        : {}
    });
  };


  if (loading) {
    return (
      <div className="dashboard-state">
        <div className="dashboard-loader" />
        <p>Preparing your business overview...</p>
      </div>
    );
  }


  if (error) {
    return (
      <div className="dashboard-state dashboard-error">
        <Database size={28} />
        <h2>Dashboard unavailable</h2>
        <p>{error}</p>
      </div>
    );
  }


  // ----------------------------------
  // KPI DATA
  // ----------------------------------

  const formattedRevenue = formatCurrency(
    stats?.total_revenue
  );


  const dashboardStats = [
    {
      title: "Total Revenue",
      value: formattedRevenue,
      description: "Revenue across all regions",
      icon: IndianRupee,
      theme: "revenue"
    },
    {
      title: "Total Orders",
      value: Number(
        stats?.total_orders ?? 0
      ).toLocaleString("en-IN"),
      description: "Recorded sales entries",
      icon: ShoppingCart,
      theme: "orders"
    },
    {
      title: "Products Sold",
      value: Number(
        stats?.products_sold ?? 0
      ).toLocaleString("en-IN"),
      description: "Total units sold",
      icon: Package,
      theme: "products"
    },
    {
      title: "Active Regions",
      value: Number(
        stats?.active_regions ?? 0
      ).toLocaleString("en-IN"),
      description: "Regions with recorded sales",
      icon: MapPin,
      theme: "regions"
    }
  ];


  // ----------------------------------
  // CHART DATA
  // ----------------------------------

  const regionData = Array.isArray(stats?.revenue_by_region)
    ? stats.revenue_by_region
    : [];

  const categoryData = Array.isArray(stats?.revenue_by_category)
    ? stats.revenue_by_category
    : [];

  const monthlyData = Array.isArray(stats?.monthly_revenue)
    ? stats.monthly_revenue
    : [];


  const regionNames = regionData.map(
    (item) => item.region
  );

  const regionRevenue = regionData.map(
    (item) => Number(item.revenue || 0)
  );

  const regionPercentages = regionData.map(
    (item) => Number(item.percentage || 0)
  );


  const categoryNames = categoryData.map(
    (item) => item.category
  );

  const categoryRevenue = categoryData.map(
    (item) => Number(item.revenue || 0)
  );


  const monthlyLabels = monthlyData.map(
    (item) => formatMonth(item.month)
  );

  const monthlyRevenue = monthlyData.map(
    (item) => Number(item.revenue || 0)
  );


  // ----------------------------------
  // PLOTLY COMMON SETTINGS
  // ----------------------------------

  const commonLayout = {
    autosize: true,
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    font: {
      family: "Inter, sans-serif",
      color: "#8791a5",
      size: 11
    },
    margin: {
      l: 55,
      r: 20,
      t: 20,
      b: 45
    },
    showlegend: false,
    hoverlabel: {
      bgcolor: "#242347",
      bordercolor: "#242347",
      font: {
        color: "#ffffff",
        family: "Inter, sans-serif"
      }
    }
  };


  const plotConfig = {
    responsive: true,
    displayModeBar: false
  };


  // ----------------------------------
  // QUICK QUESTIONS
  // ----------------------------------

  const quickQuestions = [
    {
      icon: TrendingUp,
      title: "Revenue analysis",
      description: "Analyze my total business revenue",
      question:
        "Analyze my total revenue and summarize the key findings."
    },
    {
      icon: BarChart3,
      title: "Regional performance",
      description: "Compare revenue across regions",
      question:
        "Compare total revenue across all regions."
    },
    {
      icon: Package,
      title: "Product analysis",
      description: "Explore product sales performance",
      question:
        "Analyze product sales and identify the top-selling products."
    }
  ];


  return (
    <div className="dashboard">

      {/* HERO */}

      <section className="dashboard-hero">
        <div className="dashboard-hero-content">

          <div className="dashboard-eyebrow">
            <span className="dashboard-live-dot" />
            BUSINESS INTELLIGENCE WORKSPACE
          </div>

          <h1>
            Your business,
            <span> understood better.</span>
          </h1>

          <p>
            Monitor performance, explore your data and uncover
            meaningful business insights with InsightPilot AI.
          </p>

        </div>


        <div className="dashboard-hero-action">

          <div className="dashboard-hero-icon">
            <Sparkles size={25} />
          </div>

          <div>
            <span>Powered by AI</span>
            <strong>InsightPilot Assistant</strong>
          </div>

          <button
            className="dashboard-primary-button"
            onClick={() => openAssistant()}
          >
            Open Assistant
            <ArrowRight size={16} />
          </button>

        </div>
      </section>


      {/* BUSINESS OVERVIEW */}

      <section className="dashboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="dashboard-overline">
              AT A GLANCE
            </span>

            <h2>Business overview</h2>

            <p>
              Your current business performance at a glance.
            </p>
          </div>

          <div className="dashboard-data-status">
            <CircleCheck size={15} />
            Connected data
          </div>

        </div>


        <div className="stats-grid">

          {dashboardStats.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                className={`stat-card stat-${stat.theme}`}
                key={stat.title}
              >

                <div className="stat-card-header">

                  <div className="stat-icon">
                    <Icon size={21} strokeWidth={2} />
                  </div>

                  <ArrowUpRight
                    className="stat-arrow"
                    size={19}
                  />

                </div>


                <div className="stat-card-info">

                  <span className="stat-title">
                    {stat.title}
                  </span>

                  <h3>{stat.value}</h3>

                  <p>{stat.description}</p>

                </div>

              </article>
            );
          })}

        </div>

      </section>


      {/* ANALYTICS CHARTS */}

      <section className="dashboard-section dashboard-analytics-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="dashboard-overline">
              DATA VISUALIZATION
            </span>

            <h2>Business analytics</h2>

            <p>
              Explore revenue trends and performance across your business.
            </p>
          </div>

          <div className="dashboard-chart-period">
            <Activity size={15} />
            Based on available sales data
          </div>

        </div>


        <div className="dashboard-charts-grid">

          {/* REVENUE BY REGION */}

          <DashboardChart
            title="Revenue by region"
            subtitle="Compare revenue generated across regions"
            icon={BarChart3}
          >

            {regionData.length > 0 ? (

              <Plot
                data={[
                  {
                    type: "bar",
                    orientation: "h",
                    x: regionRevenue,
                    y: regionNames,
                    marker: {
                      color: [
                        "#6659df",
                        "#8b80ed",
                        "#b3aafa",
                        "#d0cafa"
                      ],
                      borderRadius: 7
                    },
                    text: regionRevenue.map(
                      (value) => formatCompactCurrency(value)
                    ),
                    textposition: "outside",
                    textfont: {
                      size: 11,
                      color: "#667085"
                    },
                    cliponaxis: false,
                    hovertemplate:
                      "%{y}<br>Revenue: ₹%{x:,.0f}<extra></extra>"
                  }
                ]}
                layout={{
                  ...commonLayout,
                  height: 300,
                  margin: {
                    l: 105,
                    r: 65,
                    t: 15,
                    b: 35
                  },
                  xaxis: {
                    showgrid: true,
                    gridcolor: "#edf0f6",
                    zeroline: false,
                    tickprefix: "₹",
                    tickformat: "~s",
                    fixedrange: true
                  },
                  yaxis: {
                    showgrid: false,
                    automargin: true,
                    fixedrange: true,
                    autorange: "reversed"
                  }
                }}
                config={plotConfig}
                useResizeHandler
                style={{
                  width: "100%",
                  height: "300px"
                }}
              />

            ) : (
              <EmptyChart message="No regional revenue data available." />
            )}

          </DashboardChart>


          {/* REGIONAL DISTRIBUTION */}

          <DashboardChart
            title="Revenue distribution"
            subtitle="Share of revenue contributed by each region"
            icon={PieChart}
          >

            {regionData.length > 0 ? (

              <Plot
                data={[
                  {
                    type: "pie",
                    labels: regionNames,
                    values: regionRevenue,
                    hole: 0.69,
                    sort: false,
                    direction: "clockwise",
                    marker: {
                      colors: [
                        "#6659df",
                        "#9185ed",
                        "#c0b8fa",
                        "#ddd8ff"
                      ],
                      line: {
                        color: "#ffffff",
                        width: 4
                      }
                    },
                    textinfo: "none",
                    hovertemplate:
                      "%{label}<br>Revenue: ₹%{value:,.0f}<br>Share: %{percent}<extra></extra>",
                    showlegend: true
                  }
                ]}
                layout={{
                  ...commonLayout,
                  height: 300,
                  margin: {
                    l: 10,
                    r: 10,
                    t: 10,
                    b: 10
                  },
                  showlegend: true,
                  legend: {
                    orientation: "h",
                    x: 0.5,
                    xanchor: "center",
                    y: -0.05,
                    font: {
                      size: 10,
                      color: "#7d879b"
                    }
                  },
                  annotations: [
                    {
                      text: "Total<br><b>Revenue</b>",
                      x: 0.5,
                      y: 0.5,
                      showarrow: false,
                      font: {
                        size: 12,
                        color: "#7d879b"
                      }
                    }
                  ]
                }}
                config={plotConfig}
                useResizeHandler
                style={{
                  width: "100%",
                  height: "300px"
                }}
              />

            ) : (
              <EmptyChart message="No regional distribution data available." />
            )}

          </DashboardChart>


          {/* CATEGORY PERFORMANCE */}

          <DashboardChart
            title="Category performance"
            subtitle="Revenue generated by product category"
            icon={Package}
          >

            {categoryData.length > 0 ? (

              <Plot
                data={[
                  {
                    type: "bar",
                    x: categoryNames,
                    y: categoryRevenue,
                    marker: {
                      color: [
                        "#269b83",
                        "#68c5ae",
                        "#a0ddcc",
                        "#c9eee3"
                      ],
                      line: {
                        width: 0
                      }
                    },
                    text: categoryRevenue.map(
                      (value) => formatCompactCurrency(value)
                    ),
                    textposition: "outside",
                    cliponaxis: false,
                    hovertemplate:
                      "%{x}<br>Revenue: ₹%{y:,.0f}<extra></extra>"
                  }
                ]}
                layout={{
                  ...commonLayout,
                  height: 300,
                  margin: {
                    l: 60,
                    r: 25,
                    t: 25,
                    b: 55
                  },
                  xaxis: {
                    showgrid: false,
                    fixedrange: true,
                    automargin: true
                  },
                  yaxis: {
                    showgrid: true,
                    gridcolor: "#edf0f6",
                    zeroline: false,
                    tickprefix: "₹",
                    tickformat: "~s",
                    fixedrange: true
                  }
                }}
                config={plotConfig}
                useResizeHandler
                style={{
                  width: "100%",
                  height: "300px"
                }}
              />

            ) : (
              <EmptyChart message="No category performance data available." />
            )}

          </DashboardChart>


          {/* MONTHLY REVENUE */}

          <DashboardChart
            title="Monthly revenue trend"
            subtitle="Track revenue changes over time"
            icon={CalendarDays}
          >

            {monthlyData.length > 0 ? (

              <Plot
                data={[
                  {
                    type: "scatter",
                    mode: "lines+markers",
                    x: monthlyLabels,
                    y: monthlyRevenue,
                    line: {
                      color: "#6659df",
                      width: 3,
                      shape: "spline"
                    },
                    marker: {
                      color: "#6659df",
                      size: 8,
                      line: {
                        color: "#ffffff",
                        width: 2
                      }
                    },
                    fill: "tozeroy",
                    fillcolor: "rgba(102, 89, 223, 0.09)",
                    hovertemplate:
                      "%{x}<br>Revenue: ₹%{y:,.0f}<extra></extra>"
                  }
                ]}
                layout={{
                  ...commonLayout,
                  height: 300,
                  margin: {
                    l: 65,
                    r: 25,
                    t: 25,
                    b: 50
                  },
                  xaxis: {
                    showgrid: false,
                    fixedrange: true
                  },
                  yaxis: {
                    showgrid: true,
                    gridcolor: "#edf0f6",
                    zeroline: false,
                    tickprefix: "₹",
                    tickformat: "~s",
                    fixedrange: true
                  }
                }}
                config={plotConfig}
                useResizeHandler
                style={{
                  width: "100%",
                  height: "300px"
                }}
              />

            ) : (
              <EmptyChart message="No monthly revenue data available." />
            )}

          </DashboardChart>

        </div>

      </section>


      {/* AI ANALYST */}

      <section className="dashboard-ai-section">

        <div className="dashboard-ai-content">

          <div className="dashboard-ai-label">
            <Sparkles size={15} />
            YOUR AI ANALYST
          </div>

          <h2>
            Turn business data into
            <span> actionable insights.</span>
          </h2>

          <p>
            Ask questions in natural language. InsightPilot AI
            can inspect your database, analyze results and
            create interactive visualizations.
          </p>

          <button
            className="dashboard-ai-button"
            onClick={() => openAssistant()}
          >
            Start analyzing
            <ArrowRight size={17} />
          </button>

        </div>


        <div className="dashboard-ai-visual">

          <div className="ai-visual-orbit orbit-one" />
          <div className="ai-visual-orbit orbit-two" />

          <div className="ai-visual-center">
            <Sparkles size={37} />
          </div>

          <div className="ai-floating-icon ai-floating-one">
            <BarChart3 size={19} />
          </div>

          <div className="ai-floating-icon ai-floating-two">
            <Database size={19} />
          </div>

          <div className="ai-floating-icon ai-floating-three">
            <Activity size={19} />
          </div>

        </div>

      </section>


      {/* QUICK ANALYSIS */}

      <section className="dashboard-section dashboard-quick-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="dashboard-overline">
              GET STARTED
            </span>

            <h2>Explore your business data</h2>

            <p>
              Choose a question to begin your analysis.
            </p>
          </div>

        </div>


        <div className="quick-analysis-grid">

          {quickQuestions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                className="quick-analysis-card"
                key={item.title}
                onClick={() => openAssistant(item.question)}
              >

                <div className="quick-analysis-icon">
                  <Icon size={20} />
                </div>

                <div className="quick-analysis-text">
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </div>

                <ArrowUpRight
                  className="quick-analysis-arrow"
                  size={18}
                />

              </button>
            );
          })}

        </div>

      </section>


      {/* FOOTER */}

      <footer className="dashboard-footer">

        <div className="dashboard-footer-brand">

          <div className="dashboard-footer-icon">
            <Zap size={15} />
          </div>

          <span>InsightPilot AI</span>

        </div>

        <p>
          Intelligent analytics. Clearer business decisions.
        </p>

      </footer>

    </div>
  );
}


export default Dashboard;
