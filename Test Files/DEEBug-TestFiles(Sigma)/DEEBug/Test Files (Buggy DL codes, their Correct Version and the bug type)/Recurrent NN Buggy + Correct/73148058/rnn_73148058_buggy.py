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
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
    model.summary()

    inputs = [[1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5, 6]]
    outputs = [[4], [5], [6], [7]]
    dataset = tf.data.Dataset.from_tensor_slices((inputs, outputs)).batch(2)

    model.fit(dataset, epochs=2)
    model.save(model_filename)
    x_test = tf.constant([[1, 2, 3], [2, 3, 4]], dtype=tf.float32)[..., None]
    y_test = tf.constant([[4], [5]], dtype=tf.float32)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

main('lstm_model')