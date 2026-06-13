package handlers

import (
	"encoding/json"
	"net/http"

	"github.com/nesafriat/job-coacher/backend/internal/aiservice"
)

// ResumeFeedback returns a handler that proxies resume feedback requests to
// the ai-service.
func ResumeFeedback(client *aiservice.Client) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}

		var req aiservice.ResumeFeedbackRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "invalid request body", http.StatusBadRequest)
			return
		}

		if req.ResumeText == "" {
			http.Error(w, "resume_text is required", http.StatusBadRequest)
			return
		}

		result, err := client.ResumeFeedback(r.Context(), req)
		if err != nil {
			if r.Context().Err() != nil {
				return
			}
			http.Error(w, "ai-service request failed", http.StatusBadGateway)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(result)
	}
}
