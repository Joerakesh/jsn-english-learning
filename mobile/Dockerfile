FROM ghcr.io/cirruslabs/flutter:stable AS builder
WORKDIR /app

ARG API_BASE_URL=https://www.jsnenglishlearning.com/api

COPY pubspec.yaml pubspec.lock ./
RUN flutter pub get

COPY . .
RUN flutter build web --release --dart-define=API_BASE_URL=${API_BASE_URL}

FROM nginx:alpine AS runner
COPY --from=builder /app/build/web /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
