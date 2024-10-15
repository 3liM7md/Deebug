from tensorflow.keras.models import Sequential
from tensorflow.keras import layers
from tensorflow.keras.callbacks import ModelCheckpoint
import numpy as np
import os

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    vocab_size = 10000 
    embedding_dim = 100 
    maxlen = 300 
    num_samples = 1000 
    X_train = np.random.randint(0, vocab_size, size=(num_samples, maxlen))
    y_train = np.random.randint(0, 3, size=(num_samples,))
    X_test = np.random.randint(0, vocab_size, size=(int(num_samples * 0.2), maxlen))
    y_test = np.random.randint(0, 3, size=(int(num_samples * 0.2),))

    model = Sequential()
    model.add(layers.Embedding(vocab_size, embedding_dim, input_length=maxlen))
    model.add(layers.GRU(64, return_sequences=True))
    model.add(layers.GlobalMaxPool1D())
    model.add(layers.Dropout(0.4))
    model.add(layers.Dense(8, activation='relu'))
    model.add(layers.Dropout(0.4))
    model.add(layers.Dense(4, activation='relu'))
    model.add(layers.Dropout(0.4))
    model.add(layers.Dense(3, activation='softmax'))

    model.compile(optimizer='adam',
                  loss='sparse_categorical_crossentropy',
                  metrics=['accuracy'])

    model.fit(X_train, y_train,
                        epochs=15,
                        validation_data=(X_test, y_test),
                        batch_size=150)
    model.save(model_filename)
    single_sample = X_test[0].reshape(1, maxlen)
    model.predict(single_sample)
    score = model.evaluate(X_test, y_test, verbose=0)
    return score

score = main('my_model')
print(f"Test score: {score}")

