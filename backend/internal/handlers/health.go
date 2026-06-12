package handlers

import (
	"encoding/json"
	"net/http"
)

// HealthResponse is the JSON body returned by the health check endpoint.
type HealthResponse struct {
	Status string `json:"status"`
}

// Health responds with a simple JSON payload indicating the service is up.
func Health(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(HealthResponse{Status: "ok"})
}
