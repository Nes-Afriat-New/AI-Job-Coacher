# --- build stage ---
FROM golang:1.26-alpine AS build
WORKDIR /src

COPY go.mod ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/server ./cmd/server

# --- final stage ---
FROM scratch
COPY --from=build /out/server /server

EXPOSE 8080
ENTRYPOINT ["/server"]
