import numpy as np
import os
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, TimeDistributed, Bidirectional, RepeatVector

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
     
    n_sample = 100
    num_features = 12
    num_steps_in = 11
    num_steps_out = 23
    X = np.random.uniform(0, 1, (n_sample, num_steps_in, num_features))
    y = np.random.randint(0, 2, (n_sample, num_steps_out, num_features))

    model = Sequential()
    model.add(Bidirectional(LSTM(75), input_shape=(num_steps_in, num_features), merge_mode='concat'))
    model.add(RepeatVector(num_steps_out))
    model.add(Bidirectional(LSTM(50, return_sequences=True)))
    model.add(TimeDistributed(Dense(num_features, activation='softmax')))
    model.compile(loss='categorical_crossentropy', optimizer='adam', metrics=['accuracy'])

    model.fit(X, y, epochs=3, batch_size=32, verbose=1)
    model.save(model_filename)
    score = model.evaluate(X, y, verbose=0)
    return score

if __name__ == '__main__':
    score = main("mymodel")
    print("Test loss:", score[0])
    print("Test accuracy:", score[1])

