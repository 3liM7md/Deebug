import numpy as np
import tensorflow as tf
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, Flatten
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.metrics import Precision, Recall

data_length = 4
number_of_channels = 16
x_train = np.random.rand(17000, data_length, number_of_channels)
y_train = np.random.randint(0, 2, size=(17000, 1))
x_test = np.random.rand(4000, data_length, number_of_channels)
y_test = np.random.randint(0, 2, size=(4000, 1))

def load_model():
    model = Sequential()
    model.add(LSTM(5, recurrent_dropout=0.2, kernel_initializer=tf.keras.initializers.RandomNormal(mean=0.0, stddev=0.00001, seed=7),
                   activation="relu", input_shape=(data_length, number_of_channels), return_sequences=True))
    model.add(Flatten())
    model.add(Dense(512, activation='relu'))
    model.add(Dense(512, activation='relu'))
    model.add(Dropout(0.2))
    model.add(Dense(units=1, activation="sigmoid"))
    model.compile(optimizer=Adam(learning_rate=0.00001, clipvalue=1.5), loss='binary_crossentropy',
                  metrics=['accuracy', Precision(name='precision'), Recall(name='recall')], run_eagerly=True)
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = load_model()
    model.fit(x_train, y_train, epochs=10, batch_size=32, validation_data=(x_test, y_test))
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

if __name__ == '__main__':
    score = main('my_model')
    print("Test loss:", score[0])
    print("Test accuracy:", score[1])
    print("Test precision:", score[2])
    print("Test recall:", score[3])

