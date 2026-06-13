package aiservice

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestTechnicalQuestions(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/interview/technical-questions" {
			t.Fatalf("unexpected path: %s", r.URL.Path)
		}
		if r.Method != http.MethodPost {
			t.Fatalf("unexpected method: %s", r.Method)
		}

		var req InterviewQuestionsRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			t.Fatalf("failed to decode request: %v", err)
		}
		if req.JobDescription != "Backend role" {
			t.Fatalf("unexpected job_description: %q", req.JobDescription)
		}
		if req.Count != 10 {
			t.Fatalf("unexpected count: %d", req.Count)
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(TechnicalQuestionsResponse{
			Questions: []TechnicalQuestion{
				{Question: "What is a goroutine?", Answer: "A lightweight thread managed by the Go runtime."},
			},
		})
	}))
	defer server.Close()

	client := New(server.URL)
	result, err := client.TechnicalQuestions(context.Background(), InterviewQuestionsRequest{
		JobDescription: "Backend role",
		Count:          10,
	})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if len(result.Questions) != 1 || result.Questions[0].Question != "What is a goroutine?" {
		t.Fatalf("unexpected questions: %v", result.Questions)
	}
}

func TestTechnicalQuestionsErrorStatus(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer server.Close()

	client := New(server.URL)
	if _, err := client.TechnicalQuestions(context.Background(), InterviewQuestionsRequest{JobDescription: "Backend role", Count: 10}); err == nil {
		t.Fatal("expected error for non-200 response")
	}
}

func TestPersonalQuestions(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/interview/personal-questions" {
			t.Fatalf("unexpected path: %s", r.URL.Path)
		}

		var req InterviewQuestionsRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			t.Fatalf("failed to decode request: %v", err)
		}
		if req.Count != 20 {
			t.Fatalf("unexpected count: %d", req.Count)
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(PersonalQuestionsResponse{
			Questions: []PersonalQuestion{
				{Question: "Tell me about a challenge you faced.", Tip: "Use the STAR method."},
			},
		})
	}))
	defer server.Close()

	client := New(server.URL)
	result, err := client.PersonalQuestions(context.Background(), InterviewQuestionsRequest{
		JobDescription: "Backend role",
		Count:          20,
	})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if len(result.Questions) != 1 || result.Questions[0].Tip != "Use the STAR method." {
		t.Fatalf("unexpected questions: %v", result.Questions)
	}
}

func TestPersonalQuestionsErrorStatus(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer server.Close()

	client := New(server.URL)
	if _, err := client.PersonalQuestions(context.Background(), InterviewQuestionsRequest{JobDescription: "Backend role", Count: 20}); err == nil {
		t.Fatal("expected error for non-200 response")
	}
}
