# Cybership Carrier Integration Service

A production-ready shipping carrier integration service that provides real-time rates from multiple carriers. Currently implements UPS with extensible architecture for FedEx, USPS, and DHL.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- UPS Developer Account (for production)

### Installation

```bash
# Clone repository
git clone https://github.com/your-username/cybership-carrier-service.git
cd cybership-carrier-service

# Install dependencies
npm install

# Setup environment
cp .env.example .env.test

UPS_BASE_URL=https://onlinetools.ups.com/api
UPS_AUTH_URL=https://onlinetools.ups.com/security/v1/oauth/token
UPS_CLIENT_ID=your_client_id_here
UPS_CLIENT_SECRET=your_client_secret_here
UPS_ACCOUNT_NUMBER=your_account_number_here
```

### Running the Service
```bash

# Development mode (auto-restart)
npm run start:dev

# Production build
npm run build
npm run start:prod

# Running tests
npm test
npm run test:cov      # Coverage report

```

### ✅ Completed

Multi-Carrier Architecture - Extensible design for UPS, FedEx, USPS, DHL

UPS Rate Integration - Full UPS Rating API implementation

OAuth 2.0 Authentication - Token management with caching

Rate Shopping - Compare rates across carriers

Input Validation - Comprehensive request validation

Error Handling - Structured errors for all scenarios

Caching - Performance optimization for rates and tokens

API Documentation - Swagger/OpenAPI docs

Integration Tests - Stubbed tests with realistic payloads


🔄 In Progress / Planned
FedEx carrier integration

Label purchase functionality

Package tracking

Address validation

Distributed caching (Redis)


### 🔧 API Usage
# Get Shipping Rates
curl -X POST http://localhost:3000/api/v1/rates/shop \
  -H "Content-Type: application/json" \
  -d '{
    "origin": {
      "street1": "123 Main St",
      "city": "Atlanta",
      "state": "GA",
      "postalCode": "30301",
      "country": "US"
    },
    "destination": {
      "street1": "456 Oak St",
      "city": "New York",
      "state": "NY",
      "postalCode": "10001",
      "country": "US"
    },
    "packages": [{
      "weight": 5,
      "weightUnit": "LBS",
      "dimensions": {
        "length": 10,
        "width": 10,
        "height": 10,
        "unit": "IN"
      }
    }],
    "serviceLevel": "03",
    "currency": "USD"
  }'

  ## Response Example
[
  {
    "carrier": "UPS",
    "serviceLevel": "03",
    "serviceName": "UPS Ground",
    "deliveryDays": 3,
    "deliveryDate": "2024-01-05T17:00:00.000Z",
    "totalPrice": 14.25,
    "currency": "USD",
    "breakdown": [
      {
        "type": "Transportation",
        "amount": 15.75,
        "currency": "USD"
      }
    ]
  }
]

### 🏗️ Architecture Design
# Core Principles

Separation of Concerns - Each module has single responsibility

Extensibility - Easy to add new carriers and operations

Type Safety - Full TypeScript support with runtime validation

Resilience - Built-in error handling and retry mechanisms


### Running Test

# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov

# Specific test file
npm test -- carriers/ups-rate.integration.spec.ts


### 🏆 What Makes This Solution Production-Ready
1. Extensibility
Clear patterns for adding new carriers

Abstract base classes for shared functionality

Interface-driven design

2. Resilience
Comprehensive error handling

Retry logic with exponential backoff

Graceful degradation

3. Maintainability
Clean separation of concerns

Comprehensive testing

Full documentation

Type-safe throughout

4. Performance
Multi-level caching

Concurrent operations

Optimized HTTP handling

### 🔮 Future Improvements (Given More Time)
# Short-term (Next 2 weeks)
Circuit Breaker Pattern - Prevent cascade failures

Redis Integration - Distributed caching for scaling

FedEx Integration - Second carrier implementation

Rate Limiting - Protect carrier APIs from abuse

Medium-term (Next month)
Label Purchase - Full shipping label generation

Tracking API - Real-time package tracking

Address Validation - Carrier address verification

Webhook Support - Event-driven updates

# Long-term
Machine Learning - Rate prediction and optimization

Multi-region Deployment - Global carrier optimization

GraphQL API - Flexible querying for frontends

Mobile SDK - Native mobile integration

