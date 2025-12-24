#!/bin/bash

# Development Database Management Script

set -e

COMPOSE_FILE="docker-compose.yml"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_usage() {
    echo "Usage: $0 {start|stop|restart|logs|reset|setup}"
    echo ""
    echo "Commands:"
    echo "  start     - Start PostgreSQL and related services"
    echo "  stop      - Stop all services"
    echo "  restart   - Restart all services"
    echo "  logs      - Show logs from all services"
    echo "  reset     - Reset database (WARNING: destroys all data)"
    echo "  setup     - Initial setup (start + migrate + seed)"
    echo ""
}

start_services() {
    echo -e "${BLUE}🚀 Starting development database services...${NC}"
    docker-compose -f $COMPOSE_FILE up -d postgres redis
    
    echo -e "${YELLOW}⏳ Waiting for PostgreSQL to be ready...${NC}"
    docker-compose -f $COMPOSE_FILE exec postgres sh -c 'until pg_isready -U postgres -d post_partum_db; do sleep 1; done'
    
    echo -e "${GREEN}✅ PostgreSQL is ready!${NC}"
    
    echo ""
    echo -e "${GREEN}🎉 Services are running:${NC}"
    echo -e "  📊 PostgreSQL: ${BLUE}localhost:5432${NC}"
    echo -e "  🔧 pgAdmin: ${BLUE}http://localhost:5050${NC}"
    echo -e "      Email: admin@post-partum.local"
    echo -e "      Password: admin123"
    echo -e "  🚀 Redis: ${BLUE}localhost:6379${NC}"
}

stop_services() {
    echo -e "${YELLOW}🛑 Stopping development services...${NC}"
    docker-compose -f $COMPOSE_FILE down
    echo -e "${GREEN}✅ Services stopped${NC}"
}

restart_services() {
    echo -e "${YELLOW}🔄 Restarting services...${NC}"
    stop_services
    start_services
}

show_logs() {
    echo -e "${BLUE}📋 Showing logs from all services...${NC}"
    docker-compose -f $COMPOSE_FILE logs -f
}

reset_database() {
    echo -e "${RED}⚠️  WARNING: This will destroy all database data!${NC}"
    read -p "Are you sure you want to continue? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}🗑️  Stopping services and removing volumes...${NC}"
        docker-compose -f $COMPOSE_FILE down -v
        echo -e "${BLUE}🚀 Starting fresh database...${NC}"
        start_services
        echo -e "${GREEN}✅ Database reset complete${NC}"
    else
        echo -e "${BLUE}Operation cancelled${NC}"
    fi
}

setup_dev_environment() {
    echo -e "${BLUE}🏗️  Setting up development environment...${NC}"
    
    # Start services
    start_services
    
    # Wait a bit for services to be fully ready
    sleep 3
    
    # Generate Prisma client
    echo -e "${YELLOW}🔧 Generating Prisma client...${NC}"
    pnpm run db:generate:dev
    
    # Push database schema
    echo -e "${YELLOW}📋 Pushing database schema...${NC}"
    pnpm run db:push:dev
    
    echo -e "${GREEN}🎉 Development environment setup complete!${NC}"
    echo ""
    echo -e "${BLUE}Next steps:${NC}"
    echo -e "  1. Update your .env file with: DATABASE_URL=\"postgresql://postgres:postgres123@localhost:5432/post_partum_db\""
    echo -e "  2. Run: ${YELLOW}pnpm run start:dev${NC}"
    echo -e "  3. Visit: ${YELLOW}http://localhost:3000/db-health${NC}"
}

# Main script logic
case "${1:-}" in
    start)
        start_services
        ;;
    stop)
        stop_services
        ;;
    restart)
        restart_services
        ;;
    logs)
        show_logs
        ;;
    reset)
        reset_database
        ;;
    setup)
        setup_dev_environment
        ;;
    *)
        print_usage
        exit 1
        ;;
esac 