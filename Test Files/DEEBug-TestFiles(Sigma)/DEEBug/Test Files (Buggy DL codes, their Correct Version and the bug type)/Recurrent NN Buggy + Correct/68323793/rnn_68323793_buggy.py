import numpy as np
import os
from keras.models import Sequential
from keras.layers import LSTM, Dense, Dropout
from keras.utils import to_categorical

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    num_wells = 98
    max_train_samples = 20196
    max_test_samples = 4935
    num_features = 30
    num_classes = 12

    X_train_padded = np.random.rand(num_wells, max_train_samples, num_features)
    X_test_padded = np.random.rand(num_wells, max_test_samples, num_features)
    y_train = np.random.randint(num_classes, size=(num_wells, max_train_samples, 1))
    y_test = np.random.randint(num_classes, size=(num_wells, max_test_samples, 1))

    y_train_padded = to_categorical(y_train, num_classes=num_classes)
    y_test_padded = to_categorical(y_test, num_classes=num_classes)

    model = Sequential()
    model.add(LSTM(64, return_sequences=False, dropout=0.1, recurrent_dropout=0.1))
    model.add(Dense(64, activation='relu'))
    model.add(Dropout(0.5))
    model.add(Dense(num_classes, activation='softmax'))
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

    model.fit(X_train_padded, y_train_padded,
                        batch_size=2048, epochs=150,
                        validation_data=(X_test_padded, y_test_padded))
    model.save(model_filename)
    score = model.evaluate(X_test_padded, y_test_padded, verbose=0)
    return score

if __name__ == "__main__":
    score = main('mymodel')
    print("Test loss, Test accuracy:", score)

