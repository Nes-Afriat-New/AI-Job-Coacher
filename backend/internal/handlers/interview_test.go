package handlers

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/nesafriat/job-coacher/backend/internal/aiservice"
)

func TestTechnicalQuestionsHandler(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(aiservice.TechnicalQuestionsResponse{
			Questions: []aiservice.TechnicalQuestion{
				{Question: "What is a goroutine?", Answer: "A lightweight thread."},
			},
		})
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := TechnicalQuestions(client)

	body := `{"resume_text":"John Doe","job_description":"Backend role","count":10}`
	req := httptest.NewRequest(http.MethodPost, "/interview/technical-questions", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
		t.Fatalf("expected Content-Type application/json, got %q", ct)
	}

	var resp aiservice.TechnicalQuestionsResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if len(resp.Questions) != 1 || resp.Questions[0].Question != "What is a goroutine?" {
		t.Fatalf("unexpected questions: %v", resp.Questions)
	}
}

func TestTechnicalQuestionsHandlerRejectsGet(t *testing.T) {
	handler := TechnicalQuestions(aiservice.New("http://unused"))

	req := httptest.NewRequest(http.MethodGet, "/interview/technical-questions", nil)
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected status %d, got %d", http.StatusMethodNotAllowed, rec.Code)
	}
}

func TestTechnicalQuestionsHandlerRequiresJobDescription(t *testing.T) {
	handler := TechnicalQuestions(aiservice.New("http://unused"))

	body := `{"job_description":"","count":10}`
	req := httptest.NewRequest(http.MethodPost, "/interview/technical-questions", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestTechnicalQuestionsHandlerRejectsInvalidCount(t *testing.T) {
	handler := TechnicalQuestions(aiservice.New("http://unused"))

	body := `{"job_description":"Backend role","count":15}`
	req := httptest.NewRequest(http.MethodPost, "/interview/technical-questions", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestTechnicalQuestionsHandlerHandlesAIServiceError(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := TechnicalQuestions(client)

	body := `{"job_description":"Backend role","count":10}`
	req := httptest.NewRequest(http.MethodPost, "/interview/technical-questions", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadGateway {
		t.Fatalf("expected status %d, got %d", http.StatusBadGateway, rec.Code)
	}
}

func TestPersonalQuestionsHandler(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(aiservice.PersonalQuestionsResponse{
			Questions: []aiservice.PersonalQuestion{
				{Question: "Tell me about a challenge you faced.", Tip: "Use the STAR method."},
			},
		})
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := PersonalQuestions(client)

	body := `{"resume_text":"John Doe","job_description":"Backend role","count":20}`
	req := httptest.NewRequest(http.MethodPost, "/interview/personal-questions", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	var resp aiservice.PersonalQuestionsResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if len(resp.Questions) != 1 || resp.Questions[0].Tip != "Use the STAR method." {
		t.Fatalf("unexpected questions: %v", resp.Questions)
	}
}

func TestPersonalQuestionsHandlerRejectsInvalidCount(t *testing.T) {
	handler := PersonalQuestions(aiservice.New("http://unused"))

	body := `{"job_description":"Backend role","count":25}`
	req := httptest.NewRequest(http.MethodPost, "/interview/personal-questions", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestScrapeJobDescriptionHandler(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/scrape/job-description" {
			t.Fatalf("unexpected path: %s", r.URL.Path)
		}

		var req aiservice.JobScrapeRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			t.Fatalf("failed to decode request: %v", err)
		}
		if req.URL != "https://example.com/job" {
			t.Fatalf("unexpected url: %q", req.URL)
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(aiservice.JobScrapeResponse{Text: "Senior Go Engineer ..."})
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := ScrapeJobDescription(client)

	body := `{"url":"https://example.com/job"}`
	req := httptest.NewRequest(http.MethodPost, "/scrape/job-description", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status %d, got %d", http.StatusOK, rec.Code)
	}

	var resp aiservice.JobScrapeResponse
	if err := json.NewDecoder(rec.Body).Decode(&resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if resp.Text != "Senior Go Engineer ..." {
		t.Fatalf("unexpected text: %q", resp.Text)
	}
}

func TestScrapeJobDescriptionHandlerRejectsGet(t *testing.T) {
	handler := ScrapeJobDescription(aiservice.New("http://unused"))

	req := httptest.NewRequest(http.MethodGet, "/scrape/job-description", nil)
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("expected status %d, got %d", http.StatusMethodNotAllowed, rec.Code)
	}
}

func TestScrapeJobDescriptionHandlerRequiresURL(t *testing.T) {
	handler := ScrapeJobDescription(aiservice.New("http://unused"))

	body := `{"url":""}`
	req := httptest.NewRequest(http.MethodPost, "/scrape/job-description", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestScrapeJobDescriptionHandlerRejectsInvalidScheme(t *testing.T) {
	handler := ScrapeJobDescription(aiservice.New("http://unused"))

	body := `{"url":"ftp://example.com/job"}`
	req := httptest.NewRequest(http.MethodPost, "/scrape/job-description", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status %d, got %d", http.StatusBadRequest, rec.Code)
	}
}

func TestScrapeJobDescriptionHandlerHandlesAIServiceError(t *testing.T) {
	aiServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusUnprocessableEntity)
	}))
	defer aiServer.Close()

	client := aiservice.New(aiServer.URL)
	handler := ScrapeJobDescription(client)

	body := `{"url":"https://example.com/job"}`
	req := httptest.NewRequest(http.MethodPost, "/scrape/job-description", strings.NewReader(body))
	rec := httptest.NewRecorder()

	handler(rec, req)

	if rec.Code != http.StatusBadGateway {
		t.Fatalf("expected status %d, got %d", http.StatusBadGateway, rec.Code)
	}
}
