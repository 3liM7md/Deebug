import tensorflow as tf
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = Sequential()
    model.add(LSTM(64, input_shape=(3, 1)))
    model.add(Dense(4))
    model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    model.summary()

    inputs = tf.constant([[1.0, 2.0, 3.0], [2.0, 3.0, 4.0], [3.0, 4.0, 5.0], [4.0, 5.0, 6.0]], dtype=tf.float32)
    outputs = tf.constant([0, 1, 2, 3])

    dataset = tf.data.Dataset.from_tensor_slices((inputs[..., None], outputs)).batch(2)
    model.fit(dataset, epochs=2)
    model.save(model_filename)
    x_test = tf.constant([[1.0, 2.0, 3.0], [2.0, 3.0, 4.0]], dtype=tf.float32)[..., None]
    y_test = tf.constant([0, 1], dtype=tf.int32)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

main('lstm_model')