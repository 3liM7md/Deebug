import numpy as np
from keras.preprocessing.text import Tokenizer
from keras.layers import Embedding, Bidirectional, LSTM, Dense, Dropout
from keras.models import Sequential
from sklearn.model_selection import train_test_split
from tensorflow import keras
import os

Text_X_Train = ['This is a positive sentence', 'This is a negative sentence', 'This is a neutral sentence'] * 100
Text_X_Test = ['This is a positive sentence', 'This is a negative sentence', 'This is a neutral sentence'] * 20
y_train = np.random.randint(0, 3, size=(300, 3))
y_test = np.random.randint(0, 3, size=(60, 3))

MAX_NB_WORDS = 3000
tokenizer = Tokenizer(num_words=MAX_NB_WORDS, oov_token="OOV")
tokenizer.fit_on_texts(Text_X_Train)
tokenized_X_train = tokenizer.texts_to_sequences(Text_X_Train)
tokenized_X_test = tokenizer.texts_to_sequences(Text_X_Test)

vocab_size = len(tokenizer.word_index) + 1
embed_dim = 300
sequence_length = 30

def embedding_matrix_filteration():
    embedding_matrix = np.random.normal(0, 1, (vocab_size, embed_dim))
    return embedding_matrix

emb = embedding_matrix_filteration()

def get_model():
    embedding_layer = Embedding(
        vocab_size,
        300,
        weights=[emb],
        trainable=False,
        input_length=sequence_length
    )

    model = Sequential()
    model.add(embedding_layer)
    model.add(Bidirectional(LSTM(16, activation='relu')))
    model.add(Dropout(0.2))
    model.add(Dense(3, activation='softmax'))

    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.00005),
        loss='mean-squred-error',
        metrics=['accuracy']
    )

    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = get_model()
    X_train_padded = keras.preprocessing.sequence.pad_sequences(tokenized_X_train, maxlen=sequence_length)
    X_test_padded = keras.preprocessing.sequence.pad_sequences(tokenized_X_test, maxlen=sequence_length)
    model.fit(X_train_padded, y_train, epochs=10, validation_data=(X_test_padded, y_test))
    model.save(model_filename)
    score = model.evaluate(X_test_padded, y_test, verbose=0)
    return score

if __name__ == '__main__':
    score = main('mymodel')
    print("Test loss:", score[0])
    print("Test accuracy:", score[1])

