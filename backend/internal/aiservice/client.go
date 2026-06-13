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

// InterviewQuestionsRequest is the payload sent to ai-service's
// /interview/technical-questions and /interview/personal-questions.
type InterviewQuestionsRequest struct {
	ResumeText     string `json:"resume_text,omitempty"`
	JobDescription string `json:"job_description,omitempty"`
	Count          int    `json:"count"`
}

// TechnicalQuestion is a single technical interview question with a model answer.
type TechnicalQuestion struct {
	Question string `json:"question"`
	Answer   string `json:"answer"`
}

// TechnicalQuestionsResponse is returned by /interview/technical-questions.
type TechnicalQuestionsResponse struct {
	Questions []TechnicalQuestion `json:"questions"`
}

// PersonalQuestion is a single personal/behavioral interview question with a tip.
type PersonalQuestion struct {
	Question string `json:"question"`
	Tip      string `json:"tip"`
}

// PersonalQuestionsResponse is returned by /interview/personal-questions.
type PersonalQuestionsResponse struct {
	Questions []PersonalQuestion `json:"questions"`
}

// TechnicalQuestions calls ai-service's /interview/technical-questions endpoint.
func (c *Client) TechnicalQuestions(req InterviewQuestionsRequest) (*TechnicalQuestionsResponse, error) {
	var result TechnicalQuestionsResponse
	if err := c.postJSON("/interview/technical-questions", req, &result); err != nil {
		return nil, err
	}
	return &result, nil
}

// PersonalQuestions calls ai-service's /interview/personal-questions endpoint.
func (c *Client) PersonalQuestions(req InterviewQuestionsRequest) (*PersonalQuestionsResponse, error) {
	var result PersonalQuestionsResponse
	if err := c.postJSON("/interview/personal-questions", req, &result); err != nil {
		return nil, err
	}
	return &result, nil
}

// postJSON sends a JSON POST request to the ai-service and decodes the JSON
// response into result.
func (c *Client) postJSON(path string, req any, result any) error {
	body, err := json.Marshal(req)
	if err != nil {
		return fmt.Errorf("marshal request: %w", err)
	}

	httpReq, err := http.NewRequest(http.MethodPost, c.BaseURL+path, bytes.NewReader(body))
	if err != nil {
		return fmt.Errorf("create request: %w", err)
	}
	httpReq.Header.Set("Content-Type", "application/json")

	resp, err := c.HTTPClient.Do(httpReq)
	if err != nil {
		return fmt.Errorf("call ai-service: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("ai-service returned status %d", resp.StatusCode)
	}

	if err := json.NewDecoder(resp.Body).Decode(result); err != nil {
		return fmt.Errorf("decode response: %w", err)
	}

	return nil
}
