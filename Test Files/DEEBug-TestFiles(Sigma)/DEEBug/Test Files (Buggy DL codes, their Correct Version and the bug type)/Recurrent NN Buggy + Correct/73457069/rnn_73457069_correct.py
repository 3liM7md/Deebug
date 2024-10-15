import numpy as np
import os
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense

def generate_dummy_data(num_samples, sequence_length):
    x_train = np.random.rand(num_samples, sequence_length, 1)
    y_train = np.random.rand(num_samples, 1)
    x_test = np.random.rand(num_samples, sequence_length, 1)
    y_test = np.random.rand(num_samples, 1)

    x_train = (x_train - np.mean(x_train)) / np.std(x_train)
    y_train = (y_train - np.mean(y_train)) / np.std(y_train)
    x_test = (x_test - np.mean(x_test)) / np.std(x_test)
    y_test = (y_test - np.mean(y_test)) / np.std(y_test)
    return x_train, y_train, x_test, y_test

def create_model():
    model = Sequential()
    model.add(LSTM(50, input_shape=(10000, 1)))
    model.add(Dense(1))

    def scheduler(epoch, lr):
        if epoch < 400:
            return lr
        else:
            return lr * tf.math.exp(-0.01)

    model.compile(loss="mean_absolute_error", optimizer=tf.keras.optimizers.Adam(learning_rate=0.005))
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    num_samples = 57
    sequence_length = 10000
    x_train, y_train, x_test, y_test = generate_dummy_data(num_samples, sequence_length)
    model = create_model()
    model.fit(x_train, y_train, epochs=2000, batch_size=32, validation_data=(x_test, y_test))
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

if __name__ == "__main__":
    score = main('lstm_model')
    print("Test loss:", score)

