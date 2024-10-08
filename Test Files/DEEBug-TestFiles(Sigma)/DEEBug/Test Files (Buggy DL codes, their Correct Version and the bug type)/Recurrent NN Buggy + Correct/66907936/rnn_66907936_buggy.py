import numpy as np
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, TimeDistributed, Bidirectional

def generate_data(num_samples, num_features, num_steps_in, num_steps_out):
    X = np.random.rand(num_samples, num_steps_in, num_features)
    y = np.random.rand(num_samples, num_steps_out, num_features)
    return X, y

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    num_samples = 100
    num_features = 12
    num_steps_in = 11
    num_steps_out = 23

    model = Sequential()
    model.add(Bidirectional(LSTM(75, return_sequences=True), input_shape=(num_steps_in, num_features), merge_mode='concat'))
    model.add(Bidirectional(LSTM(50, return_sequences=True)))
    model.add(TimeDistributed(Dense(num_features, activation='softmax')))
    model.compile(loss='categorical_crossentropy', optimizer='adam', metrics=['accuracy'])
    model.summary()

    X, y = generate_data(num_samples, num_features, num_steps_in, num_steps_out)
    model.fit(X, y, epochs=1, batch_size=32, verbose=1)
    model.save(model_filename)
    score = model.evaluate(X, y, verbose=0)
    return score

if __name__ == '__main__':
    score = main("mymodel")
    print("Test loss:", score[0])
    print("Test accuracy:", score[1])

