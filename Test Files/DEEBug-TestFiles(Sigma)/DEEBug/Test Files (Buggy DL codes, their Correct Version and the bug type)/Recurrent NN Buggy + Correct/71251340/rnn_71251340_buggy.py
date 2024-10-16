import numpy as np
import os
from keras.models import Sequential
from keras.layers import LSTM, Dense, TimeDistributed, Masking, Bidirectional
from keras.optimizers import Adam

def generate_dummy_dataset(num_samples, sequence_length, feature_dim, num_classes):
    X = np.random.rand(num_samples, sequence_length, feature_dim)
    y = np.random.randint(0, num_classes, (num_samples, sequence_length, 1))
    return X, y

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    num_classes = 10
    X_train, y_train = generate_dummy_dataset(784, 300, 7, num_classes)
    X_test, y_test = generate_dummy_dataset(124, 300, 7, num_classes)
    batchsize = 4
    model = Sequential()
    model.add(Masking(mask_value=0, batch_input_shape=(batchsize, X_train.shape[1], X_train.shape[2])))
    model.add(Bidirectional(LSTM(200, return_sequences=True, stateful=True)))
    model.add(TimeDistributed(Dense(num_classes)))
    model.compile(loss="sparse_categorical_crossentropy",
                  optimizer=Adam(0.001),
                  metrics=['accuracy'])

    model.fit(X_train, y_train, epochs=1, batch_size=batchsize)
    model.save(model_filename)
    model.reset_states()
    model.predict(X_test)
    score = model.evaluate(X_test, y_test, batch_size=batchsize, verbose=0)
    return score

if __name__ == "__main__":
    score = main('mymodel')
    print(f"Test loss: {score[0]}, Test accuracy: {score[1]}")

