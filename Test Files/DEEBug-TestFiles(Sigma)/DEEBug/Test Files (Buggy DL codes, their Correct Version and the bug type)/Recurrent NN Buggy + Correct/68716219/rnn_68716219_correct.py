import numpy as np
import os
from keras.preprocessing.text import Tokenizer
from keras.layers import Embedding, Bidirectional, GRU, Dense, Dropout
from keras.models import Sequential
from sklearn.model_selection import StratifiedShuffleSplit
from tensorflow import keras

Text_X = ['This is a positive sentence', 'This is a negative sentence', 'This is a neutral sentence'] * 100
y = np.random.randint(0, 3, size=(300,))

MAX_NB_WORDS = 3000
tokenizer = Tokenizer(num_words=MAX_NB_WORDS, oov_token="OOV")
tokenizer.fit_on_texts(Text_X)
tokenized_X = tokenizer.texts_to_sequences(Text_X)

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
    model.add(Bidirectional(GRU(128)))
    model.add(Dense(64, activation='relu'))
    model.add(Dropout(0.2))
    model.add(Dense(3, activation='softmax'))

    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.0001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    return model

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    model = get_model()
    X_padded = keras.preprocessing.sequence.pad_sequences(tokenized_X, maxlen=sequence_length)
    sss = StratifiedShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
    train_index, test_index = next(sss.split(X_padded, y))
    X_train, X_test = X_padded[train_index], X_padded[test_index]
    y_train, y_test = y[train_index], y[test_index]
    y_train = keras.utils.to_categorical(y_train, num_classes=3)
    y_test = keras.utils.to_categorical(y_test, num_classes=3)
    model.fit(X_train, y_train, epochs=10, validation_data=(X_test, y_test))
    model.save(model_filename)
    score = model.evaluate(X_test, y_test, verbose=0)
    return score

if __name__ == '__main__':
    score = main('mymodel')
    print("Test loss:", score[0])
    print("Test accuracy:", score[1])

