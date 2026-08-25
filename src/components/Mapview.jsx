import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  GoogleMap,
  InfoWindow,
  Marker,
  Polyline,
  useJsApiLoader,
} from "@react-google-maps/api";


// ========================================
// MAP CENTER
// ========================================

const center = {
  lat: 18.796143,
  lng: 98.979263,
};


const libraries = ["places"];


// ========================================
// GITHUB IMAGE URL
// ========================================

// เปลี่ยน 2 ตัวนี้เป็นของคุณจริง ๆ

const GITHUB_USERNAME =
  "Sattaya01";

const GITHUB_REPOSITORY =
  "Bus_Stop_Photo";

function getGithubImageUrl(photoName) {

  if (!photoName) {
    return null;
  }

  if (
    photoName.startsWith("http://") ||
    photoName.startsWith("https://")
  ) {
    return photoName;
  }

  const fileName =
    photoName.trim();

  return (
    `https://raw.githubusercontent.com/` +
    `${GITHUB_USERNAME}/` +
    `${GITHUB_REPOSITORY}/` +
    `main/` +
    `${encodeURIComponent(fileName)}`
  );
}
// ========================================
// MAP VIEW
// ========================================

function MapView({
  selectedPlace,
  selectedRoute,
  stopData,
  lineData,
  loadingData,
}) {


  const [map, setMap] =
    useState(null);


  const [
    selectedStop,
    setSelectedStop,
  ] = useState(null);


  const [
    imageError,
    setImageError,
  ] = useState(false);


  // ========================================
  // GOOGLE MAP
  // ========================================

  const { isLoaded } =
    useJsApiLoader({

      googleMapsApiKey:
        import.meta.env
          .VITE_GOOGLE_MAPS_API_KEY,

      libraries,

    });


  // ========================================
  // FILTER STOPS
  // ========================================

  const routeStops =
    useMemo(() => {

      if (
        !stopData ||
        !selectedRoute
      ) {

        return [];

      }


      return stopData.features.filter(
        (feature) => {

          const isPoint =
            feature.geometry?.type ===
            "Point";


          const route =
            feature.properties?.[
              "new route"
            ];


          return (
            isPoint &&
            route === selectedRoute
          );

        }
      );

    }, [
      stopData,
      selectedRoute,
    ]);


  // ========================================
  // ROUTE LINE
  // ========================================

  const routeLines =
    useMemo(() => {

      if (
        !selectedRoute ||
        !lineData?.[selectedRoute]
      ) {

        return [];

      }


      const geoJSON =
        lineData[selectedRoute];


      const paths = [];


      geoJSON.features.forEach(
        (feature) => {

          const geometry =
            feature.geometry;


          if (!geometry) {
            return;
          }


          // LineString

          if (
            geometry.type ===
            "LineString"
          ) {

            const path =
              geometry.coordinates.map(
                ([lng, lat]) => ({
                  lat,
                  lng,
                })
              );


            paths.push(path);

          }


          // MultiLineString

          else if (
            geometry.type ===
            "MultiLineString"
          ) {

            geometry.coordinates.forEach(
              (line) => {

                const path =
                  line.map(
                    ([lng, lat]) => ({
                      lat,
                      lng,
                    })
                  );


                paths.push(path);

              }
            );

          }

        }
      );


      return paths;

    }, [
      selectedRoute,
      lineData,
    ]);


  // ========================================
  // RESET POPUP
  // ========================================

  useEffect(() => {

    setSelectedStop(null);

    setImageError(false);

  }, [
    selectedRoute,
  ]);


  // ========================================
  // RESET IMAGE ERROR
  // ========================================

  useEffect(() => {

    setImageError(false);

  }, [
    selectedStop,
  ]);


  // ========================================
  // FIT MAP
  // ========================================

  useEffect(() => {

    if (
      !map ||
      !selectedRoute ||
      !window.google
    ) {

      return;

    }


    const bounds =
      new window.google.maps
        .LatLngBounds();


    let hasCoordinates =
      false;


    // Route

    routeLines.forEach(
      (path) => {

        path.forEach(
          (point) => {

            bounds.extend(point);

            hasCoordinates = true;

          }
        );

      }
    );


    // Stops

    routeStops.forEach(
      (feature) => {

        const [
          lng,
          lat,
        ] =
          feature.geometry.coordinates;


        bounds.extend({
          lat,
          lng,
        });


        hasCoordinates = true;

      }
    );


    if (hasCoordinates) {

      map.fitBounds(
        bounds,
        40
      );

    }

  }, [
    map,
    selectedRoute,
    routeLines,
    routeStops,
  ]);


  // ========================================
  // LOADING
  // ========================================

  if (!isLoaded) {

    return (
      <div>
        Loading Google Map...
      </div>
    );

  }


  if (loadingData) {

    return (
      <div>
        Loading route data...
      </div>
    );

  }


  // ========================================
  // ROUTE COLOR
  // ========================================
  const stopIcon = {
    url: "/icon/bus-station.png",

    scaledSize:
      new window.google.maps.Size(
        36,
        36
      ),

    anchor:
      new window.google.maps.Point(
        18,
        36
      ),
  };

  const routeColor =
    selectedRoute === "L"
      ? "#E53935"
      : "#FBC02D";


  // ========================================
  // RENDER
  // ========================================

  return (

    <GoogleMap

      key={
        `map-${
          selectedRoute ||
          "default"
        }`
      }


      mapContainerStyle={{
        width: "100%",
        height: "100%",
      }}


      center={
        selectedPlace

          ? selectedPlace
              .geometry
              .location

          : center
      }


      zoom={14}


      onLoad={
        (mapInstance) => {

          setMap(
            mapInstance
          );

        }
      }


      onUnmount={
        () => {

          setMap(null);

        }
      }


      options={{
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      }}

    >


      {/* ==============================
          ROUTE LINE
      =============================== */}

      {
        selectedRoute &&

        routeLines.map(
          (path, index) => (

            <Polyline

              key={
                `${selectedRoute}-line-${index}`
              }


              path={path}


              options={{
                strokeColor:
                  routeColor,

                strokeOpacity:
                  1,

                strokeWeight:
                  5,

                clickable:
                  false,

                zIndex:
                  1,
              }}

            />

          )
        )
      }


      {/* ==============================
          BUS STOP MARKERS

          ใช้ Default Google Marker ก่อน
      =============================== */}

      {
        selectedRoute &&

        routeStops.map(
          (
            feature,
            index
          ) => {

            const [
              lng,
              lat,
            ] =
              feature.geometry
                .coordinates;


            return (

              <Marker

                key={
                  `${selectedRoute}-stop-${index}`
                }


                position={{
                  lat,
                  lng,
                }}

                icon={stopIcon}

                title={
                  feature.properties
                    ?.name ||

                  `Stop ${index + 1}`
                }


                onClick={() => {

                  console.log(
                    "Selected stop:",
                    feature
                  );


                  console.log(
                    "Photo:",
                    feature
                      .properties
                      ?.photo
                  );


                  console.log(
                    "Image URL:",
                    getGithubImageUrl(
                      feature
                        .properties
                        ?.photo
                    )
                  );


                  setSelectedStop(
                    feature
                  );

                }}

              />

            );

          }
        )
      }


      {/* ==============================
          INFO WINDOW
      =============================== */}

      {
        selectedStop && (

          <InfoWindow

            position={{
              lat:
                selectedStop
                  .geometry
                  .coordinates[1],

              lng:
                selectedStop
                  .geometry
                  .coordinates[0],
            }}


            onCloseClick={() => {

              setSelectedStop(null);

            }}

          >


            <div
              style={{
                width: "300px",
              }}
            >


              {/* STOP NAME */}

              <h3
                style={{
                  margin:
                    "0 0 8px 0",

                  fontSize:
                    "17px",
                }}
              >

                {
                  selectedStop
                    .properties
                    ?.name ||

                  "Bus Stop"
                }

              </h3>


              {/* ROUTE */}

              <div
                style={{
                  marginBottom:
                    "5px",
                }}
              >

                <strong>
                  Route:
                </strong>{" "}

                {
                  selectedStop
                    .properties
                    ?.["new route"]
                }

              </div>

{/* =========================
                  STOP NUMBER (No)
              ========================== */}

              {
                selectedStop
                  .properties
                  ?.No && (

                  <div
                    style={{
                      marginBottom:
                        "5px",
                    }}
                  >

                    <strong>
                      No:
                    </strong>{" "}

                    {
                      selectedStop
                        .properties
                        .No
                    }

                  </div>

                )
              }
              {/* COORDINATE */}

              <div
                style={{
                  fontSize:
                    "12px",

                  color:
                    "#666",

                  marginBottom:
                    "10px",
                }}
              >

                {
                  selectedStop
                    .geometry
                    .coordinates[1]
                }

                {", "}

                {
                  selectedStop
                    .geometry
                    .coordinates[0]
                }

              </div>


              {/* =========================
                  IMAGE
              ========================== */}

              {
                selectedStop
                  .properties
                  ?.photo && (

                  <div>


                    {!imageError ? (

                      <img

                        src={
                          getGithubImageUrl(
                            selectedStop
                              .properties
                              .photo
                          )
                        }


                        alt={
                          selectedStop
                            .properties
                            ?.name ||

                          "Bus stop"
                        }


                        style={{
                          width:
                            "100%",

                          height:
                            "200px",

                          objectFit:
                            "cover",

                          borderRadius:
                            "8px",

                          display:
                            "block",

                          background:
                            "#eeeeee",
                        }}


                        onError={() => {

                          console.error(
                            "Image failed:",
                            getGithubImageUrl(
                              selectedStop
                                .properties
                                .photo
                            )
                          );


                          setImageError(
                            true
                          );

                        }}

                      />

                    ) : (

                      <div
                        style={{
                          padding:
                            "25px 10px",

                          background:
                            "#f3f3f3",

                          borderRadius:
                            "8px",

                          textAlign:
                            "center",

                          color:
                            "#777",
                        }}
                      >

                        Image not found

                      </div>

                    )}


                    <div
                      style={{
                        marginTop:
                          "6px",

                        fontSize:
                          "11px",

                        color:
                          "#777",
                      }}
                    >

                      {
                        selectedStop
                          .properties
                          .photo
                      }

                    </div>


                  </div>

                )
              }


              {/* ถ้า GeoJSON ไม่มี photo */}

              {
                !selectedStop
                  .properties
                  ?.photo && (

                  <div
                    style={{
                      padding:
                        "20px",

                      background:
                        "#f3f3f3",

                      textAlign:
                        "center",

                      borderRadius:
                        "8px",

                      color:
                        "#777",
                    }}
                  >

                    No photo information

                  </div>

                )
              }


            </div>


          </InfoWindow>

        )
      }


      {/* ==============================
          SEARCH RESULT
      =============================== */}

      {
        selectedPlace && (

          <Marker

            position={
              selectedPlace
                .geometry
                .location
            }

          />

        )
      }


    </GoogleMap>

  );

}


export default MapView;