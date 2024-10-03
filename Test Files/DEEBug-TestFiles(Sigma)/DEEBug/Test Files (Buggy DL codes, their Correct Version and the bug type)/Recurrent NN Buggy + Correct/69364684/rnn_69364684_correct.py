import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import GRU, RepeatVector, TimeDistributed, Dense
from tensorflow.keras import regularizers

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    data = np.random.rand(1000, 10, 5)
    trainX, valX = data[:800], data[800:]

    def AE_GRU(X):
        model = Sequential()
        model.add(GRU(8, activation="tanh", return_sequences=True, kernel_regularizer=regularizers.l2(0.00), input_shape=(X.shape[1], X.shape[2])))
        model.add(GRU(4, activation="tanh", return_sequences=False))
        model.add(RepeatVector(X.shape[1]))
        model.add(GRU(4, activation="tanh", return_sequences=True))
        model.add(GRU(8, activation="tanh", return_sequences=True))
        model.add(TimeDistributed(Dense(X.shape[2])))
        return model

    model = AE_GRU(trainX)
    optimizer = tf.keras.optimizers.Adam(learning_rate=0.01)
    model.compile(optimizer=optimizer, loss="mse")
    model.summary()
    epochs = 5
    batch_size = 64
    model.fit(
        trainX, trainX,
        epochs=epochs, batch_size=batch_size,
        validation_data=(valX, valX)
    ).history
    model.save(model_filename)
    hidden_state_train = model.predict(trainX)[2][0]
    hidden_state_val = model.predict(valX)[2][0]
    hidden_state_train = hidden_state_train[:, ~np.all(hidden_state_train == 0.0, axis=0)]
    hidden_state_val = hidden_state_val[:, ~np.all(hidden_state_val == 0.0, axis=0)]
    print(f"hidden_state_train.shape={hidden_state_train.shape}")
    print(f"hidden_state_val.shape={hidden_state_val.shape}")
    score = model.evaluate(valX, valX, verbose=0)

    return score

test_score = main("mymodel")
print(f"Test Score: {test_score}")