#!/bin/bash

# ElectThemNOW! Development Setup Script
# This script sets up the development environment for the ElectThemNOW! project

echo "🚀 Setting up ElectThemNOW! development environment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

# Check if Node.js is installed
check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node --version)"
        exit 1
    fi
    
    print_success "Node.js $(node --version) is installed"
}

# Check if Python is installed
check_python() {
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3.9+ first."
        exit 1
    fi
    
    PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f2)
    if [ "$PYTHON_VERSION" -lt 9 ]; then
        print_error "Python 3.9+ is required. Current version: $(python3 --version)"
        exit 1
    fi
    
    print_success "Python $(python3 --version) is installed"
}

# Create environment file
setup_env() {
    if [ ! -f .env ]; then
        print_status "Creating .env file from template..."
        cp .env.example .env
        print_success "Created .env file. Please update it with your configuration."
    else
        print_warning ".env file already exists. Skipping creation."
    fi
}

# Install frontend dependencies
install_frontend() {
    print_status "Installing frontend dependencies..."
    cd frontend
    
    if [ ! -f package-lock.json ]; then
        npm install
    else
        npm ci
    fi
    
    if [ $? -eq 0 ]; then
        print_success "Frontend dependencies installed"
    else
        print_error "Failed to install frontend dependencies"
        exit 1
    fi
    
    cd ..
}

# Install admin dependencies
install_admin() {
    print_status "Installing admin panel dependencies..."
    cd admin
    
    if [ ! -f package-lock.json ]; then
        npm install
    else
        npm ci
    fi
    
    if [ $? -eq 0 ]; then
        print_success "Admin panel dependencies installed"
    else
        print_error "Failed to install admin panel dependencies"
        exit 1
    fi
    
    cd ..
}

# Install backend dependencies
install_backend() {
    print_status "Installing backend dependencies..."
    cd backend
    
    # Create virtual environment if it doesn't exist
    if [ ! -d "venv" ]; then
        python3 -m venv venv
    fi
    
    # Activate virtual environment and install dependencies
    source venv/bin/activate
    pip install -r requirements.txt
    
    if [ $? -eq 0 ]; then
        print_success "Backend dependencies installed"
    else
        print_error "Failed to install backend dependencies"
        exit 1
    fi
    
    deactivate
    cd ..
}

# Install scraper dependencies
install_scraper() {
    print_status "Installing scraper dependencies..."
    cd scraper
    
    # Create virtual environment if it doesn't exist
    if [ ! -d "venv" ]; then
        python3 -m venv venv
    fi
    
    # Activate virtual environment and install dependencies
    source venv/bin/activate
    pip install -r requirements.txt
    
    if [ $? -eq 0 ]; then
        print_success "Scraper dependencies installed"
    else
        print_error "Failed to install scraper dependencies"
        exit 1
    fi
    
    deactivate
    cd ..
}

# Start Docker services
start_docker_services() {
    print_status "Starting Docker services (PostgreSQL, Redis)..."
    
    # Start only the database and redis services
    docker-compose up -d postgres redis
    
    if [ $? -eq 0 ]; then
        print_success "Docker services started"
        
        # Wait for services to be ready
        print_status "Waiting for services to be ready..."
        sleep 10
        
        # Test database connection
        if docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
            print_success "PostgreSQL is ready"
        else
            print_warning "PostgreSQL may not be ready yet. You might need to wait a bit longer."
        fi
        
    else
        print_error "Failed to start Docker services"
        exit 1
    fi
}

# Setup database
setup_database() {
    print_status "Setting up database..."
    
    # Wait a bit more for postgres to be fully ready
    sleep 5
    
    # Create database if it doesn't exist
    docker-compose exec -T postgres psql -U postgres -c "CREATE DATABASE electthemnow;" 2>/dev/null || true
    
    print_success "Database setup complete"
}

# Print instructions
print_instructions() {
    echo ""
    echo "🎉 Development environment setup complete!"
    echo ""
    echo "Next steps:"
    echo "1. Update the .env file with your API keys and configuration"
    echo "2. Start the development servers:"
    echo ""
    echo "   # Start all services with Docker"
    echo "   docker-compose up"
    echo ""
    echo "   # OR start services individually:"
    echo "   # Backend API (in backend directory)"
    echo "   cd backend && source venv/bin/activate && uvicorn app.main:app --reload"
    echo ""
    echo "   # Frontend (in frontend directory)"
    echo "   cd frontend && npm start"
    echo ""
    echo "   # Admin Panel (in admin directory)"
    echo "   cd admin && npm start"
    echo ""
    echo "   # Scraper (in scraper directory)"
    echo "   cd scraper && source venv/bin/activate && python main.py"
    echo ""
    echo "3. Access the applications:"
    echo "   - Frontend: http://localhost:3000"
    echo "   - Backend API: http://localhost:8000"
    echo "   - API Docs: http://localhost:8000/docs"
    echo "   - Admin Panel: http://localhost:3001"
    echo ""
    echo "4. For more information, see:"
    echo "   - README.md"
    echo "   - docs/api.md"
    echo "   - docs/deployment.md"
    echo ""
    print_success "Happy coding! 🚀"
}

# Main execution
main() {
    echo "🗳️ ElectThemNOW! Development Setup"
    echo "=================================="
    echo ""
    
    # Check prerequisites
    print_status "Checking prerequisites..."
    check_docker
    check_node
    check_python
    echo ""
    
    # Setup environment
    setup_env
    echo ""
    
    # Install dependencies
    print_status "Installing dependencies..."
    install_frontend
    install_admin
    install_backend
    install_scraper
    echo ""
    
    # Start Docker services
    start_docker_services
    echo ""
    
    # Setup database
    setup_database
    echo ""
    
    # Print final instructions
    print_instructions
}

# Run main function
main
