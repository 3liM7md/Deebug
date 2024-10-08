import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers, metrics
import numpy as np
import os

def create_model():
    model = keras.Sequential()
    model.add(layers.Dense(512, activation='relu', input_shape=(784,)))
    model.add(layers.Dropout(0.2))
    model.add(layers.Dense(10))
    model.compile(
        loss=keras.losses.CategoricalCrossentropy(from_logits=True),
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        metrics=[
            tf.keras.metrics.CategoricalAccuracy(),
            metrics.AUC(),
            metrics.Precision(),
            metrics.Recall()
        ]
    )
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    (x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()
    x_train = x_train.reshape(60000, 784).astype("float32") / 255
    x_test = x_test.reshape(10000, 784).astype("float32") / 255

    y_train = keras.utils.to_categorical(y_train)
    y_test = keras.utils.to_categorical(y_test)
    model = create_model()
    print(model.summary())
    model.fit(
        x_train, y_train,
        validation_data=(x_test, y_test),
        batch_size=64,
        epochs=10
    )
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

if __name__ == '__main__':
    results = main('my_model')