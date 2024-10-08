import numpy as np
import os
from keras.datasets import imdb
from keras.models import Sequential
from keras.layers import Dense, LSTM, Flatten, Embedding
from keras.preprocessing.sequence import pad_sequences

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    vocab_size = 5000  
    maxlen = 100   
    batch_size = 32
    (x_train, y_train), (x_test, y_test) = imdb.load_data(num_words=vocab_size)
    x_train = pad_sequences(x_train, maxlen=maxlen)
    x_test = pad_sequences(x_test, maxlen=maxlen)
    
    def lstm_model_flatten():
        embedding_dim = 128
        model = Sequential()
        model.add(Embedding(vocab_size, embedding_dim, input_length=maxlen))
        model.add(LSTM(128, return_sequences=False, dropout=0.2))
        model.add(Dense(1, activation='sigmoid'))
        model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
        model.summary()
        return model

    model = lstm_model_flatten()
    model.fit(x_train, y_train, epochs=10, batch_size=batch_size, validation_split=0.2)
    model.save(model_filename)
    scores = model.evaluate(x_test, y_test, verbose=0)
    print("Test accuracy:", scores[1])
    return scores

main('lstm_model')
