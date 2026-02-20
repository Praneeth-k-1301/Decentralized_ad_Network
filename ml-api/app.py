from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import warnings

warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)


def initialize_behavioral_dataset(n_samples=1000):
    """
    
    Fraud criteria:
    - clickFrequency > 10 AND timeInterval < 2000ms -> fraud (label = 0)
    - Otherwise -> valid (label = 1)
    """
    np.random.seed(42)
    
    data = []
    
    for _ in range(n_samples):
        # Balanced behavior for demo
        click_frequency = np.random.randint(1, 15)
        time_interval = np.random.randint(500, 10000)
        device_type = np.random.choice(['mobile', 'desktop', 'tablet'])
        
        # Labeling logic: Balanced for demo
        # Fraud if Very fast (< 2000ms) OR High frequency (> 5)
        if click_frequency > 5 or time_interval < 2000:
            label = 0  # Fraud
        else:
            label = 1  # Valid
        
        data.append({
            'clickFrequency': click_frequency,
            'timeInterval': time_interval,
            'deviceType': device_type,
            'label': label
        })
    
    return pd.DataFrame(data)

# Encode device type
def encode_device(device_type):
    """Convert device type to numeric value"""
    device_map = {'mobile': 0, 'desktop': 1, 'tablet': 2}
    return device_map.get(device_type.lower(), 1)  # default to desktop

# Load behavioral dataset for pattern recognition
print("Initializing behavioral tracking dataset...")
df = initialize_behavioral_dataset(1000)

# Prepare features
X = df[['clickFrequency', 'timeInterval', 'deviceType']].copy()
X['deviceType'] = X['deviceType'].apply(encode_device)
y = df['label']

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Random Forest Classifier
print("Training Random Forest Classifier...")
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate model
accuracy = model.score(X_test, y_test)
print(f"Model trained successfully! Accuracy: {accuracy * 100:.2f}%")
print(f"Training samples: {len(X_train)}, Test samples: {len(X_test)}")
print(f"Fraud samples: {(y == 0).sum()}, Valid samples: {(y == 1).sum()}")

@app.route('/')
def home():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'Fraud Detection ML API',
        'accuracy': f"{accuracy * 100:.2f}%",
        'model': 'RandomForestClassifier',
        'endpoints': {
            '/predict': 'POST - Predict fraud for click data'
        }
    })

@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict fraud for given click data
    
    Input JSON format:
    {
        "clickFrequency": 5,
        "timeInterval": 2500,
        "deviceType": "desktop",
        "walletAddress": "0x..." (optional)
    }
    
    OR
    
    {
        "features": [clickFrequency, timeInterval, deviceType]
    }
    
    Output:
    {
        "result": 1  // 1 = valid, 0 = fraud
    }
    """
    try:
        data = request.get_json()
        
        # Handle both input formats
        if 'features' in data:
            # Array format: [clickFrequency, timeInterval, deviceType]
            features = data['features']
            click_frequency = features[0]
            time_interval = features[1]
            device_type = features[2] if len(features) > 2 else 'desktop'
        else:
            # Object format
            click_frequency = data.get('clickFrequency', 1)
            time_interval = data.get('timeInterval', 1000)
            device_type = data.get('deviceType', 'desktop')
        
        # Encode device type
        device_encoded = encode_device(device_type)
        
        # Prepare features for prediction
        features_array = np.array([[click_frequency, time_interval, device_encoded]])
        
        # Make prediction
        prediction = model.predict(features_array)[0]
        probability = model.predict_proba(features_array)[0]
        
        print(f"\n--- Prediction Request ---")
        print(f"Frequency: {click_frequency} (Limit: 5)")
        print(f"Interval:  {time_interval}ms (Minimum: 2000ms)")
        print(f"Result:    {'✅ VALID' if prediction == 1 else '🛑 FRAUD'} ({max(probability)*100:.1f}% confidence)")
        
        return jsonify({
            'result': int(prediction),
            'confidence': float(max(probability)),
            'message': 'Valid click' if prediction == 1 else 'Fraudulent click detected'
        })
        
    except Exception as e:
        print(f"Error in prediction: {str(e)}")
        return jsonify({
            'error': str(e),
            'message': 'Invalid request format'
        }), 400

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🚀 Fraud Detection ML API Starting...")
    print("="*50)
    print(f"📊 Model Accuracy: {accuracy * 100:.2f}%")
    print("🌐 Running on http://localhost:5000")
    print("📡 Endpoints:")
    print("   GET  / - Health check")
    print("   POST /predict - Fraud prediction")
    print("="*50 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
