import subprocess
import sys
import os
import numpy as np
import pandas as pd
from keras.models import Sequential
from keras.layers import LSTM, Dense, Dropout
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import yfinance as yf

def install(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])

def main(model):
    script_dir = os.path.dirname(os.path.realpath(__file__))
    model_filename = os.path.join(script_dir, 'mymodel.h5') 
    install("yfinance")
    tickerSymbol = 'GE'
    tickerData = yf.Ticker(tickerSymbol)
    tickerDf = tickerData.history(period='1d', start='2020-07-09', end='2021-07-08')
    tickerDf = tickerDf.reset_index()
    df = tickerDf.copy()
    train_dates = pd.to_datetime(df['Date'])
    df_for_training = df[list(df)[1:5]].astype(float)
    scaler = StandardScaler()
    df_for_training_scaled = scaler.fit_transform(df_for_training)

    trainX = []
    trainY = []

    n_future = 1 
    n_past = 14     

    for i in range(n_past, len(df_for_training_scaled) - n_future + 1):
        trainX.append(df_for_training_scaled[i - n_past:i, 0:df_for_training.shape[1]])
        trainY.append(df_for_training_scaled[i + n_future - 1:i + n_future, 0])

    trainX, trainY = np.array(trainX), np.array(trainY)

    print('trainX shape == {}.'.format(trainX.shape))
    print('trainY shape == {}.'.format(trainY.shape))
    trainx, testx, trainy, testy = train_test_split(trainX, trainY, test_size=0.2, random_state=42)

    model = Sequential()
    model.add(LSTM(64, activation='relu', input_shape=(trainx.shape[1], trainx.shape[2]), return_sequences=True))
    model.add(LSTM(32, activation='relu', return_sequences=False))
    model.add(Dropout(0.2))
    model.add(Dense(4))
    model.compile(optimizer='adam', loss='mse')
    model.summary()
    model.fit(trainx, trainy, epochs=500, batch_size=16, validation_split=0.1, verbose=1)
    model.save(model_filename)
    x_input = testx
    temp_input = list(x_input)
    lst_output = []
    i = 0
    while i < 10:
        if len(temp_input) > 14:
            x_input = np.array(temp_input[1:])
            print("{} day input {}".format(i, x_input))
            yhat = model.predict(x_input.reshape((1, n_past, df_for_training.shape[1])), verbose=0)
            yhat = scaler.inverse_transform(yhat)
            print("{} day output {}".format(i, yhat))
            temp_input.append(yhat[0][0])
            temp_input = temp_input[1:]
            lst_output.append(yhat[0][0])
            i += 1
        else:
            yhat = model.predict(x_input.reshape((1, n_past, df_for_training.shape[1])), verbose=0)
            print(yhat[0])
            temp_input.append(yhat[0][0])
            lst_output.append(yhat[0][0])
            i += 1
        print('\n')
    return 0

main('lstm_model')
