FROM golang:1.27.1

WORKDIR /app

ENV CGO_ENABLED = 1

COPY . .

RUN go mod download

RUN go build -o social-backend .

EXPOSE 8080

CMD ["./social-backend"]