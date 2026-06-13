package aiservice

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestResumeFeedback(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/resume/feedback" {
			t.Fatalf("unexpected path: %s", r.URL.Path)
		}
		if r.Method != http.MethodPost {
			t.Fatalf("unexpected method: %s", r.Method)
		}

		var req ResumeFeedbackRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			t.Fatalf("failed to decode request: %v", err)
		}
		if req.ResumeText != "John Doe" {
			t.Fatalf("unexpected resume_text: %q", req.ResumeText)
		}
		if req.JobDescription != "Backend role" {
			t.Fatalf("unexpected job_description: %q", req.JobDescription)
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(ResumeFeedbackResponse{
			Typos:          []string{"typo1"},
			Suggestions:    []string{"suggestion1"},
			AlignmentNotes: []string{"note1"},
		})
	}))
	defer server.Close()

	client := New(server.URL)
	result, err := client.ResumeFeedback(context.Background(), ResumeFeedbackRequest{
		ResumeText:     "John Doe",
		JobDescription: "Backend role",
	})
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	if len(result.Typos) != 1 || result.Typos[0] != "typo1" {
		t.Fatalf("unexpected typos: %v", result.Typos)
	}
	if len(result.Suggestions) != 1 || result.Suggestions[0] != "suggestion1" {
		t.Fatalf("unexpected suggestions: %v", result.Suggestions)
	}
	if len(result.AlignmentNotes) != 1 || result.AlignmentNotes[0] != "note1" {
		t.Fatalf("unexpected alignment notes: %v", result.AlignmentNotes)
	}
}

func TestResumeFeedbackErrorStatus(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer server.Close()

	client := New(server.URL)
	if _, err := client.ResumeFeedback(context.Background(), ResumeFeedbackRequest{ResumeText: "John Doe"}); err == nil {
		t.Fatal("expected error for non-200 response")
	}
}
