import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import { X, PackagePlus } from "lucide-react";
import {
  getLocations,
  loadPallet,
} from "../../services/warehouse";
import type { Location } from "../../services/warehouse";
import "./LoadPallet.css";

interface LoadPalletProps {
  onClose: () => void;
  onLoaded: () => void;
}

export default function LoadPallet({
  onClose,
  onLoaded,
}: LoadPalletProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [palletNumber, setPalletNumber] = useState("");
  const [barcode, setBarcode] = useState("");
  const [productName, setProductName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchLocations = async () => {
      try {
        const data = await getLocations();

        if (!isMounted) return;

        const availableLocations = data.filter(
          (location) =>
            !location.occupied &&
            !location.is_transfer_point
        );

        setLocations(availableLocations);
      } catch {
        if (isMounted) {
          setError(
            "Unable to load available warehouse locations."
          );
        }
      } finally {
        if (isMounted) {
          setLocationsLoading(false);
        }
      }
    };

    fetchLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [loading, onClose]);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    const trimmedPalletNumber = palletNumber.trim();
    const trimmedBarcode = barcode.trim();
    const trimmedProductName = productName.trim();

    if (
      !trimmedPalletNumber ||
      !trimmedBarcode ||
      !trimmedProductName
    ) {
      setError("All pallet information fields are required.");
      return;
    }

    if (trimmedPalletNumber.length > 50) {
      setError("Pallet number cannot exceed 50 characters.");
      return;
    }

    if (trimmedBarcode.length > 100) {
      setError("Barcode cannot exceed 100 characters.");
      return;
    }

    if (trimmedProductName.length > 200) {
      setError("Product name cannot exceed 200 characters.");
      return;
    }

    const numericQuantity = Number(quantity);

    if (
      !quantity.trim() ||
      !Number.isSafeInteger(numericQuantity) ||
      numericQuantity <= 0
    ) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (!destination) {
      setError("Please select a destination.");
      return;
    }

    setLoading(true);

    try {
      await loadPallet({
        pallet_number: trimmedPalletNumber,
        barcode: trimmedBarcode,
        product_name: trimmedProductName,
        quantity: numericQuantity,
        destination,
      });

      onLoaded();
    } catch (err: unknown) {
      if (axios.isAxiosError<{ error?: string }>(err)) {
        setError(
          err.response?.data?.error ||
          "Unable to load pallet. Please check the entered details."
        );
      } else {
        setError("Unable to load pallet. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="load-dialog-overlay"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <section
        className="load-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="load-dialog-title"
      >
        <header className="load-dialog-header">
          <div>
            <span className="load-eyebrow">
              WAREHOUSE OPERATIONS
            </span>
            <h2 id="load-dialog-title">Load Pallet</h2>
            <p className="load-description">
              Register a pallet and assign an available storage location.
            </p>
          </div>

          <button
            type="button"
            className="load-dialog-close"
            onClick={onClose}
            disabled={loading}
            aria-label="Close load pallet dialog"
          >
            <X size={21} />
          </button>
        </header>

        <div className="load-dialog-content">
          <div className="load-form-panel">
            <div className="load-section-heading">
              <div>
                <h3>Pallet Information</h3>
                <p>Enter the pallet details below.</p>
              </div>

              <span className="load-section-icon">
                <PackagePlus size={22} />
              </span>
            </div>

            <form
              className="load-form"
              onSubmit={handleSubmit}
            >
              <div className="load-field">
                <label htmlFor="pallet-number">
                  Pallet Number
                </label>
                <input
                  id="pallet-number"
                  type="text"
                  maxLength={50}
                  placeholder="Enter pallet number"
                  value={palletNumber}
                  onChange={(e) =>
                    setPalletNumber(e.target.value)
                  }
                  required
                />
              </div>

              <div className="load-field">
                <label htmlFor="barcode">Barcode</label>
                <input
                  id="barcode"
                  type="text"
                  maxLength={100}
                  placeholder="Enter barcode"
                  value={barcode}
                  onChange={(e) =>
                    setBarcode(e.target.value)
                  }
                  required
                />
              </div>

              <div className="load-field">
                <label htmlFor="product-name">
                  Product Name
                </label>
                <input
                  id="product-name"
                  type="text"
                  maxLength={200}
                  placeholder="Enter product name"
                  value={productName}
                  onChange={(e) =>
                    setProductName(e.target.value)
                  }
                  required
                />
              </div>

              <div className="load-form-row">
                <div className="load-field">
                  <label htmlFor="quantity">Quantity</label>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Enter quantity"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="load-field">
                  <label htmlFor="destination">
                    Destination
                  </label>
                  <select
                    id="destination"
                    value={destination}
                    onChange={(e) =>
                      setDestination(e.target.value)
                    }
                    disabled={
                      locationsLoading ||
                      locations.length === 0
                    }
                    required
                  >
                    <option value="">
                      {locationsLoading
                        ? "Loading locations..."
                        : "Select location"}
                    </option>

                    {locations.map((location) => (
                      <option
                        key={location.id}
                        value={location.code}
                      >
                        {location.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p className="load-error" role="alert">
                  {error}
                </p>
              )}

              {!locationsLoading &&
                locations.length === 0 &&
                !error && (
                  <p className="load-info">
                    No free storage locations are currently available.
                  </p>
                )}

              <button
                className="load-submit-button"
                type="submit"
                disabled={
                  loading ||
                  locationsLoading ||
                  locations.length === 0
                }
              >
                {loading
                  ? "Loading Pallet..."
                  : "Confirm Pallet Load"}
              </button>
            </form>
          </div>

          <aside className="load-info-panel">
            <h3>Before Loading</h3>

            <ul>
              <li>Enter a unique pallet number.</li>
              <li>Provide the correct barcode and product name.</li>
              <li>Enter a positive whole-number quantity.</li>
              <li>Select an available storage location.</li>
            </ul>

            <div className="load-location-summary">
              <span>Available locations</span>
              <strong>
                {locationsLoading ? "..." : locations.length}
              </strong>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}