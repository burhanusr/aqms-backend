# Air Quality Monitoring System (AQMS)

Backend service for **AQMS (Air Quality Monitoring System)**. Responsible for device management, sensor data ingestion, air quality processing, and real-time communication via MQTT.

This project is built with **Node.js, TypeScript, Express**, and **Prisma (v7)**.

---

## Features

- 🌡️ Real-time air quality monitoring
- 📊 AQI (Air Quality Index) calculation (US EPA standard)
- 🚨 Configurable alert rules and notifications
- 📈 Historical data tracking and analytics
- 🔌 MQTT protocol support for IoT devices
- 📡 RESTful API for data access
- 🎯 Clean Architecture with repository pattern
- 🔒 Type-safe with TypeScript and Zod validation
- 📝 Comprehensive logging with Winston
- 🗄️ MySQL database with Prisma ORM v7

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MySQL/MariaDB
- **ORM**: Prisma v7
- **MQTT Broker**: EMQX
- **Logger**: Winston
- **Validation**: Zod
- **Security**: Helmet, CORS

---

## Project Structure

```
src/
├── app.ts                                  # Express app setup
├── server.ts                               # Server entry point
├── config/                                 # Configuration
│   ├── env.ts                              # Environment validation
│   ├── app.config.ts                       # App configuration
│   ├── db.config.ts                        # Database configuration
│   ├── mqtt.config.ts                      # MQTT configuration
│   └── index.ts
├── modules/                                # Domain modules
│   ├── device/                             # Device management
│   ├── parameter/                          # Parameter management
│   ├── aq-index/                           # Air Quality Index Standard management
│   ├── calculation/                        # Data ingestion (MQTT/HTTP)
│   └── dashboard/                          # Dashboard analytics
├── infrastructure/                         # Infrastructure layer
│   ├── database/
│   │   └── prisma/
│   │       ├── index.ts
│   │       ├── client.ts                   # Prisma client
│   │       ├── adapter.ts                  # Database adapter
│   │       └── repositories/               # Repository implementations
│   ├── mqtt/
│   │   ├── mqtt.client.ts                  # MQTT client wrapper
│   │   ├── mqtt.subscriber.ts              # MQTT message handler
│   │   └── index.ts
│   └── logger/
│       └── winston.ts                      # Winston logger setup
└── shared/                                 # Shared utilities
    ├── utils/
    │   ├── app-error.ts                    # Custom error class
    │   └── async-handler.ts                # Async error handler
    └── middlewares/
        ├── error.middleware.ts             # Global error handler
        ├── not-found.middleware.ts         # 404 handler
        ├── request-logging.middleware.ts   # HTTP request logger
        └── validate.middleware.ts          # Zod validation middleware
```

---

## Installation

### Prerequisites

- Node.js (v18 or higher)
- MySQL/MariaDB
- MQTT Broker (EMQX recommended)

### Setup Steps

1. **Clone the repository**

```bash
git clone <repository-url>
cd aqms-backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment variables**

Copy the example file `.env.example` in the root directory:

```bash
cp .env.example .env
```

4. **Generate Prisma Client**

```bash
npm run prisma:generate
```

5. **Run database migrations**

```bash
npm run prisma:migrate
```

6. **Running the server**

**Development**

```bash
npm run dev
```

**Production**

```bash
npm run build
npm start
```

The server starts on `http://localhost:8000` (or the port defined in `.env`).

---

## MQTT Integration

### Topics

**Telemetry** (Device → Server)

```
Topic: aqms/{env}/telemetry/{deviceCode}
Payload: {
  "timestamp": "2025-01-14T10:30:00Z",
  "data": {
    { "parameteCode": "PM25", "value": 35.5},
    { "parameteCode": "PM10", "value": 55.2},
    { "parameteCode": "TEMP", "value": 25.3},
    { "parameteCode": "HUM", "value": 65.0},
  }
}
```

### Example: Publishing Telemetry Data

Using MQTT.js:

```javascript
const mqtt = require("mqtt");
const client = mqtt.connect("mqtt://broker.emqx.io:1883");

client.on("connect", () => {
  const payload = {
    deviceId: 'DEV001',
    timestamp: new Date().toISOString(),
    data: {
      { parameteCode: 'PM25', value: 35.5},
      { parameteCode: 'PM10', value: 55.2},
      { parameteCode: 'TEMP', value: 25.3},
      { parameteCode: 'HUM', value: 65.0},
    },
  };

  client.publish("aqms/dev/telemetry/DEV001", JSON.stringify(payload));
});
```

---

## Support

For issues and questions, please open an issue in the repository.
