import numpy as np
import os
from keras.models import Sequential
from keras.layers import Embedding, LSTM, Dense
from keras import regularizers
from keras.optimizers import Adam
import tensorflow as tf
from keras import metrics

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    num_samples = 10000
    max_word_count = 100
    dictionary_length = 1000
    num_classes = 2

    x_train = np.random.randint(dictionary_length, size=(num_samples, max_word_count))
    y_train = np.random.randint(num_classes, size=(num_samples, 1))
    y_train = tf.keras.utils.to_categorical(y_train, num_classes)

    x_test = np.random.randint(dictionary_length, size=(num_samples // 10, max_word_count))
    y_test = np.random.randint(num_classes, size=(num_samples // 10, 1))
    y_test = tf.keras.utils.to_categorical(y_test, num_classes)

    model = Sequential()
    model.add(Embedding(input_dim=dictionary_length, output_dim=60, input_length=max_word_count))
    model.add(LSTM(600))
    model.add(Dense(units=max_word_count, activation='tanh', kernel_regularizer=regularizers.l2(0.04), activity_regularizer=regularizers.l2(0.015)))
    model.add(Dense(units=max_word_count, activation='relu', kernel_regularizer=regularizers.l2(0.01), bias_regularizer=regularizers.l2(0.01)))
    model.add(Dense(2, activation='softmax', kernel_regularizer=regularizers.l2(0.001)))

    adam_optimizer = tf.keras.optimizers.legacy.Adam(learning_rate=0.001, decay=0.0001)
    model.compile(loss='categorical_crossentropy', optimizer=adam_optimizer,
                  metrics=[tf.keras.metrics.Accuracy(), metrics.AUC(), metrics.Precision(), metrics.Recall()])

    model.fit(x_train, y_train, epochs=3, batch_size=100)
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

if __name__ == "__main__":
    score = main('mymodel')
    print("Test loss, Test accuracy, Test AUC, Test Precision, Test Recall:", score)

