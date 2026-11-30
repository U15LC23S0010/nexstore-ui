import { useEffect, useState } from "react";
import { getShuttles } from "../../services/shuttle";
import type { Shuttle } from "../../services/shuttle";
import {
  Truck,
  BatteryCharging,
  Activity,
  RefreshCw,
  Zap,
} from "lucide-react";
import "./ShuttleStatus.css";

export default function ShuttleStatus() {
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchShuttles = async () => {
      try {
        const data = await getShuttles();

        if (isMounted) {
          setShuttles(data);
          setError("");
        }
      } catch {
        if (isMounted) {
          setError("Unable to load shuttle information.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchShuttles();

    const interval = setInterval(fetchShuttles, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  if (loading) {
    return (
      <main className="shuttle-page">
        <div className="shuttle-state">
          <RefreshCw size={21} className="shuttle-loading-icon" />
          Loading shuttle information...
        </div>
      </main>
    );
  }

  if (error && shuttles.length === 0) {
    return (
      <main className="shuttle-page">
        <p className="shuttle-error" role="alert">{error}</p>
      </main>
    );
  }

  return (
    <main className="shuttle-page">
      <header className="shuttle-header">
        <div>
          <span className="shuttle-eyebrow">FLEET OVERVIEW</span>
          <h1>Shuttle Status</h1>
          <p>Monitor warehouse shuttle status and battery levels.</p>
        </div>

        <div className="shuttle-live">
          <span className="shuttle-live-dot" />
          Live monitoring
        </div>
      </header>

      {error && (
        <p className="shuttle-error" role="alert">{error}</p>
      )}

      <section className="shuttle-overview">
        <div className="shuttle-overview-icon">
          <Truck size={23} />
        </div>
        <div>
          <span>Registered Shuttles</span>
          <strong>{shuttles.length}</strong>
        </div>
      </section>

      {shuttles.length === 0 ? (
        <div className="shuttle-empty">
          <Truck size={34} />
          <h2>No shuttles found</h2>
          <p>No shuttle records are currently available.</p>
        </div>
      ) : (
        <section className="shuttle-list">
          {shuttles.map((shuttle) => {
            const battery = Math.min(
              100,
              Math.max(0, shuttle.battery_percentage)
            );

            const status = shuttle.status.toUpperCase();

            const statusClass =
            status === "IDLE"
            ? "idle"
            : ["MOVING", "CHARGING"].includes(status)
            ? "active"
            : "other";

            const batteryClass =
              battery <= 20 ? "low" : battery <= 50 ? "medium" : "good";

            return (
              <article className="shuttle-card" key={shuttle.id}>
                <div className="shuttle-card-header">
                  <div className="shuttle-identity">
                    <div className="shuttle-icon">
                      <Truck size={24} />
                    </div>
                    <div>
                      <span className="shuttle-card-label">SHUTTLE IDENTIFIER</span>
                      <h2>{shuttle.identifier}</h2>
                    </div>
                  </div>

                  <span className={`shuttle-status ${statusClass}`}>
                    <span />
                    {shuttle.status}
                  </span>
                </div>

                <div className="shuttle-divider" />

                <div className="battery-header">
                  <div className="battery-label">
                    <BatteryCharging size={19} />
                    <span>Battery Level</span>
                  </div>
                  <strong className={`battery-value ${batteryClass}`}>
                    {shuttle.battery_percentage}%
                  </strong>
                </div>

                <div
                  className="battery-track"
                  role="progressbar"
                  aria-label={`${shuttle.identifier} battery level`}
                  aria-valuenow={battery}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`battery-fill ${batteryClass}`}
                    style={{ width: `${battery}%` }}
                  />
                </div>

                <div className="battery-footer">
                  <span>0%</span>
                  <span>100%</span>
                </div>

                <div className="shuttle-card-footer">
                  <div>
                    <Activity size={15} />
                    <span>System status</span>
                  </div>
                  <div>
                    <Zap size={15} />
                    <span>Auto-refresh: 5 seconds</span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}