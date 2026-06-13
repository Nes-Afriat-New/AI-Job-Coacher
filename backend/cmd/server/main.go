package main

import (
	"log"
	"net/http"

	"github.com/nesafriat/job-coacher/backend/internal/aiservice"
	"github.com/nesafriat/job-coacher/backend/internal/config"
	"github.com/nesafriat/job-coacher/backend/internal/handlers"
)

func main() {
	cfg := config.Load()
	aiClient := aiservice.New(cfg.AIServiceURL)

	mux := http.NewServeMux()
	mux.HandleFunc("/health", handlers.Health)
	mux.HandleFunc("/resume/feedback", handlers.ResumeFeedback(aiClient))
	mux.HandleFunc("/interview/technical-questions", handlers.TechnicalQuestions(aiClient))
	mux.HandleFunc("/interview/personal-questions", handlers.PersonalQuestions(aiClient))
	mux.HandleFunc("/scrape/job-description", handlers.ScrapeJobDescription(aiClient))

	addr := ":8080"
	log.Printf("server listening on %s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}
