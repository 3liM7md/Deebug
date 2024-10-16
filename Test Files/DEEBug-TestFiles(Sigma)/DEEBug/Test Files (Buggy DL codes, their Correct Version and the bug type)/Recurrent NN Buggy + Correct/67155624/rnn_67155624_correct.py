import numpy as np
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dropout, Dense
from tensorflow.keras.optimizers import Adam
import os

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    trainX = np.random.rand(35, 150) 
    trainY = np.random.randint(2, size=(35, 1)) 
    testX = np.random.rand(35, 150) 
    testY = np.random.randint(2, size=(35, 1))
    EPOCHS = 10
    BATCH_SIZE = 5

    model = Sequential()
    model.add(LSTM(100, input_shape=(trainX.shape[1], 1), return_sequences=True))
    model.add(Dropout(0.5))
    model.add(Dense(100, activation='relu'))
    model.add(Dense(1, activation='sigmoid'))

    model.compile(loss='binary_crossentropy', optimizer=Adam(), metrics=['accuracy'])
    trainX_reshaped = trainX.reshape((trainX.shape[0], trainX.shape[1], 1))
    testX_reshaped = testX.reshape((testX.shape[0], testX.shape[1], 1))
    model.fit(trainX_reshaped, trainY, epochs=EPOCHS, batch_size=BATCH_SIZE, verbose=1)
    model.save(model_filename)
    score = model.evaluate(testX_reshaped, testY, batch_size=BATCH_SIZE, verbose=0)
    return score

score = main("mymodel")
print(f"Test loss: {score[0]}, Test accuracy: {score[1]}")

