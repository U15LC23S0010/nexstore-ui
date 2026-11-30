import { useCallback, useEffect, useRef, useState } from "react";
import {
  getLocations,
  unloadPallet,
} from "../../services/warehouse";
import type { Location } from "../../services/warehouse";
import {
  Warehouse as WarehouseIcon,
  Package,
  MapPin,
  RefreshCw,
  ArrowDownToLine,
  PackagePlus,
} from "lucide-react";
import LoadPallet from "./LoadPallet";
import "./Warehouse.css";

interface CurrentUser {
  role?: string;
}

export default function Warehouse() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] =
    useState<Location | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unloading, setUnloading] = useState(false);
  const [showLoadDialog, setShowLoadDialog] = useState(false);

  const isFetching = useRef(false);
  const isMounted = useRef(false);

  const currentUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("user") || "{}"
      ) as CurrentUser;
    } catch {
      return {};
    }
  })();

  const canUnload = ["ADMIN", "TECHNICIAN"].includes(
    currentUser.role || ""
  );

  const canLoad = ["ADMIN", "TECHNICIAN"].includes(
    currentUser.role || ""
  );

  const refreshLocations = useCallback(async () => {
    if (isFetching.current) return;

    isFetching.current = true;

    try {
      const data = await getLocations();

      if (!isMounted.current) return;

      setLocations(data);
      setError("");

      setSelectedLocation((previous) => {
        if (!previous) return null;

        return (
          data.find((location) => location.id === previous.id) ??
          null
        );
      });
    } catch {
      if (isMounted.current) {
        setError("Unable to load warehouse locations.");
      }
    } finally {
      isFetching.current = false;

      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;

    const initialFetch = window.setTimeout(() => {
      void refreshLocations();
    }, 0);

    const interval = window.setInterval(() => {
      void refreshLocations();
    }, 3000);

    return () => {
      isMounted.current = false;
      window.clearTimeout(initialFetch);
      window.clearInterval(interval);
    };
  }, [refreshLocations]);

  const handleUnload = async () => {
    if (!selectedLocation?.pallet || unloading) return;

    const confirmed = window.confirm(
      `Unload pallet ${selectedLocation.pallet.pallet_number}?`
    );

    if (!confirmed) return;

    setUnloading(true);
    setError("");

    try {
      await unloadPallet(selectedLocation.pallet.id);

      setSelectedLocation(null);

      await refreshLocations();
    } catch {
      setError("Unable to unload pallet. Please try again.");
    } finally {
      setUnloading(false);
    }
  };

  const handlePalletLoaded = () => {
    setShowLoadDialog(false);
    window.alert("Pallet loaded successfully!");
    void refreshLocations();
  };

  const storageLocations = locations.filter(
    (location) => !location.is_transfer_point
  );

  const occupiedCount = storageLocations.filter(
    (location) => location.occupied
  ).length;

  const freeCount = storageLocations.length - occupiedCount;

  if (loading) {
    return (
      <main className="warehouse-page">
        <div className="warehouse-state">
          <RefreshCw size={22} className="loading-icon" />
          <p>Loading warehouse...</p>
        </div>
      </main>
    );
  }

  if (error && locations.length === 0) {
    return (
      <main className="warehouse-page">
        <p className="warehouse-error" role="alert">
          {error}
        </p>
      </main>
    );
  }

  return (
    <main className="warehouse-page">
      <header className="warehouse-header">
        <div>
          <span className="warehouse-eyebrow">
            INVENTORY OVERVIEW
          </span>
          <h1>Warehouse</h1>
          <p>View and manage pallet storage locations.</p>
        </div>

        <div className="warehouse-header-actions">
          {canLoad && (
            <button
              type="button"
              className="warehouse-load-button"
              onClick={() => setShowLoadDialog(true)}
            >
              <PackagePlus size={18} />
              Load Pallet
            </button>
          )}

          <div className="warehouse-refresh">
            <span className="refresh-indicator" />
            Refreshes every 3 seconds
          </div>
        </div>
      </header>

      {error && (
        <p className="warehouse-error" role="alert">
          {error}
        </p>
      )}

      <section className="warehouse-summary">
        <article className="warehouse-summary-card total">
          <div className="summary-icon">
            <WarehouseIcon size={20} />
          </div>
          <div>
            <span>Total storage locations</span>
            <strong>{storageLocations.length}</strong>
          </div>
        </article>

        <article className="warehouse-summary-card occupied">
          <div className="summary-icon">
            <Package size={20} />
          </div>
          <div>
            <span>Occupied locations</span>
            <strong>{occupiedCount}</strong>
          </div>
        </article>

        <article className="warehouse-summary-card free">
          <div className="summary-icon">
            <MapPin size={20} />
          </div>
          <div>
            <span>Free locations</span>
            <strong>{freeCount}</strong>
          </div>
        </article>
      </section>

      <section className="warehouse-workspace">
        <div className="warehouse-grid-panel">
          <div className="warehouse-panel-header">
            <div>
              <h2>Warehouse Layout</h2>
              <p>5 × 5 location map</p>
            </div>

            <span className="location-count">
              {locations.length} locations
            </span>
          </div>

          <div className="warehouse-legend">
            <span>
              <i className="legend-dot transfer-dot" />
              Transfer point
            </span>
            <span>
              <i className="legend-dot occupied-dot" />
              Occupied
            </span>
            <span>
              <i className="legend-dot free-dot" />
              Free
            </span>
          </div>

          <div className="warehouse-grid">
            {locations.map((location) => {
              const statusClass = location.is_transfer_point
                ? "transfer"
                : location.occupied
                  ? "occupied"
                  : "free";

              const isSelected =
                selectedLocation?.id === location.id;

              return (
                <button
                  key={location.id}
                  type="button"
                  className={`location-cell ${statusClass} ${
                    isSelected ? "selected" : ""
                  }`}
                  onClick={() => setSelectedLocation(location)}
                  aria-pressed={isSelected}
                  aria-label={`${location.code}, ${
                    location.is_transfer_point
                      ? "Transfer point"
                      : location.occupied
                        ? "Occupied"
                        : "Free"
                  }`}
                >
                  <strong>{location.code}</strong>
                  <span>
                    {location.is_transfer_point
                      ? "Transfer"
                      : location.occupied
                        ? "Occupied"
                        : "Free"}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="warehouse-grid-note">
            Select a location to view its details.
          </p>
        </div>

        <aside className="location-details-panel">
          <div className="details-panel-header">
            <div>
              <span className="details-eyebrow">
                LOCATION DETAILS
              </span>
              <h2>
                {selectedLocation
                  ? selectedLocation.code
                  : "Select a location"}
              </h2>
            </div>

            <div className="details-header-icon">
              <MapPin size={20} />
            </div>
          </div>

          {!selectedLocation ? (
            <div className="details-empty">
              <div className="empty-icon">
                <WarehouseIcon size={27} />
              </div>
              <h3>No location selected</h3>
              <p>
                Select any cell on the warehouse map to see its
                current status and pallet information.
              </p>
            </div>
          ) : selectedLocation.is_transfer_point ? (
            <div className="details-content">
              <span className="location-status transfer-status">
                Transfer point
              </span>

              <div className="details-info-row">
                <span>Location</span>
                <strong>{selectedLocation.code}</strong>
              </div>

              <p className="details-description">
                This is the warehouse transfer point. Pallets are
                not stored at this location.
              </p>
            </div>
          ) : selectedLocation.pallet ? (
            <div className="details-content">
              <span className="location-status occupied-status">
                Occupied
              </span>

              <div className="pallet-heading">
                <Package size={20} />
                <h3>Pallet Information</h3>
              </div>

              <div className="details-info-row">
                <span>Pallet Number</span>
                <strong>
                  {selectedLocation.pallet.pallet_number}
                </strong>
              </div>

              <div className="details-info-row">
                <span>Barcode</span>
                <strong>{selectedLocation.pallet.barcode}</strong>
              </div>

              <div className="details-info-row">
                <span>Product</span>
                <strong>
                  {selectedLocation.pallet.product_name}
                </strong>
              </div>

              <div className="details-info-row">
                <span>Quantity</span>
                <strong>
                  {selectedLocation.pallet.quantity}
                </strong>
              </div>

              {canUnload && (
                <button
                  type="button"
                  className="unload-button"
                  onClick={handleUnload}
                  disabled={unloading}
                >
                  <ArrowDownToLine size={17} />
                  {unloading ? "Unloading..." : "Unload Pallet"}
                </button>
              )}

              {!canUnload && (
                <p className="read-only-note">
                  You have read-only access to this pallet.
                </p>
              )}
            </div>
          ) : (
            <div className="details-content">
              <span className="location-status free-status">
                Available
              </span>

              <div className="free-location-message">
                <Package size={25} />
                <h3>Location is free</h3>
                <p>
                  No pallet is currently stored at this location.
                </p>
              </div>
            </div>
          )}
        </aside>
      </section>

      {showLoadDialog && canLoad && (
        <LoadPallet
          onClose={() => setShowLoadDialog(false)}
          onLoaded={handlePalletLoaded}
        />
      )}
    </main>
  );
}