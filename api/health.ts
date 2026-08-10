// This file defines a simple health check endpoint for the API. It returns a JSON object indicating the status of the service and the current timestamp.
export function getHealth() {
  return {
    status: "ok",
    timestamp: new Date().toISOString(),
  };
}
