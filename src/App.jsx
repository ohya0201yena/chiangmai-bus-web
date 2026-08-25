import { useEffect, useState } from "react";
import Navbar from "./components/navbar";
import Sidebar from "./components/Sidebar";
import MapView from "./components/Mapview";
import "./App.css";
// ========================================
// ROUTE CONFIG
// ========================================
const ROUTES = [
  {
    id: "L",
    name: "Route L",
  },
  {
    id: "R",
    name: "Route R",
  },
];
function App() {
  // Marker ที่ได้จาก Search
  const [selectedPlace, setSelectedPlace] =
    useState(null);
  // Route ที่เลือกจาก dropdown
  const [selectedRoute, setSelectedRoute] =
    useState("");
  // จุดทั้งหมดจาก allroute.geojson
  const [stopData, setStopData] =
    useState(null);
  // เส้น Route L / R
  const [lineData, setLineData] =
    useState({
      L: null,
      R: null,
    });
  // Loading state
  const [loading, setLoading] =
    useState(true);
  // ========================================
  // LOAD GEOJSON
  // ========================================
  useEffect(() => {
    async function loadGeoJSON() {
      try {
        setLoading(true);
        const [
          stopsResponse,
          routeLResponse,
          routeRResponse,
        ] = await Promise.all([
          fetch("/data/allroute.geojson"),
          fetch("/data/routeL.geojson"),
          fetch("/data/routeR.geojson"),
        ]);
        // ตรวจสอบว่าโหลดสำเร็จหรือไม่
        if (!stopsResponse.ok) {
          throw new Error(
            "Cannot load allroute.geojson"
          );
        }
        if (!routeLResponse.ok) {
          throw new Error(
            "Cannot load routeL.geojson"
          );
        }
        if (!routeRResponse.ok) {
          throw new Error(
            "Cannot load routeR.geojson"
          );
        }
        // แปลงเป็น JSON
        const stops =
          await stopsResponse.json();
        const routeL =
          await routeLResponse.json();
        const routeR =
          await routeRResponse.json();
        // เก็บลง State
        setStopData(stops);
        setLineData({
          L: routeL,
          R: routeR,
        });
        console.log(
          "Stops loaded:",
          stops
        );
        console.log(
          "Route L loaded:",
          routeL
        );
        console.log(
          "Route R loaded:",
          routeR
        );
      }
      catch (error) {
        console.error(
          "GeoJSON loading error:",
          error
        );
        alert(
          "Cannot load route data. Please check the GeoJSON files."
        );
      }
      finally {
        setLoading(false);
      }
    }
    loadGeoJSON();
  }, []);
  // ========================================
  // SELECT ROUTE
  // ========================================
  function handleRouteSelected(routeId) {
    setSelectedRoute(routeId);
    // เมื่อเลือก Route
    // ลบ Marker จาก Search เดิม
    setSelectedPlace(null);
  }
  // ========================================
  // SEARCH PLACE
  // ========================================
  function handlePlaceSelected(place) {
    setSelectedPlace(place);
  }
  // ========================================
  // RENDER
  // ========================================
  return (
    <>
      <Navbar />
      <div className="container">
        <Sidebar
          routes={ROUTES}
          selectedRoute={
            selectedRoute
          }
          onRouteSelected={
            handleRouteSelected
          }
          onPlaceSelected={
            handlePlaceSelected
          }
          stopData={
            stopData
          }
        />
        <MapView
          selectedPlace={
            selectedPlace
          }
          selectedRoute={
            selectedRoute
          }
          stopData={
            stopData
          }
          lineData={
            lineData
          }
          loadingData={
            loading
          }
        />
      </div>
    </>
  );
}
export default App;
