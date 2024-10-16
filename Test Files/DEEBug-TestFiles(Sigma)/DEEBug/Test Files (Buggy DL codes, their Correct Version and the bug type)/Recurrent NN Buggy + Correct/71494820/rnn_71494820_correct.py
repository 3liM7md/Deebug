import numpy as np
import tensorflow as tf
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, LSTM, Dropout
from tensorflow.keras.layers import Normalization

def create_model(win=100, features=9):
    normalization_layer = Normalization(axis=-1)

    model = Sequential()
    model.add(normalization_layer)
    model.add(LSTM(128, activation='tanh', input_shape=(win, features), return_sequences=True))
    model.add(Dropout(0.1))
    model.add(LSTM(64, activation='tanh', return_sequences=True))
    model.add(Dropout(0.2))
    model.add(LSTM(32))
    model.add(Dense(1, activation='sigmoid'))

    model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    return model

def generate_dummy_data(sample_size=2315, time_steps=160, features=48):
    X = np.random.uniform(-1, 1, (sample_size, time_steps, features))
    Y = np.random.randint(0, 2, (sample_size, 1))
    return X, Y

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    win, features = 160, 48
    x_train, y_train = generate_dummy_data()
    x_test, y_test = generate_dummy_data(sample_size=300)

    model = create_model(win, features)
    normalization_layer = model.layers[0]
    normalization_layer.adapt(x_train)

    model.fit(x_train, y_train, epochs=3, shuffle=False, verbose=2)
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

score = main("model_name")

