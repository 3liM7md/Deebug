import numpy as np
import os
from tensorflow.keras.layers import GRU, Dense, Dropout, Activation
from tensorflow.keras.models import Sequential
from sklearn import preprocessing

def create_dummy_data():
    X_train = np.random.rand(291314, 50, 8)
    Y_train = np.random.rand(291314, 5)
    X_test = np.random.rand(72829, 50, 8)
    Y_test = np.random.rand(72829, 5)
    return X_train, Y_train, X_test, Y_test

def normalize_data(X_train, X_test):
    scaler = preprocessing.MinMaxScaler()
    X_train_scaled = scaler.fit_transform(X_train.reshape(-1, 50*8)).reshape(-1, 50, 8)
    X_test_scaled = scaler.transform(X_test.reshape(-1, 50*8)).reshape(-1, 50, 8)
    return X_train_scaled, X_test_scaled

def build_model(input_shape, output_units):
    model = Sequential()
    model.add(GRU(units=50, input_shape=input_shape, return_sequences=False))
    model.add(Activation('relu'))
    model.add(Dropout(0.2))
    model.add(Dense(output_units))
    model.add(Activation('linear'))
    model.compile(loss='mse', optimizer='adam')
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"  
    
    NFS = 5
    X_train, Y_train, X_test, Y_test = create_dummy_data()
    X_train_scaled, X_test_scaled = normalize_data(X_train, X_test)
    model = build_model(X_train_scaled.shape[1:], NFS)
    model.fit(X_train_scaled, Y_train, batch_size=4000, validation_data=(X_test_scaled, Y_test), epochs=15)
    score = model.evaluate(X_test_scaled, Y_test, verbose=0)
    model.save(model_filename)
    return score

model_score = main('corrected_gru_model')
print('Model evaluation score:', model_score)