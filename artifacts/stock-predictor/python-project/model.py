from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, r2_score
import numpy as np

def build_model():
    return LinearRegression()

def train_model(model, X, y):
    X = X.reshape(X.shape[0], -1)
    model.fit(X, y)
    return model

def generate_predictions(model, X, scaler):
    X = X.reshape(X.shape[0], -1)
    preds = model.predict(X)
    return scaler.inverse_transform(preds.reshape(-1, 1)).flatten()

def evaluate_model(model, X, y, scaler):
    X = X.reshape(X.shape[0], -1)
    preds = model.predict(X)

    preds = scaler.inverse_transform(preds.reshape(-1,1)).flatten()
    actual = scaler.inverse_transform(y.reshape(-1,1)).flatten()

    mse = mean_squared_error(actual, preds)
    r2 = r2_score(actual, preds)

    print("\nMSE:", mse)
    print("R2 Score:", r2)

    return mse, r2, preds, actual