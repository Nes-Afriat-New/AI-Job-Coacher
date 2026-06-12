package handlers

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/nesafriat/job-coacher/backend/internal/aiservice"
)

func TestResumeFeedbackHandler(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(aiservice.ResumeFeedbackResponse{
			Typos:          []string{"typo1"},
			Suggestions:    []string{"suggestion1"},
			AlignmentNotes: []string{},
		})
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := ResumeFeedback(client)

	body := `{"resume_text":"John Doe","job_description":"Backend role"}`
	req := httptest.NewRequest(http.MethodPost, "/resume/feedback", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
		t.Fatalf("expected Content-Type application/json, got %q", ct)
	}

	var resp aiservice.ResumeFeedbackResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if len(resp.Typos) != 1 || resp.Typos[0] != "typo1" {
		t.Fatalf("unexpected typos: %v", resp.Typos)
	}
}

func TestResumeFeedbackHandlerRejectsGet(t *testing.T) {
	handler := ResumeFeedback(aiservice.New("http://unused"))

	req := httptest.NewRequest(http.MethodGet, "/resume/feedback", nil)
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected status %d, got %d", http.StatusMethodNotAllowed, rec.Code)
	}
}

func TestResumeFeedbackHandlerRequiresResumeText(t *testing.T) {
	handler := ResumeFeedback(aiservice.New("http://unused"))

	body := `{"resume_text":""}`
	req := httptest.NewRequest(http.MethodPost, "/resume/feedback", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestResumeFeedbackHandlerHandlesAIServiceError(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := ResumeFeedback(client)

	body := `{"resume_text":"John Doe"}`
	req := httptest.NewRequest(http.MethodPost, "/resume/feedback", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadGateway {
		t.Fatalf("expected status %d, got %d", http.StatusBadGateway, rec.Code)
	}
}
