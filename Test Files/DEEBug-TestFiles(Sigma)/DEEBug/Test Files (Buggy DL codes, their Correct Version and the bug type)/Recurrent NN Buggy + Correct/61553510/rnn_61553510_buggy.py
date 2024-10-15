import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
import numpy as np
import tensorflow as tf
from tensorflow.keras.layers import LSTM, Bidirectional, Dense
from tensorflow.keras.activations import relu

def main(model):
    script_path = os.path.realpath(__file__) 
    script_name = os.path.basename(script_path)  
    script_base_name = os.path.splitext(script_name)[0] 
    model_filename = f"{script_base_name}.h5"
    
    MEAN = np.zeros(3)
    STD = np.ones(3)
    data = np.random.normal(MEAN, STD, size=(250, 3))

    PAST_HISTORY = 5
    FUTURE_TARGET = 3
    STEP = 5

    def multivariate_data(dataset, target, start_index, end_index, history_size,
                          target_size, step, single_step=False):
        data, labels = [], []
        start_index = start_index + history_size
        if end_index is None:
            end_index = len(dataset) - target_size
        for i in range(start_index, end_index):
            indices = range(i-history_size, i, step)
            data.append(dataset[indices])
            if single_step:
                labels.append(target[i+target_size])
            else:
                labels.append(target[i:i+target_size])
        return np.array(data), np.array(labels)

    x_train, y_train = multivariate_data(dataset=data,
                                         target=data[:, -1],
                                         start_index=0,
                                         end_index=200,
                                         history_size=PAST_HISTORY,
                                         target_size=FUTURE_TARGET,
                                         step=STEP)

    x_test, y_test = multivariate_data(dataset=data,
                                       target=data[:, -1],
                                       start_index=200,
                                       end_index=None,
                                       history_size=PAST_HISTORY,
                                       target_size=FUTURE_TARGET,
                                       step=STEP)

    model = tf.keras.Sequential([
        Bidirectional(LSTM(32, activation='relu', return_sequences=True), input_shape=(None, 3)),
        Dense(3)
    ])

    optimizer = tf.keras.optimizers.Adam(learning_rate=0.001)
    loss_fn = tf.keras.losses.MeanSquaredError()

    model.compile(optimizer=optimizer, loss=loss_fn)

    model.fit(x_train, y_train, epochs=10, batch_size=1)
    score = model.evaluate(x_test, y_test, verbose=0)
    
    model.save(model_filename)
    return score

test_loss = main("mymodel")
print(f"Test Loss: {test_loss}")