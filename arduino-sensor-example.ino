/*
 * Agricultural Sensor System - Arduino Code
 * This code reads multiple sensors and sends data to the Node.js server
 * 
 * Required Libraries:
 * - ArduinoJson (install via Library Manager)
 * - DHT sensor library (for temperature/humidity)
 * 
 * Sensor Connections:
 * - Soil Moisture (Analog): A0
 * - DHT22 (Temperature/Humidity): Pin 2
 * - Water Level (Ultrasonic): Trigger Pin 4, Echo Pin 5
 * - pH Sensor (Analog): A1
 */

#include <ArduinoJson.h>
#include <DHT.h>

// Sensor Pin Definitions
#define SOIL_MOISTURE_PIN A0
#define DHT_PIN 2
#define ULTRASONIC_TRIGGER_PIN 4
#define ULTRASONIC_ECHO_PIN 5
#define PH_SENSOR_PIN A1

// DHT22 Temperature & Humidity Sensor
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

// Sensor Configuration
const int SENSOR_COUNT = 5;
const int SEND_INTERVAL = 5000; // Send data every 5 seconds

// Sensor IDs (must match your database)
const int SOIL_MOISTURE_SENSOR_ID = 1;
const int TEMPERATURE_SENSOR_ID = 2;
const int HUMIDITY_SENSOR_ID = 3;
const int WATER_LEVEL_SENSOR_ID = 4;
const int PH_SENSOR_ID = 5;

// Calibration values (adjust based on your sensors)
const float SOIL_MOISTURE_MIN = 0.0;    // Dry soil
const float SOIL_MOISTURE_MAX = 1023.0; // Wet soil
const float PH_NEUTRAL = 7.0;
const float PH_VOLTAGE_OFFSET = 0.0;

unsigned long lastSensorRead = 0;

void setup() {
  Serial.begin(9600);
  
  // Initialize DHT sensor
  dht.begin();
  
  // Initialize ultrasonic sensor pins
  pinMode(ULTRASONIC_TRIGGER_PIN, OUTPUT);
  pinMode(ULTRASONIC_ECHO_PIN, INPUT);
  
  // Initialize serial communication
  Serial.println("Agricultural Sensor System Started");
  Serial.println("Waiting for sensor readings...");
  
  delay(2000); // Let sensors stabilize
}

void loop() {
  unsigned long currentTime = millis();
  
  // Check if it's time to read sensors
  if (currentTime - lastSensorRead >= SEND_INTERVAL) {
    readAndSendSensors();
    lastSensorRead = currentTime;
  }
  
  // Check for incoming commands from Node.js
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    handleCommand(command);
  }
  
  delay(100); // Small delay to prevent overwhelming the system
}

void readAndSendSensors() {
  // Read soil moisture
  float soilMoisture = readSoilMoisture();
  sendSensorData(SOIL_MOISTURE_SENSOR_ID, "soil_moisture", soilMoisture, "%");
  
  // Read temperature and humidity
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  
  if (!isnan(temperature)) {
    sendSensorData(TEMPERATURE_SENSOR_ID, "temperature", temperature, "°C");
  }
  
  if (!isnan(humidity)) {
    sendSensorData(HUMIDITY_SENSOR_ID, "humidity", humidity, "%");
  }
  
  // Read water level
  float waterLevel = readWaterLevel();
  if (waterLevel > 0) {
    sendSensorData(WATER_LEVEL_SENSOR_ID, "water_level", waterLevel, "cm");
  }
  
  // Read pH
  float phValue = readPH();
  sendSensorData(PH_SENSOR_ID, "ph", phValue, "pH");
}

float readSoilMoisture() {
  int rawValue = analogRead(SOIL_MOISTURE_PIN);
  // Convert to percentage (0-100%)
  float percentage = map(rawValue, SOIL_MOISTURE_MIN, SOIL_MOISTURE_MAX, 0, 100);
  return constrain(percentage, 0, 100);
}

float readWaterLevel() {
  // Ultrasonic sensor reading
  digitalWrite(ULTRASONIC_TRIGGER_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(ULTRASONIC_TRIGGER_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(ULTRASONIC_TRIGGER_PIN, LOW);
  
  long duration = pulseIn(ULTRASONIC_ECHO_PIN, HIGH);
  float distance = (duration * 0.034) / 2; // Convert to cm
  
  // Convert distance to water level (depends on tank height)
  float tankHeight = 100.0; // Tank height in cm
  float waterLevel = tankHeight - distance;
  
  return max(0.0, waterLevel);
}

float readPH() {
  int rawValue = analogRead(PH_SENSOR_PIN);
  float voltage = rawValue * (5.0 / 1023.0);
  
  // Convert voltage to pH (calibration needed)
  float ph = 7.0 + ((voltage - 2.5) / 0.18);
  
  return constrain(ph, 0, 14);
}

void sendSensorData(int sensorId, String type, float value, String unit) {
  // Create JSON object
  StaticJsonDocument<200> doc;
  doc["sensorId"] = sensorId;
  doc["type"] = type;
  doc["value"] = value;
  doc["unit"] = unit;
  doc["quality"] = "good";
  doc["timestamp"] = millis();
  
  // Send JSON to serial
  String output;
  serializeJson(doc, output);
  Serial.println(output);
}

void handleCommand(String command) {
  // Parse incoming JSON commands
  StaticJsonDocument<200> doc;
  DeserializationError error = deserializeJson(doc, command);
  
  if (error) {
    Serial.println("Error parsing command");
    return;
  }
  
  int deviceId = doc["deviceId"];
  String cmd = doc["command"];
  float value = doc["value"];
  
  // Handle different commands
  if (cmd == "calibrate_soil_moisture") {
    // Calibrate soil moisture sensor
    Serial.println("Calibrating soil moisture sensor...");
    // Implementation depends on your calibration method
  } else if (cmd == "activate_pump") {
    // Activate irrigation pump
    Serial.println("Activating pump for device " + String(deviceId));
    // Add pump control logic here
  } else if (cmd == "get_status") {
    // Send sensor status
    sendSystemStatus();
  }
}

void sendSystemStatus() {
  StaticJsonDocument<300> doc;
  doc["type"] = "system_status";
  doc["uptime"] = millis();
  doc["free_memory"] = getFreeMemory();
  doc["sensors_active"] = SENSOR_COUNT;
  doc["last_error"] = "none";
  
  String output;
  serializeJson(doc, output);
  Serial.println(output);
}

int getFreeMemory() {
  extern int __heap_start, *__brkval;
  int v;
  return (int) &v - (__brkval == 0 ? (int) &__heap_start : (int) __brkval);
}

// Add more sensor reading functions as needed
float readFlowRate() {
  // Implementation for flow rate sensor
  return 0.0;
}

float readPressure() {
  // Implementation for pressure sensor
  return 0.0;
}

void controlPump(int pumpId, bool state) {
  // Implementation for pump control
  // Use relay or other switching mechanism
} 