import numpy as np
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dropout, Dense

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    trainX = np.random.rand(35, 150)
    trainY = np.random.randint(0, 2, size=(35, 1))
    testX = np.random.rand(35, 150)
    testY = np.random.randint(0, 2, size=(35, 1)) 

    model = Sequential()
    model.add(LSTM(100, input_shape=trainX.shape, return_sequences=True))
    model.add(Dropout(0.5))
    model.add(Dense(100, activation='relu'))
    model.add(Dense(1, activation='sigmoid'))

    model.compile(loss='categorical_crossentropy', optimizer='adam', metrics=['accuracy'])
    EPOCHS = 10
    BATCH_SIZE = 5
    model.fit(trainX, trainY, epochs=EPOCHS, batch_size=BATCH_SIZE, verbose=1)
    model.save(model_filename)
    score = model.evaluate(testX, testY, batch_size=BATCH_SIZE, verbose=0)
    return score

score = main("mymodel")
print(f"Test loss: {score[0]}, Test accuracy: {score[1]}")

