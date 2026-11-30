FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive \
    HOME=/workspace \
    GOPATH=/workspace/go \
    GOCACHE=/tmp/go-build-cache \
    TERM=xterm-256color

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash ca-certificates golang-go rustc php-cli ruby-full \
  && rm -rf /var/lib/apt/lists/* \
  && groupadd -g 1000 sandbox \
  && useradd -m -u 1000 -g 1000 -s /bin/bash sandbox \
  && mkdir -p /workspace /tmp/go-build-cache \
  && chown -R sandbox:sandbox /workspace /tmp/go-build-cache

WORKDIR /workspace
USER sandbox

CMD ["/bin/sh", "-c", "while sleep 3600; do :; done"]
