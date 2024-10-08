import numpy as np
import os
from tensorflow.keras.layers import LSTM, Dense, BatchNormalization, Masking
from tensorflow.keras.losses import BinaryCrossentropy
from tensorflow.keras.models import Sequential
from tensorflow.keras.optimizers import Nadam

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    samples, timesteps, features = 128, 4, 99
    X_train = np.random.rand(samples, timesteps, features)
    Y_train = np.random.randint(0, 2, size=(samples))
    X_test = np.random.rand(samples, timesteps, features)
    Y_test = np.random.randint(0, 2, size=(samples))
    model = Sequential()
    model.add(Masking(mask_value=0., input_shape=(timesteps, features)))
    model.add(LSTM(100, return_sequences=False))
    model.add(BatchNormalization())
    model.add(Dense(1, activation='sigmoid'))

    optimizer = Nadam(learning_rate=0.0001)
    loss = BinaryCrossentropy(from_logits=False)
    model.compile(loss=loss, optimizer=optimizer)
    model.fit(X_train, Y_train, batch_size=128)
    model.save(model_filename)
    score = model.evaluate(X_test, Y_test, verbose=0)
    return score

main('model_name')

