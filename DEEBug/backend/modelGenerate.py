# model_generator.py

import numpy as np
from keras.models import Sequential
from keras.layers import Dense

def generateModel():
    # Fix random seed for reproducibility
    np.random.seed(7)

    # Generating dataset
    X = []
    Y = []
    count = 0

    while count < 10000:
        count += 1
        X.append(count / 10000)
        np.random.seed(count)
        Y.append((count + 1) / 100)

    # Convert to numpy arrays
    X = np.array(X)
    Y = np.array(Y)

    # Create model
    model = Sequential()
    model.add(Dense(50, input_dim=1, activation='relu'))
    model.add(Dense(50, activation='relu'))
    model.add(Dense(1, activation='linear'))

    model.compile(loss='mse', optimizer='adam')

    return model, X, Y