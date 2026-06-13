package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/nesafriat/job-coacher/backend/internal/aiservice"
)

var validQuestionCounts = map[int]bool{10: true, 20: true, 30: true}

// TechnicalQuestions returns a handler that proxies technical interview
// question generation requests to the ai-service.
func TechnicalQuestions(client *aiservice.Client) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		req, ok := decodeInterviewQuestionsRequest(w, r)
		if !ok {
			return
		}

		result, err := client.TechnicalQuestions(r.Context(), req)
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

// PersonalQuestions returns a handler that proxies personal interview
// question generation requests to the ai-service.
func PersonalQuestions(client *aiservice.Client) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		req, ok := decodeInterviewQuestionsRequest(w, r)
		if !ok {
			return
		}

		result, err := client.PersonalQuestions(r.Context(), req)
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

// ScrapeJobDescription returns a handler that proxies job posting URL
// scraping requests to the ai-service.
func ScrapeJobDescription(client *aiservice.Client) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}

		var req aiservice.JobScrapeRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "invalid request body", http.StatusBadRequest)
			return
		}

		req.URL = strings.TrimSpace(req.URL)
		if req.URL == "" {
			http.Error(w, "url is required", http.StatusBadRequest)
			return
		}
		if !strings.HasPrefix(req.URL, "http://") && !strings.HasPrefix(req.URL, "https://") {
			http.Error(w, "url must start with http:// or https://", http.StatusBadRequest)
			return
		}

		result, err := client.ScrapeJobDescription(r.Context(), req)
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

// decodeInterviewQuestionsRequest decodes and validates a shared request body
// for the technical/personal interview question endpoints.
func decodeInterviewQuestionsRequest(w http.ResponseWriter, r *http.Request) (aiservice.InterviewQuestionsRequest, bool) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return aiservice.InterviewQuestionsRequest{}, false
	}

	var req aiservice.InterviewQuestionsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return aiservice.InterviewQuestionsRequest{}, false
	}

	if req.JobDescription == "" {
		http.Error(w, "job_description is required", http.StatusBadRequest)
		return aiservice.InterviewQuestionsRequest{}, false
	}

	if !validQuestionCounts[req.Count] {
		http.Error(w, "count must be 10, 20, or 30", http.StatusBadRequest)
		return aiservice.InterviewQuestionsRequest{}, false
	}

	return req, true
}
