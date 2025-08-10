# API Documentation

## Overview

The ElectThemNOW! API provides programmatic access to real-time U.S. electoral polling data. Our RESTful API aggregates polling information from 50+ organizations and provides it in a structured, easy-to-consume format.

## Base URL

```
https://api.electthemnow.com/api/v1
```

## Authentication

All API requests require authentication using an API key. Include your API key in the Authorization header:

```
Authorization: Bearer your-api-key-here
```

### Getting an API Key

1. Visit [https://electthemnow.com/api/signup](https://electthemnow.com/api/signup)
2. Create an account and verify your email
3. Generate your API key from the dashboard
4. Start making requests!

## Rate Limits

| Tier | Hourly Limit | Daily Limit | Features |
|------|-------------|-------------|----------|
| Free | 1,000 | 10,000 | Basic access |
| Pro | 10,000 | 100,000 | Webhooks, priority support |

Rate limit headers are included in all responses:
- `X-RateLimit-Limit`: Your rate limit ceiling for that request
- `X-RateLimit-Remaining`: Number of requests remaining
- `X-RateLimit-Reset`: Time when the rate limit resets (Unix timestamp)

## Endpoints

### Races

```http
GET /api/v1/races
```

Get all current race data with polling aggregations.

**Parameters:**
- `state` (string, optional): Filter by state code (e.g., "CA")
- `race_type` (string, optional): Filter by race type ("presidential", "senate", "house", "local")
- `limit` (integer, optional): Number of results (1-500, default: 50)
- `offset` (integer, optional): Results to skip (default: 0)

**Example Response:**
```json
{
  "data": [
    {
      "id": "2024-president-national",
      "name": "2024 Presidential Election",
      "race_type": "presidential",
      "state": null,
      "district": null,
      "candidates": [
        {
          "name": "Democratic Candidate",
          "party": "Democrat",
          "polling_average": 48.5,
          "trend": "+1.2"
        },
        {
          "name": "Republican Candidate",
          "party": "Republican", 
          "polling_average": 46.8,
          "trend": "-0.8"
        }
      ],
      "aggregation": {
        "total_polls": 156,
        "last_updated": "2024-08-02T14:00:00Z",
        "confidence_interval": "±2.1%",
        "tossup": true
      }
    }
  ],
  "meta": {
    "total": 435,
    "page": 1,
    "per_page": 50
  }
}
```

### Individual Race

```http
GET /api/v1/races/{race_id}
```

Get detailed information for a specific race.

**Parameters:**
- `race_id` (string, required): Unique race identifier

### Polls

```http
GET /api/v1/polls
```

Get raw polling data with metadata.

**Parameters:**
- `race_id` (string, optional): Filter by race ID
- `pollster` (string, optional): Filter by pollster name
- `date_from` (date, optional): Start date (YYYY-MM-DD)
- `date_to` (date, optional): End date (YYYY-MM-DD)

### States

```http
GET /api/v1/states
```

Get aggregated data for all states.

**Parameters:**
- `race_type` (string, optional): Filter by race type

## Error Handling

The API uses conventional HTTP response codes:

- `200` - Success
- `400` - Bad Request (invalid parameters)
- `401` - Unauthorized (invalid API key)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

**Error Response Format:**
```json
{
  "error": "Invalid API key",
  "status_code": 401,
  "timestamp": "2024-08-02T14:00:00Z"
}
```

## Data Freshness

- **Daily Updates**: All data is refreshed daily at 9:00 AM EST
- **Breaking Polls**: New polls are added within 1 hour of publication
- **Historical Data**: Available back to 2020 election cycle

## SDKs and Wrappers

Official SDKs are available for:

- **Python**: `pip install electthemnow`
- **JavaScript/Node.js**: `npm install electthemnow`
- **R**: `install.packages("electthemnow")`

## Webhooks (Pro Tier)

Subscribe to real-time updates when new polls are published:

```http
POST /api/v1/webhooks
```

**Payload:**
```json
{
  "url": "https://your-site.com/webhook",
  "events": ["poll.created", "race.updated"],
  "filters": {
    "race_types": ["presidential", "senate"]
  }
}
```

## Support

- **Documentation**: [https://docs.electthemnow.com](https://docs.electthemnow.com)
- **Email Support**: [api@electthemnow.com](mailto:api@electthemnow.com)
- **Status Page**: [https://status.electthemnow.com](https://status.electthemnow.com)
- **GitHub Issues**: [https://github.com/electthemnow/api/issues](https://github.com/electthemnow/api/issues)
