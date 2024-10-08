import tensorflow_hub as hub
import tensorflow as tf
import numpy as np
import os

module_url = "https://tfhub.dev/google/universal-sentence-encoder/4"

def generate_dummy_data(num_samples):
    string_data = [["string_1", "string_2", "string_3"] for _ in range(num_samples)]
    labels = np.random.randint(0, 2, size=(num_samples, 1))
    return string_data, labels

def get_lstm_model():
    model = tf.keras.Sequential()
    embedding_layer = hub.KerasLayer(module_url)
    model.add(tf.keras.layers.InputLayer(input_shape=(3,), dtype=tf.string))
    model.add(tf.keras.layers.Lambda(lambda y: tf.expand_dims(embedding_layer(tf.squeeze(y)), 1)))
    model.add(tf.keras.layers.LSTM(128, return_sequences=False))
    model.add(tf.keras.layers.Dense(1, activation="sigmoid"))
    model.compile(optimizer="adam", loss="binary_crossentropy")
    model.summary()
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    string_data, labels = generate_dummy_data(num_samples=1000)
    train_data = np.array(string_data[:800])
    test_data = np.array(string_data[800:])
    y_train = labels[:800]
    y_test = labels[800:]
    model = get_lstm_model()
    model.fit(train_data, y_train, epochs=5, batch_size=32)
    model.save(model_filename) 
    score = model.evaluate(test_data, y_test, verbose=0)
    return score

if __name__ == '__main__':
    score = main('mymodel')
    print("Test loss:", score)
