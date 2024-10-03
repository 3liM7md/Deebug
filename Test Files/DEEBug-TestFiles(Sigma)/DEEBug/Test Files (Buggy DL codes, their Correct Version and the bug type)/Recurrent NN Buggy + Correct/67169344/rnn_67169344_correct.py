import numpy as np
import tensorflow as tf
import os
from tensorflow import keras
from tensorflow.keras import layers

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    x_train = np.random.rand(1000, 100, 256)
    y_train = np.random.randint(2, size=(1000, 1))
    x_test = np.random.rand(200, 100, 256)
    y_test = np.random.randint(2, size=(200, 1))

    model = keras.Sequential()
    model.add(layers.RNN(layers.LSTMCell(256), return_sequences=False))
    model.add(layers.Dropout(0.2))
    model.add(layers.Dense(256, activation="relu"))
    model.add(layers.Dropout(0.2))
    model.add(layers.Dense(1))
    model.add(layers.Activation(activation="sigmoid"))

    model.compile(
        loss=keras.losses.BinaryCrossentropy(),
        optimizer="adam",
        metrics=["accuracy"]
    )

    model.fit(x_train, y_train, epochs=10, batch_size=32)
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

if __name__ == "__main__":
    score = main("mymodel")
    print("Test loss, Test accuracy:", score)

