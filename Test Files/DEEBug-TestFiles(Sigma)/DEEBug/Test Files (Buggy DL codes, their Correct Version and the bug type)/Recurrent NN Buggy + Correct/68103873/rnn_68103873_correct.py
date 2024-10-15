import tensorflow_hub as hub
import tensorflow as tf
import numpy as np
import os

module_url = "https://tfhub.dev/google/universal-sentence-encoder/4"

def generate_dummy_data(num_samples, n_sentences):
    string_data = [[str(i) for i in range(n_sentences)] for _ in range(num_samples)]
    labels = np.random.randint(0, 2, size=(num_samples, 1))
    return string_data, labels

def get_lstm_model(n_sentences):
    model = tf.keras.Sequential()
    embedding_layer = hub.KerasLayer(module_url, trainable=True)
    model.add(tf.keras.layers.InputLayer(input_shape=(n_sentences,), dtype=tf.string))
    model.add(tf.keras.layers.Lambda(lambda x: tf.reshape(embedding_layer(x), (-1, n_sentences, 512))))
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
    
    n_sentences = 3
    string_data, labels = generate_dummy_data(num_samples=1000, n_sentences=n_sentences)
    train_data = np.array(string_data[:800])
    test_data = np.array(string_data[800:])
    y_train = labels[:800]
    y_test = labels[800:]

    model = get_lstm_model(n_sentences)
    model.fit(train_data, y_train, epochs=5, batch_size=32)
    model.save(model_filename)
    score = model.evaluate(test_data, y_test, verbose=0)
    return score

if __name__ == '__main__':
    score = main("mymodel")
    print("Test loss:", score)
