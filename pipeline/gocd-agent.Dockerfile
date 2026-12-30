FROM gocd/gocd-agent-ubuntu-22.04:v24.3.0

USER root

RUN apt-get update && \
    apt-get install -y curl ca-certificates sudo git && \
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && \
    apt-get install -y nodejs && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/* && \
    echo "go ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/go-agent && \
    chmod 0440 /etc/sudoers.d/go-agent

USER go
 