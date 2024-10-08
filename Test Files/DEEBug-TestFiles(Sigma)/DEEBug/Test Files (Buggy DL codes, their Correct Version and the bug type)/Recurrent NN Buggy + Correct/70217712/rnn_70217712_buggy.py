import numpy as np
import tensorflow as tf
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.metrics import Precision, Recall

data_length = 4
number_of_channels = 16
x_train = np.random.rand(17000, data_length, number_of_channels)
y_train = np.random.randint(0, 2, size=(17000, 1))
x_test = np.random.rand(4000, data_length, number_of_channels)
y_test = np.random.randint(0, 2, size=(4000, 1))

def F1_scores(y_true, y_pred):
    precision = Precision()(y_true, y_pred)
    recall = Recall()(y_true, y_pred)
    f1_score = 2 * ((precision * recall) / (precision + recall + tf.keras.backend.epsilon()))
    return tf.keras.backend.mean(f1_score)

def Sensitivity(y_true, y_pred):
    true_positives = tf.keras.backend.sum(tf.keras.backend.round(tf.keras.backend.clip(y_true * y_pred, 0, 1)))
    possible_positives = tf.keras.backend.sum(tf.keras.backend.round(tf.keras.backend.clip(y_true, 0, 1)))
    sensitivity = true_positives / (possible_positives + tf.keras.backend.epsilon())
    return tf.keras.backend.mean(sensitivity)

def Specificity(y_true, y_pred):
    true_negatives = tf.keras.backend.sum(tf.keras.backend.round(tf.keras.backend.clip((1 - y_true) * (1 - y_pred), 0, 1)))
    possible_negatives = tf.keras.backend.sum(tf.keras.backend.round(tf.keras.backend.clip(1 - y_true, 0, 1)))
    specificity = true_negatives / (possible_negatives + tf.keras.backend.epsilon())
    return tf.keras.backend.mean(specificity)

def load_model():
    model = Sequential()
    model.add(LSTM(5, recurrent_dropout=0.1, activation="relu", input_shape=(data_length, number_of_channels),
                   return_sequences=True, kernel_regularizer=tf.keras.regularizers.l1_l2(l1=0.00001, l2=0.00001)))
    model.add(Dense(512, activation='relu'))
    model.add(Dense(512, activation='relu'))
    model.add(Dropout(0.2))
    model.add(Dense(units=1, activation="sigmoid"))
    model.compile(optimizer=Adam(learning_rate=0.00001, clipvalue=1.5), loss='binary_crossentropy',
                  metrics=['accuracy', F1_scores, Sensitivity, Specificity], run_eagerly=True)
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

