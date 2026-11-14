.PHONY: all run debug test dkr-build dkr-run dkr-runf dkr-stop dkr-ps dkr-r-saveImages dkr-r-moveImages dkr-r-loadImages dkr-r-runContainersInServer dkr-deploy db db_stop check_new_changes_in_origin

all: run

# =Local Development=
run: check_new_changes_in_origin db
	@npx concurrently -n "SERVER,CLIENT" -c "blue,magenta" "npm run runmon --workspace=server" "npm run start --workspace=client"

debug: db
	@npx concurrently -n "SERVER,CLIENT" -c "blue,magenta" "npm run debug --workspace=server" "npm run start --workspace=client"

test: db
	npm run test --workspace="server"

# =Docker and containerization app=

## =Local containerization=
dkr-build:
	BACKEND_IP=localhost BACKEND_PORT=4440 docker compose --profile container build  --no-cache

dkr-run:
	@docker compose --profile container up -d

dkr-runf:
	@docker compose --profile container up -d --force-recreate

dkr-stop:
	@docker compose --profile container down

dkr-ps:
	@docker ps --format "table {{.ID}}\t{{.Image}}\t{{.Status}}\t{{.Names}}"

dkr-local: dkr-build dkr-runf

## =Remote containerization= (r = remote)
dkr-r-build:
	BACKEND_IP=192.168.1.100 BACKEND_PORT=4440 docker compose --profile container build --no-cache

dkr-r-saveImages:
	docker save -o full_stack_site-client.tar full_stack_site-client:latest
	docker save -o full_stack_site-server.tar full_stack_site-server:latest

dkr-r-moveImages:
	# Move images to kamura server
	# You have to have pair ssh keys for this
	ssh ossys@kamura "mkdir -p /srv/mernblogsite" # Check if `/srv/mernblogsite` folder exists
	scp *.tar ossys@kamura:/srv/mernblogsite

dkr-r-loadImages:
	ssh ossys@kamura "docker load < /srv/mernblogsite/full_stack_site-client.tar"
	ssh ossys@kamura "docker load < /srv/mernblogsite/full_stack_site-server.tar"

dkr-r-runContainersInServer:
	ssh ossys@kamura "(cd /srv/mernblogsite && make runf)"

dkr-deploy: dkr-r-build dkr-r-saveImages dkr-r-moveImages dkr-r-loadImages dkr-r-runContainersInServer

dkr-stop-deploy:
	ssh ossys@kamura "(cd /srv/mernblogsite && make stop)"

# =DB=
db:
	@docker compose --profile local up -d

stop_db:
	@docker compose --profile local down

# =Etc=
check_new_changes_in_origin:
	@./scripts/check_new_changes_in_origin.sh