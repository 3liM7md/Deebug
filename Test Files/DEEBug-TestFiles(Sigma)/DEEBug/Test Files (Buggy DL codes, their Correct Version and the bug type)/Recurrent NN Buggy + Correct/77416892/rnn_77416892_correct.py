from keras.models import Sequential
from keras.layers import LSTM, Dense
import numpy as np
import os

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    X = np.array([3.13, 4.12, 9.12, 2.56, 7.89, 1.23])
    y = np.array([1, 0, 0, 1, 0, 1])
    X = X.reshape(X.shape[0], 1, 1) 

    lstm_layer_size_1 = 64
    lstm_layer_size_2 = 32
    optimizer = 'adam'
    epochs = 50

    model = Sequential()
    model.add(LSTM(lstm_layer_size_1, activation='tanh', return_sequences=True, input_shape=(1, 1)))
    model.add(LSTM(lstm_layer_size_2, activation='tanh'))
    model.add(Dense(1, activation='sigmoid'))
    model.compile(optimizer=optimizer, loss='binary_crossentropy', metrics=['accuracy'])
    model.fit(X, y, batch_size=len(X), epochs=epochs, verbose=0)
    model.save(model_filename)
    score = model.evaluate(X, y, verbose=0)
    return score

if __name__ == '__main__':
    score = main('mymodel')
    print(f"Test loss: {score[0]}, Test accuracy: {score[1]}")

