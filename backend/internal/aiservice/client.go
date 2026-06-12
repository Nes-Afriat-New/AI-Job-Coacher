package aiservice

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
)

// Client talks to the ai-service over HTTP.
type Client struct {
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a Client targeting the given ai-service base URL.
func New(baseURL string) *Client {
	return &Client{
		BaseURL:    baseURL,
		HTTPClient: &http.Client{},
	}
}

// ResumeFeedbackRequest is the payload sent to ai-service's /resume/feedback.
type ResumeFeedbackRequest struct {
	ResumeText     string `json:"resume_text"`
	JobDescription string `json:"job_description,omitempty"`
}

// ResumeFeedbackResponse is the structured feedback returned by ai-service.
type ResumeFeedbackResponse struct {
	Typos          []string `json:"typos"`
	Suggestions    []string `json:"suggestions"`
	AlignmentNotes []string `json:"alignment_notes"`
}

// ResumeFeedback calls ai-service's /resume/feedback endpoint.
func (c *Client) ResumeFeedback(req ResumeFeedbackRequest) (*ResumeFeedbackResponse, error) {
	body, err := json.Marshal(req)
	if err != nil {
		return nil, fmt.Errorf("marshal request: %w", err)
	}

	httpReq, err := http.NewRequest(http.MethodPost, c.BaseURL+"/resume/feedback", bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("create request: %w", err)
	}
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := c.HTTPClient.Do(httpReq)
	if err != nil {
		return nil, fmt.Errorf("call ai-service: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("ai-service returned status %d", resp.StatusCode)
	}

	var result ResumeFeedbackResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("decode response: %w", err)
	}

	return &result, nil
}
