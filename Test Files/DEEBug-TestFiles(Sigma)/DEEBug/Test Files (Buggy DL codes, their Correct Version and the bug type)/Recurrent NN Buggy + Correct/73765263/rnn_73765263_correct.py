import numpy as np
import os
import pandas as pd
from tensorflow import keras
from tensorflow.keras import layers, callbacks

def generate_dummy_dataset(num_samples=1000, num_features=10):
    dates = pd.date_range(start='1/1/2020', periods=num_samples)
    data = np.random.rand(num_samples, num_features)
    dataframe = pd.DataFrame(data, index=dates, columns=[f'feature_{i}' for i in range(num_features)])
    return dataframe

def process_pre(dataframe):
    return dataframe / dataframe.max()

def dataframe_to_xy(dataframe, window_size):
    X, Y = [], []
    for i in range(len(dataframe)-window_size-1):
        X.append(dataframe.iloc[i:(i+window_size)].values)
        Y.append(dataframe.iloc[i+window_size].values)
    return np.array(X), np.array(Y)

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = keras.models.Sequential()
    model.add(layers.InputLayer(input_shape=(window_size, 10)))
    model.add(layers.Bidirectional(layers.LSTM(64, return_sequences=True), merge_mode='sum'))
    model.add(layers.Flatten())
    model.add(layers.Dense(8, activation='relu'))
    model.add(layers.Dense(10, activation='linear'))

    model.compile(loss=keras.losses.MeanSquaredError(),
                  optimizer=keras.optimizers.Adam(),
                  metrics=[keras.metrics.RootMeanSquaredError()])
    model.summary()
    dataframe = generate_dummy_dataset()
    dataframe = process_pre(dataframe)

    window_size = 40
    epochs = 5
    batch_size = 64
    x, y = dataframe_to_xy(dataframe, window_size)
    train_size = int(len(x) * 0.7)
    val_size = int(len(x) * 0.2)

    x_train, y_train = x[:train_size], y[:train_size]
    x_val, y_val = x[train_size:train_size+val_size], y[train_size:train_size+val_size]
    x_test, y_test = x[train_size+val_size:], y[train_size+val_size:]

    cp_callback = callbacks.ModelCheckpoint(filepath=f'./{model_name}', save_best_only=True)
    model.fit(x_train, y_train, epochs=epochs, batch_size=batch_size, validation_data=(x_val, y_val), callbacks=[cp_callback])
    model.save(model_filename)
    score = model.evaluate(x_test, y_test, verbose=0)
    return score

score = main('my_lstm_model')
print(f'Test Score: {score}')