.PHONY: dev db db-stop seed test-unit test-api

db:
	docker compose up -d mongodb

db-stop:
	docker compose down

dev: db
	npx concurrently -n "SERVER,CLIENT" -c "green,cyan" "npm run dev --workspace=server" "npm start --workspace=client"

seed:
	npm run seed --workspace=server

test-unit:
	npm run test:unit --workspace=server

test-api:
	npm test --workspace=server
