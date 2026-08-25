import { useMemo, useState } from "react";

function Sidebar({
  routes,
  selectedRoute,
  onRouteSelected,
  onPlaceSelected,
  stopData,
}) {
  const [keyword, setKeyword] =
    useState("");
  // ========================================
  // จำนวนจุดของ Route ที่เลือก
  // ========================================
  const routeStopCount =
    useMemo(() => {
      if (
        !stopData ||
        !selectedRoute
      ) {
        return 0;
      }
      return stopData.features.filter(
        (feature) =>
          feature.geometry?.type === "Point" &&
          feature.properties?.["new route"]
            === selectedRoute
      ).length;
    }, [
      stopData,
      selectedRoute,
    ]);
  // ========================================
  // SELECT ROUTE
  // ========================================
  function handleRouteChange(event) {
    const routeId =
      event.target.value;
    onRouteSelected(
      routeId
    );
  }
  // ========================================
  // SEARCH LOCATION
  // ========================================
  function searchPlace() {
    const searchKeyword =
      keyword.trim();
    if (!searchKeyword) {
      alert(
        "Please enter a location"
      );
      return;
    }
    if (!window.google?.maps) {
      alert(
        "Google Maps is not loaded yet"
      );
      return;
    }
    const geocoder =
      new window.google.maps.Geocoder();
    geocoder.geocode(
      {
        address:
          searchKeyword,
        region:
          "TH",
      },
      (
        results,
        status
      ) => {
        console.log(
          "Geocoder status:",
          status
        );
        if (
          status ===
            window.google.maps
              .GeocoderStatus.OK &&
          results?.length > 0
        ) {
          onPlaceSelected(
            results[0]
          );
        }
        else {
          alert(
            `Location not found: ${status}`
          );
        }
      }
    );
  }
  // ========================================
  // ENTER TO SEARCH
  // ========================================
  function handleKeyDown(event) {
    if (
      event.key === "Enter"
    ) {
      searchPlace();
    }
  }
  // ========================================
  // RENDER
  // ========================================
  return (
    <aside className="sidebar">
      {/* ===============================
          ROUTE SELECT
      ================================ */}
      <div className="route-section">
        <label
          htmlFor="route-select"
        >
          Select Route
        </label>
        <select
          id="route-select"
          value={
            selectedRoute
          }
          onChange={
            handleRouteChange
          }
        >
          <option value="">
            -- Select Route --
          </option>
          {routes.map(
            (route) => (
              <option
                key={route.id}
                value={route.id}
              >
                {route.name}
              </option>
            )
          )}
        </select>
        {/* จำนวนป้าย */}
        {selectedRoute && (
          <div className="route-info">
            <strong>
              Route {selectedRoute}
            </strong>
            <div>
              Stops: {routeStopCount}
            </div>
          </div>
        )}
      </div>
      <hr />
      {/* ===============================
          SEARCH
      ================================ */}
      <div className="search-section">
        <label
          htmlFor="place-search"
        >
          Search Location
        </label>
        <input
          id="place-search"
          type="text"
          placeholder="Search..."
          value={
            keyword
          }
          onChange={
            (event) =>
              setKeyword(
                event.target.value
              )
          }
          onKeyDown={
            handleKeyDown
          }
        />
        <button
          type="button"
          onClick={
            searchPlace
          }
        >
          Search
        </button>
      </div>
    </aside>
  );
}
export default Sidebar;


