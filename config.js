// Fill these in ONLY from your real gateway/ProductService code. Leave "" until known.
// Real mode stays disabled until productUrl is set. Nothing here is guessed.
window.DASH_CONFIG = {
  // Full URL of a real GET endpoint reached THROUGH the API Gateway (not directly on 8002).
  productUrl: "",                    // e.g. "http://localhost:<gatewayPort>/<yourRoute>"
  // Where the instance identity appears in the response:
  //   { type: "header", name: "<header name>" }  or  { type: "json", path: "<field>" }
  instanceId: { type: "", name: "" },
  // Eureka REST endpoint (default Eureka path; needs Accept: application/json).
  eurekaUrl: "http://localhost:8761/eureka/apps",
  // Eureka application names (spring.application.name) for the status cards.
  serviceNames: { gateway: "", auth: "", product: "", order: "" }
};
