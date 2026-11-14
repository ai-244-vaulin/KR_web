# Ready up command to manage app in containers.

all: run

run:
	docker compose up -d

runf:
	docker compose up -d --force-recreate

stop:
	docker compose down

st:
	@docker ps --format "table {{.ID}}\t{{.Image}}\t{{.Status}}\t{{.Names}}"