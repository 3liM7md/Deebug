import numpy as np
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dropout, Dense

X_train = np.random.rand(295, 5, 18)
Y_train = np.random.rand(295, 3)

def create_model(X_train):
  model = Sequential()
  model.add(LSTM(50, return_sequences=True, input_shape=(X_train.shape[0],X_train.shape[1],X_train.shape[2])))
  model.add(Dropout(0.1))

  model.add(LSTM(50, return_sequences=True))
  model.add(Dropout(0.1))

  model.add(LSTM(50, return_sequences=True))
  model.add(Dropout(0.1))

  model.add(LSTM(50, return_sequences=True))
  model.add(Dropout(0.1))

  model.add(LSTM(50))
  model.add(Dropout(0.1))

  model.add(Dense(1))

  model.compile(optimizer='adam', loss='binary_crossentropy')

  return model

def main(model):
  script_path = os.path.realpath(__file__) 
  script_name = os.path.basename(script_path)  
  script_base_name = os.path.splitext(script_name)[0] 
  model_filename = f"{script_base_name}.h5" 
  
  model = create_model(X_train)
  model.fit(X_train, Y_train, epochs=100, batch_size=32)
  X_test = np.random.rand(100, 5, 18)
  Y_test = np.random.rand(100, 3)
  model.save(model_filename)
  score = model.evaluate(X_test, Y_test, verbose=0)
  return score

if __name__ == '__main__':
  main('lstm_model')

