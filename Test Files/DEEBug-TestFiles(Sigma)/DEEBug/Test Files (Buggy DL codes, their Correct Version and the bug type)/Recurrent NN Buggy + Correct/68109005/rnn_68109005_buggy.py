import numpy as np
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dropout, Conv1D, MaxPooling1D, Flatten, Dense
from tensorflow.keras.regularizers import l2
import os

seq_len = 29907
num_steps = 1100
num_features = 1
X_train = np.random.rand(num_steps, seq_len, num_features)
y_train = np.random.randint(0, 5, size=(num_steps, 1))

def create_model():
    num_classes = 5
    model = Sequential()
    model.add(LSTM(16, input_shape=(seq_len, num_features), activation='relu', kernel_regularizer=l2(0.0001)))
    model.add(Dropout(0.5))
    model.add(Conv1D(filters=100, kernel_size=21, strides=1, padding='same', activation='relu'))
    model.add(Dropout(0.3))
    model.add(MaxPooling1D(pool_size=148, strides=1, padding='valid'))
    model.add(Dropout(0.1))
    model.add(Flatten())
    model.add(Dense(num_classes, activation='softmax'))

    model.compile(
        loss='sparse_categorical_crossentropy',
        optimizer='adam',
        metrics=['accuracy']
    )

    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = create_model()
    model.fit(X_train, y_train, epochs=1)
    model.save(model_filename)
    X_test = np.random.rand(num_steps, seq_len, num_features)
    y_test = np.random.randint(0, 5, size=(num_steps, 1))
    score = model.evaluate(X_test, y_test, verbose=0)
    return score

if __name__ == '__main__':
    main('genome_model')