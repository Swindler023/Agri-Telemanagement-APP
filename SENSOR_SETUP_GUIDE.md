# Real Sensor Setup Guide

This guide explains how to connect your Agricultural Management System to real sensors and hardware.

## Quick Setup Steps

### 1. Install Required Dependencies
```bash
npm install serialport @serialport/parser-readline mqtt nodemailer modbus-serial
```

### 2. Configure Connection Type
Copy `env.example` to `.env` and set your connection type:
```bash
SENSOR_CONNECTION_TYPE=serial  # or mqtt, http, simulation
```

### 3. Connect Your Hardware
Choose your preferred connection method below.

---

## Connection Methods

### Method 1: Serial Connection (Arduino/Raspberry Pi)

**Best for**: Direct connection to microcontrollers

**Hardware Required**:
- Arduino Uno/Nano or Raspberry Pi
- USB cable
- Sensors (soil moisture, temperature, pH, etc.)

**Setup**:
1. Upload the provided `arduino-sensor-example.ino` to your Arduino
2. Connect sensors according to the pin diagram
3. Set your serial port in configuration:
   ```env
   SENSOR_CONNECTION_TYPE=serial
   SERIAL_PORT=COM3        # Windows: COM3, Linux: /dev/ttyUSB0
   SERIAL_BAUD_RATE=9600
   ```

**Wiring Diagram**:
```
Arduino Uno Connections:
├── A0 → Soil Moisture Sensor (Analog)
├── A1 → pH Sensor (Analog)
├── Pin 2 → DHT22 (Temperature/Humidity)
├── Pin 4 → Ultrasonic Trigger (Water Level)
├── Pin 5 → Ultrasonic Echo (Water Level)
├── Pin 8 → Relay Module (Pump Control)
└── GND/5V → Power rails
```

### Method 2: MQTT/WiFi Connection (IoT Sensors)

**Best for**: Distributed sensors, wireless deployment

**Hardware Required**:
- ESP32/ESP8266 with WiFi
- MQTT broker (Mosquitto, AWS IoT, etc.)
- Sensors with digital output

**Setup**:
1. Install MQTT broker (e.g., Mosquitto)
2. Configure your IoT devices to publish to MQTT topics
3. Set MQTT configuration:
   ```env
   SENSOR_CONNECTION_TYPE=mqtt
   MQTT_BROKER=mqtt://localhost:1883
   MQTT_USERNAME=your_username
   MQTT_PASSWORD=your_password
   ```

**MQTT Topic Structure**:
```
sensors/1/data    → {"type": "soil_moisture", "value": 45.2, "quality": "good"}
sensors/2/data    → {"type": "temperature", "value": 23.5, "quality": "good"}
actuators/1/command → {"command": "activate_pump", "duration": 300}
```

### Method 3: HTTP/REST API (Smart Sensors)

**Best for**: Sensors with built-in web interfaces

**Setup**:
1. Configure sensors with HTTP endpoints
2. Add API endpoints to your sensor database records
3. Set polling interval:
   ```env
   SENSOR_CONNECTION_TYPE=http
   HTTP_POLL_INTERVAL=30000  # 30 seconds
   ```

---

## Sensor Types & Specifications

### Soil Moisture Sensors
- **Capacitive Sensors**: SEN0193, STEMMA
- **Resistive Sensors**: FC-28 (budget option)
- **Range**: 0-100% moisture
- **Accuracy**: ±3% (capacitive), ±5% (resistive)

### Temperature/Humidity Sensors
- **DHT22**: ±0.5°C, ±2% RH
- **SHT30**: ±0.3°C, ±2% RH
- **DS18B20**: Waterproof, ±0.5°C

### Water Level Sensors
- **Ultrasonic**: HC-SR04, JSN-SR04T
- **Pressure**: 0-5V output, 0-10m range
- **Float Switches**: Simple on/off detection

### pH Sensors
- **Analog pH Kit**: 0-14 pH range
- **Digital pH**: I2C/UART communication
- **Calibration**: Required every 2-3 months

---

## Pump Control Integration

### Relay Control
```javascript
// Add to your sensor configuration
const relay = require('node-relay');

// Control pump via relay
function controlPump(pumpId, state) {
  relay.set(pumpId, state);
  console.log(`Pump ${pumpId} ${state ? 'ON' : 'OFF'}`);
}
```

### Modbus Control (Industrial)
```javascript
const ModbusRTU = require("modbus-serial");
const client = new ModbusRTU();

// Connect to Modbus device
client.connectRTUBuffered("/dev/ttyUSB0", { baudRate: 9600 });

// Control industrial pump
function controlIndustrialPump(address, value) {
  client.writeCoil(address, value);
}
```

---

## Database Schema Updates

Add these fields to your sensors table for real hardware:

```sql
ALTER TABLE sensors ADD COLUMN api_endpoint TEXT;
ALTER TABLE sensors ADD COLUMN hardware_address TEXT;
ALTER TABLE sensors ADD COLUMN calibration_offset REAL DEFAULT 0;
ALTER TABLE sensors ADD COLUMN calibration_scale REAL DEFAULT 1;
ALTER TABLE sensors ADD COLUMN last_calibration DATE;
```

---

## Alert System Configuration

Enable email alerts for sensor issues:

```env
ALERT_EMAIL_ENABLED=true
ALERT_EMAIL_SMTP_HOST=smtp.gmail.com
ALERT_EMAIL_SMTP_PORT=587
ALERT_EMAIL_USER=your-email@gmail.com
ALERT_EMAIL_PASS=your-app-password
ALERT_EMAIL_TO=farmer@yourfarm.com
```

---

## Troubleshooting

### Serial Connection Issues
```bash
# Check available ports
ls /dev/tty*          # Linux/Mac
wmic path Win32_SerialPort  # Windows

# Test connection
screen /dev/ttyUSB0 9600    # Linux/Mac
```

### MQTT Connection Issues
```bash
# Test MQTT broker
mosquitto_pub -h localhost -t sensors/test -m "Hello"
mosquitto_sub -h localhost -t sensors/+/data
```

### Sensor Reading Issues
- Check power supply (5V/3.3V)
- Verify wiring connections
- Calibrate sensors regularly
- Monitor data quality indicators

---

## Performance Optimization

### Data Processing
- **Filtering**: Remove outliers (>3 standard deviations)
- **Averaging**: Use rolling averages for stability
- **Validation**: Check sensor ranges and quality

### Database Optimization
- **Indexing**: Add indexes on timestamp and sensor_id
- **Archiving**: Move old data to archive tables
- **Compression**: Use SQLite compression for large datasets

### Network Optimization
- **Batching**: Send multiple readings in one packet
- **Compression**: Use gzip for HTTP/MQTT payloads
- **Caching**: Cache recent readings in memory

---

## Security Considerations

### Network Security
- Use TLS/SSL for MQTT and HTTP connections
- Implement authentication for all endpoints
- Use VPN for remote sensor access

### Data Security
- Encrypt sensitive configuration data
- Use secure passwords for MQTT/database
- Implement access logging

---

## Maintenance Schedule

### Daily
- Check sensor data quality
- Monitor connection status
- Review alerts and notifications

### Weekly
- Clean physical sensors
- Check battery levels (if applicable)
- Update firmware if needed

### Monthly
- Calibrate pH and other chemical sensors
- Check relay and pump operation
- Review and optimize thresholds

### Quarterly
- Deep clean all sensors
- Update software dependencies
- Review historical data and trends

---

## Support & Resources

### Documentation
- [Arduino Libraries](https://www.arduino.cc/reference/en/libraries/)
- [MQTT Protocol](https://mqtt.org/)
- [Node.js SerialPort](https://serialport.io/)

### Community
- [Arduino Forum](https://forum.arduino.cc/)
- [IoT Agriculture Groups](https://www.facebook.com/groups/iotagriculture/)
- [GitHub Issues](https://github.com/your-repo/issues)

### Professional Support
- Hardware calibration services
- Custom sensor integration
- Enterprise deployment consulting

---

## Example Configurations

### Small Farm (5 sensors)
```env
SENSOR_CONNECTION_TYPE=serial
SERIAL_PORT=COM3
SENSORS_COUNT=5
ALERT_EMAIL_ENABLED=true
```

### Medium Farm (20+ sensors)
```env
SENSOR_CONNECTION_TYPE=mqtt
MQTT_BROKER=mqtt://farm-server.local:1883
HTTP_POLL_INTERVAL=60000
PUMP_CONTROL_ENABLED=true
```

### Large Farm (100+ sensors)
```env
SENSOR_CONNECTION_TYPE=http
HTTP_POLL_INTERVAL=30000
ALERT_EMAIL_ENABLED=true
WEATHER_API_KEY=your-key
DATABASE_OPTIMIZATION=true
```

---

Ready to connect your sensors? Follow the setup for your preferred connection method and start monitoring your farm in real-time! 🚜🌾 