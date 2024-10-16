import numpy as np
import pandas
import os
from sklearn import datasets
from sklearn.preprocessing import LabelEncoder
from keras import utils
from sklearn.model_selection import train_test_split
from keras.models import Sequential
from keras.layers import LSTM, Dense

iris = datasets.load_iris()
X = iris.data.astype(float)
Y = iris.target
encoder = LabelEncoder()
encoder.fit(Y)
encoded_Y = encoder.transform(Y)
dummy_Y = utils.to_categorical(encoded_Y)
X_train, X_test, y_train, y_test = train_test_split(X, dummy_Y, test_size=0.2) 
X_train = X_train.reshape(60, 2, 4)
y_train = y_train.reshape(60, 2, 3)
y_train.shape, X_train.shape

def create_nn_model():
    model = Sequential()
    model.add(LSTM(100, dropout=0.2, input_shape=(X_train.shape[1], X_train.shape[2])))
    model.add(Dense(100, activation='relu'))
    model.add(Dense(3, activation='softmax'))
    model.compile(loss='categorical_crossentropy', optimizer='adam', metrics=['accuracy'])
    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = create_nn_model()
    model.summary()
    model.fit(X_train, y_train, epochs=200, batch_size=5)
    model.save(model_filename)
    score = model.evaluate(X_test, y_test, verbose=0)
    return score

test_score = main("iris_model")
print(f"Test set evaluation score: {test_score}")

