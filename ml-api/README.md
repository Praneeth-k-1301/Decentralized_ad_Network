# ML API - Fraud Detection

A simple Flask API for detecting fraudulent ad clicks using Machine Learning.

## Features

- **Random Forest Classifier** for fraud detection
- **Synthetic dataset generation** with 1000 samples
- **Fraud detection logic**: 
  - `clickFrequency > 10` AND `timeInterval < 2000ms` → Fraud (0)
  - Otherwise → Valid (1)
- **REST API endpoint** for real-time predictions
- **No database required** - model trained in-memory on startup

## Setup

### 1. Create Virtual Environment (Recommended)

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

## Running the API

```bash
python app.py
```

The API will start on `http://localhost:5000`

## API Endpoints

### GET `/`

Health check and API information.

**Response:**
```json
{
  "status": "ok",
  "message": "Fraud Detection ML API",
  "accuracy": "95.50%",
  "model": "RandomForestClassifier",
  "endpoints": {
    "/predict": "POST - Predict fraud for click data"
  }
}
```

### POST `/predict`

Predict whether a click is fraudulent.

**Request Format 1 (Object):**
```json
{
  "clickFrequency": 5,
  "timeInterval": 2500,
  "deviceType": "desktop",
  "walletAddress": "0x..." 
}
```

**Request Format 2 (Array):**
```json
{
  "features": [5, 2500, "desktop"]
}
```

**Response:**
```json
{
  "result": 1,
  "confidence": 0.95,
  "message": "Valid click"
}
```

Where:
- `result`: `1` = Valid click, `0` = Fraudulent click
- `confidence`: Model confidence (0.0 to 1.0)
- `message`: Human-readable result

## Model Details

### Features
1. **clickFrequency** (int): Number of clicks in the session
2. **timeInterval** (int): Time interval in milliseconds
3. **deviceType** (string): Device type - 'mobile', 'desktop', or 'tablet'

### Fraud Labeling Logic
```python
if clickFrequency > 10 and timeInterval < 2000:
    label = 0  # Fraud
else:
    label = 1  # Valid
```

### Model Training
- **Algorithm**: Random Forest Classifier (100 estimators)
- **Training samples**: 800 (80% of dataset)
- **Test samples**: 200 (20% of dataset)
- **Expected accuracy**: ~95%+
- **Training**: Automatic on API startup

## Testing

### Using curl

```bash
# Test valid click
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"clickFrequency": 5, "timeInterval": 3000, "deviceType": "desktop"}'

# Test fraudulent click
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"clickFrequency": 15, "timeInterval": 1000, "deviceType": "mobile"}'
```

### Using Python

```python
import requests

response = requests.post('http://localhost:5000/predict', json={
    'clickFrequency': 5,
    'timeInterval': 3000,
    'deviceType': 'desktop'
})

print(response.json())
# Output: {'result': 1, 'confidence': 0.95, 'message': 'Valid click'}
```

## Integration with Backend

The Express backend (port 3001) sends click data to this API:

```
Frontend (React) → Backend (Express:3001) → ML API (Flask:5000)
                                         ↓
                                   Smart Contract
```

## Project Structure

```
ml-api/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

## Dependencies

- **Flask** 3.0.0 - Web framework
- **flask-cors** 4.0.0 - CORS support
- **numpy** 1.26.2 - Numerical computations
- **pandas** 2.1.4 - Data manipulation
- **scikit-learn** 1.3.2 - Machine learning library

## Development

The API runs in debug mode by default for development. For production:

```python
app.run(host='0.0.0.0', port=5000, debug=False)
```

## Notes

- Model is trained in-memory on each startup (takes ~1 second)
- No persistent storage or database required
- Synthetic data ensures consistent training
- CORS enabled for frontend integration
- Supports both object and array input formats

## License

ISC
