package config

import "os"

// Config holds runtime configuration sourced from environment variables.
type Config struct {
	AIServiceURL string
}

// Load reads configuration from the environment, applying defaults suitable
// for local development.
func Load() Config {
	aiServiceURL := os.Getenv("AI_SERVICE_URL")
	if aiServiceURL == "" {
		aiServiceURL = "http://localhost:8000"
	}

	return Config{AIServiceURL: aiServiceURL}
}
