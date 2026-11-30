import { useEffect, useState } from "react";
import {
  getDashboardSummary,
  getOccupancyHistory,
} from "../../services/dashboard";
import type {
  DashboardSummary,
  OccupancySnapshot,
} from "../../services/dashboard";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Warehouse,
  Package,
  CheckCircle2,
  Activity,
} from "lucide-react";
import "./Dashboard.css";

export default function Dashboard() {
  const [summary, setSummary] =
    useState<DashboardSummary | null>(null);

  const [history, setHistory] =
    useState<OccupancySnapshot[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    let isFetching = false;

    const fetchDashboard = async () => {
      if (isFetching) return;

      isFetching = true;

      try {
        const [summaryResult, historyResult] =
          await Promise.allSettled([
            getDashboardSummary(),
            getOccupancyHistory(),
          ]);

        if (!isMounted) return;

        if (summaryResult.status === "fulfilled") {
          setSummary(summaryResult.value);
        }

        if (historyResult.status === "fulfilled") {
          setHistory(historyResult.value);
        }

        if (
          summaryResult.status === "rejected" ||
          historyResult.status === "rejected"
        ) {
          setError(
            "Some dashboard information could not be loaded."
          );
        } else {
          setError("");
        }
      } catch {
        if (isMounted) {
          setError("Unable to load dashboard information.");
        }
      } finally {
        isFetching = false;

        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    const interval = setInterval(fetchDashboard, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <main className="dashboard-page">
        <p className="dashboard-message">
          Loading dashboard...
        </p>
      </main>
    );
  }

  if (error && !summary) {
    return (
      <main className="dashboard-page">
        <p className="dashboard-error" role="alert">
          {error}
        </p>
      </main>
    );
  }

  if (!summary) {
    return (
      <main className="dashboard-page">
        <p className="dashboard-message">
          No dashboard data available.
        </p>
      </main>
    );
  }

  const cards = [
    {
      title: "Total Locations",
      value: summary.total_locations,
      icon: Warehouse,
      color: "blue",
      description: "Storage locations",
    },
    {
      title: "Occupied Locations",
      value: summary.occupied_count,
      icon: Package,
      color: "red",
      description: "Currently occupied",
    },
    {
      title: "Free Locations",
      value: summary.free_count,
      icon: CheckCircle2,
      color: "green",
      description: "Available for storage",
    },
  ];

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">
            OVERVIEW
          </span>
          <h1>Dashboard</h1>
          <p>
            Monitor your warehouse activity and occupancy.
          </p>
        </div>

        <div className="dashboard-live">
          <span className="live-dot" />
          Live updates
        </div>
      </header>

      {error && (
        <p className="dashboard-error" role="alert">
          {error}
        </p>
      )}

      <section className="dashboard-stats">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="stat-card" key={card.title}>
              <div className="stat-card-top">
                <span className="stat-title">
                  {card.title}
                </span>

                <span className={`stat-icon ${card.color}`}>
                  <Icon size={19} />
                </span>
              </div>

              <h2>{card.value}</h2>
              <p>{card.description}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-chart-panel">
        <div className="chart-header">
          <div>
            <div className="chart-title-row">
              <Activity size={19} />
              <h2>Occupancy History</h2>
            </div>

            <p>
              Warehouse occupancy over the last seven days
            </p>
          </div>

          <span className="chart-period">
            Last 7 days
          </span>
        </div>

        {history.length === 0 ? (
          <p className="dashboard-message">
            No occupancy history available yet.
          </p>
        ) : (
          <div className="dashboard-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={history}
                margin={{
                  top: 15,
                  right: 15,
                  left: 0,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  stroke="#E8ECF2"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tick={{ fill: "#687589", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickMargin={12}
                />

                <YAxis
                  allowDecimals={false}
                  domain={[0, 24]}
                  tick={{ fill: "#687589", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={35}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "10px",
                    color: "#243247",
                  }}
                />

                <Legend
                  verticalAlign="top"
                  align="right"
                  height={40}
                  wrapperStyle={{ fontSize: "12px" }}
                />

                <Line
                  type="monotone"
                  dataKey="occupied_count"
                  name="Occupied"
                  stroke="#C65B5B"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#C65B5B" }}
                  activeDot={{ r: 6 }}
                />

                <Line
                  type="monotone"
                  dataKey="free_count"
                  name="Free"
                  stroke="#268568"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#268568" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </main>
  );
}