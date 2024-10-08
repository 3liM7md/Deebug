import numpy as np
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, LSTM, Dropout
from tensorflow.keras.optimizers import Adam


def create_model(win=100, features=9):
    model = Sequential()
    model.add(LSTM(128, activation='relu', input_shape=(win, features), return_sequences=True))
    model.add(Dropout(0.1))
    model.add(LSTM(64, activation='relu', return_sequences=True))
    model.add(Dropout(0.2))
    model.add(LSTM(32))
    model.add(Dense(1, activation='sigmoid'))
    model.compile(optimizer=Adam(), loss='binary_crossentropy', metrics=['accuracy'])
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
    
    model = create_model()
    win, features = 160, 48
    x_train, y_train = generate_dummy_data(sample_size=2315, time_steps=win, features=features)
    model.fit(x_train, y_train, epochs=3, shuffle=False, verbose=2)
    model.save(model_filename)
    x_test, y_test = generate_dummy_data(sample_size=300, time_steps=win, features=features)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

score = main("model_name")
print(score)